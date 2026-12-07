"""Independent reference; actual bytearrays and threads, not .NET execution."""
import hashlib
import json
import threading
import unittest


class KeyOwner:
    """Synchronous trusted callbacks. No filesystem or product operations."""

    def __init__(self):
        self._lock = threading.Lock()
        self._buffer = None
        self._busy = False
        self._dispose = False
        self.phase = "Locked"
        self._last = 0
        self._stamp = None

    def open(self, fields, now):
        if len(fields) != 4 or any(len(f) != 32 for f in fields) or now < 0:
            return False
        with self._lock:
            if self.phase != "Locked":
                return False
            owned = bytearray(128)
            for i, field in enumerate(fields):
                owned[i * 32:(i + 1) * 32] = field
            self._buffer = owned
            self.phase = "Unlocked"
            self._touch(now)
            return True

    def _touch(self, now):
        self._last = now
        self._stamp = object()

    def stamp(self):
        with self._lock:
            return self._stamp if self.phase == "Unlocked" else None

    def touch(self, now):
        with self._lock:
            if self.phase != "Unlocked" or now < self._last:
                return False
            self._touch(now)
            return True

    def idle(self, stamp, now, duration):
        with self._lock:
            if (self.phase != "Unlocked" or stamp is None or stamp is not self._stamp
                    or now < self._last or duration <= 0 or now - self._last < duration):
                return False
            self._request(False)
            return True

    def close(self, dispose=False):
        with self._lock:
            self._request(dispose)
            return self.phase

    def _request(self, dispose):
        self._dispose = self._dispose or dispose
        if self.phase == "Disposed":
            return
        self.phase = "Closing"
        self._stamp = None
        self._drain()

    def _drain(self):
        if self.phase == "Closing" and not self._busy:
            if self._buffer is not None:
                self._buffer[:] = bytearray(128)
                self._buffer = None
            self.phase = "Disposed" if self._dispose else "Locked"

    def use(self, now, callback):
        if not callable(callback):
            raise TypeError("callback")
        with self._lock:
            if self.phase != "Unlocked" or self._busy or now < self._last:
                return "Rejected"
            self._busy = True
            self._touch(now)
            owned = self._buffer
        views = []
        try:
            for i in range(4):
                views.append(memoryview(owned)[i * 32:(i + 1) * 32].toreadonly())
            callback(*views)
        finally:
            for view in views:
                view.release()
            with self._lock:
                closing = self.phase == "Closing"
                self._busy = False
                self._drain()
        return "CompletedAfterCloseRequest" if closing else "Completed"


def fields():
    return tuple(bytearray([i]) * 32 for i in range(1, 5))


def noop(*args):
    pass


class Tests(unittest.TestCase):
    def opened(self):
        o = KeyOwner()
        self.assertTrue(o.open(fields(), 10))
        return o

    def wiped(self, o, old, phase="Locked"):
        self.assertEqual(o.phase, phase)
        self.assertEqual(old, bytearray(128))
        self.assertIsNone(o._buffer)
        self.assertEqual(o.use(100, noop), "Rejected")

    def test_01_copy_and_fields(self):
        o = KeyOwner()
        source = fields()
        self.assertTrue(o.open(source, 10))
        old = o._buffer
        for f in source:
            f[:] = bytearray([9]) * 32
        def check(*parts):
            self.assertEqual([p[0] for p in parts], [1, 2, 3, 4])
            self.assertTrue(all(p.readonly and len(p) == 32 for p in parts))
        self.assertEqual(o.use(11, check), "Completed")
        o.close()
        self.wiped(o, old)
        self.assertTrue(all(f == bytearray([9]) * 32 for f in source))

    def test_02_bad_lengths(self):
        o = KeyOwner()
        for index in range(4):
            for size in (0, 31, 33, 128):
                f = list(fields())
                f[index] = bytearray(size)
                self.assertFalse(o.open(f, 10))
        self.assertFalse(o.open(fields(), -1))
        self.assertEqual(o.phase, "Locked")

    def test_03_alias_input(self):
        o = KeyOwner()
        f = bytearray([7]) * 32
        self.assertTrue(o.open([f] * 4, 10))
        old = o._buffer
        o.close()
        self.wiped(o, old)
        self.assertEqual(f, bytearray([7]) * 32)

    def test_04_locked(self):
        self.assertEqual(KeyOwner().use(1, noop), "Rejected")

    def test_05_second_open(self):
        o = self.opened()
        old = o._buffer
        self.assertFalse(o.open(fields(), 11))
        self.assertIs(o._buffer, old)
        o.close()
        self.wiped(o, old)

    def test_06_dispose(self):
        o = self.opened()
        old = o._buffer
        self.assertEqual(o.close(True), "Disposed")
        self.wiped(o, old, "Disposed")
        self.assertFalse(o.open(fields(), 20))

    def test_07_reopen(self):
        o = self.opened()
        old = o._buffer
        o.close()
        self.assertTrue(o.open(fields(), 20))
        new = o._buffer
        self.assertIsNot(old, new)
        self.assertEqual(old, bytearray(128))
        o.close()
        self.wiped(o, new)

    def test_08_reentry(self):
        o = self.opened()
        old = o._buffer
        self.assertEqual(o.use(11, lambda *p: self.assertEqual(o.use(12, noop), "Rejected")), "Completed")
        o.close()
        self.wiped(o, old)

    def test_09_reentrant_close(self):
        o = self.opened()
        old = o._buffer
        def callback(*p):
            self.assertEqual(o.close(), "Closing")
            self.assertEqual(p[0][0], 1)
            self.assertEqual(o.use(12, noop), "Rejected")
            self.assertNotEqual(old, bytearray(128))
        self.assertEqual(o.use(11, callback), "CompletedAfterCloseRequest")
        self.wiped(o, old)

    def test_10_reentrant_dispose(self):
        o = self.opened()
        old = o._buffer
        self.assertEqual(o.use(11, lambda *p: self.assertEqual(o.close(True), "Closing")), "CompletedAfterCloseRequest")
        self.wiped(o, old, "Disposed")

    def test_11_exception_releases(self):
        o = self.opened()
        old = o._buffer
        def error(*p):
            raise ValueError("synthetic")
        with self.assertRaisesRegex(ValueError, "synthetic"):
            o.use(11, error)
        self.assertEqual(o.use(12, noop), "Completed")
        o.close()
        self.wiped(o, old)

    def test_12_exception_after_close(self):
        o = self.opened()
        old = o._buffer
        def error(*p):
            o.close()
            raise ValueError("synthetic")
        with self.assertRaisesRegex(ValueError, "synthetic"):
            o.use(11, error)
        self.wiped(o, old)

    def test_13_stale_activity(self):
        o = self.opened()
        old = o._buffer
        stamp = o.stamp()
        self.assertTrue(o.touch(11))
        self.assertFalse(o.idle(stamp, 100, 5))
        o.close()
        self.wiped(o, old)

    def test_14_stale_session(self):
        o = self.opened()
        stamp = o.stamp()
        o.close()
        self.assertTrue(o.open(fields(), 20))
        old = o._buffer
        self.assertFalse(o.idle(stamp, 100, 5))
        o.close()
        self.wiped(o, old)

    def test_15_idle_boundary(self):
        o = self.opened()
        old = o._buffer
        stamp = o.stamp()
        self.assertFalse(o.idle(stamp, 14, 5))
        self.assertTrue(o.idle(stamp, 15, 5))
        self.wiped(o, old)

    def test_16_bad_clock_and_interval(self):
        o = self.opened()
        old = o._buffer
        self.assertFalse(o.touch(9))
        self.assertEqual(o.use(9, noop), "Rejected")
        self.assertFalse(o.idle(o.stamp(), 100, 0))
        o.close()
        self.wiped(o, old)

    def test_17_readonly_views_and_hash(self):
        o = self.opened()
        old = o._buffer
        def callback(v, m, a, s):
            with self.assertRaises(TypeError):
                v[0] = 0
            self.assertEqual(hashlib.sha256(v).hexdigest(),
                             "72cd6e8422c407fb6d098690f1130b7ded7ec2f7f5e1d30bd9d521f015363793")
        self.assertEqual(o.use(11, callback), "Completed")
        o.close()
        self.wiped(o, old)

    def test_18_repeated_thread_close_and_dispose(self):
        for i in range(64):
            with self.subTest(iteration=i):
                o = self.opened()
                old = o._buffer
                entered = threading.Event()
                resume = threading.Event()
                results = []
                errors = []
                def callback(*p):
                    entered.set()
                    if not resume.wait(5):
                        raise TimeoutError("resume")
                    self.assertEqual([v[0] for v in p], [1, 2, 3, 4])
                def worker():
                    try:
                        results.append(o.use(11, callback))
                    except BaseException as exc:
                        errors.append(exc)
                t = threading.Thread(target=worker)
                t.start()
                try:
                    self.assertTrue(entered.wait(5))
                    self.assertEqual(o.close(i % 2 == 1), "Closing")
                    self.assertNotEqual(old, bytearray(128))
                    self.assertEqual(o.use(12, noop), "Rejected")
                    self.assertFalse(o.open(fields(), 12))
                finally:
                    resume.set()
                    t.join(5)
                self.assertFalse(t.is_alive())
                self.assertEqual(errors, [])
                self.assertEqual(results, ["CompletedAfterCloseRequest"])
                self.wiped(o, old, "Disposed" if i % 2 else "Locked")

    def test_19_idle_during_use(self):
        o = self.opened()
        old = o._buffer
        def callback(*p):
            self.assertTrue(o.idle(o.stamp(), 16, 5))
            self.assertEqual(o.phase, "Closing")
            self.assertNotEqual(old, bytearray(128))
        self.assertEqual(o.use(11, callback), "CompletedAfterCloseRequest")
        self.wiped(o, old)

    def test_20_invalid_callback(self):
        o = self.opened()
        old = o._buffer
        with self.assertRaises(TypeError):
            o.use(11, None)
        self.assertEqual(o.use(12, noop), "Completed")
        o.close()
        self.wiped(o, old)


if __name__ == "__main__":
    suite = unittest.defaultTestLoader.loadTestsFromTestCase(Tests)
    result = unittest.TextTestRunner(verbosity=2).run(suite)
    print(json.dumps({"tests": result.testsRun, "failures": len(result.failures),
                      "errors": len(result.errors), "skipped": len(result.skipped),
                      "thread_iterations": 64, "success": result.wasSuccessful()}))
    raise SystemExit(0 if result.wasSuccessful() else 1)
