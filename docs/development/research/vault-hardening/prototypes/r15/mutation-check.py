"""Verify that selected reference tests detect specific broken contracts."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile

source = Path(__file__).with_name("reference.py").read_text(encoding="utf-8")
mutations = [
    ("premature_wipe", 'if self.phase == "Closing" and not self._busy:',
     'if self.phase == "Closing":', "test_09_reentrant_close"),
    ("skip_zero", "self._buffer[:] = bytearray(128)",
     "self._buffer[:] = self._buffer", "test_06_dispose"),
    ("ignore_idle_stamp", "or stamp is not self._stamp", "", "test_13_stale_activity"),
    ("allow_nested_use", 'or self._busy or now < self._last:',
     'or now < self._last:', "test_08_reentry"),
    ("wrong_key_slice", "owned[i * 32:(i + 1) * 32] = field",
     "owned[i * 32:(i + 1) * 32] = fields[0]", "test_01_copy_and_fields"),
    ("allow_mutable_view", ".toreadonly())", ")", "test_17_readonly_views_and_hash"),
    ("forget_release", "                self._busy = False\n                self._drain()",
     "                self._drain()", "test_11_exception_releases"),
    ("hide_close_result", 'return "CompletedAfterCloseRequest" if closing else "Completed"',
     'return "Completed"', "test_10_reentrant_dispose"),
    ("permit_stale_clock", 'if self.phase != "Unlocked" or now < self._last:',
     'if self.phase != "Unlocked":', "test_16_bad_clock_and_interval"),
]
results = []
with tempfile.TemporaryDirectory(prefix="pccare-r15-mutation-") as d:
    root = Path(d)
    for name, old, new, test in mutations:
        assert source.count(old) == 1, name
        (root / "mutated.py").write_text(source.replace(old, new, 1), encoding="utf-8")
        # Unique interpreter/cache disabled to avoid a stale module between runs.
        cmd = [sys.executable, "-B", "-m", "unittest", "-v", "mutated.Tests." + test]
        proc = subprocess.run(cmd, cwd=root, text=True, capture_output=True, timeout=15)
        detected = proc.returncode == 1 and ("FAIL:" in proc.stderr or "ERROR:" in proc.stderr) and "Ran 1 test" in proc.stderr
        results.append({"name": name, "test": test, "exit": proc.returncode,
                        "detected": detected, "stderr": proc.stderr})
        print(name, "DETECTED" if detected else "MISSED", "exit=" + str(proc.returncode))
    (Path(__file__).with_name("mutation-results.json")).write_text(json.dumps(results, indent=2) + "\n", encoding="utf-8")
print(json.dumps({"detected": sum(r["detected"] for r in results), "total": len(results)}))
raise SystemExit(0 if all(r["detected"] for r in results) else 1)
