"""Apply a stored unified diff without rewriting that diff.

The product worktree mixes LF and CRLF, and git apply rejects the R03
LabCryptoBroker hunk unless context is reduced to zero. Each file section is
converted to the target file's newline style and applied with git apply -C0.
"""

from __future__ import annotations

import subprocess
import sys
import tempfile
from pathlib import Path


def split_diffs(data: bytes) -> list[bytes]:
    text = data.replace(b"\r\n", b"\n").replace(b"\r", b"\n")
    if not text.endswith(b"\n"):
        text += b"\n"
    if not text.startswith(b"diff --git "):
        raise SystemExit("not a unified diff")
    pieces = text.split(b"\ndiff --git ")
    chunks = [pieces[0]]
    chunks.extend(b"diff --git " + piece for piece in pieces[1:])
    return chunks


def target_path(chunk: bytes) -> str:
    first = chunk.splitlines()[0].decode("utf-8")
    marker = " b/"
    if marker not in first:
        raise SystemExit(f"cannot read target from {first}")
    return first.split(marker, 1)[1].strip()


def newline_of(path: Path) -> bytes:
    if not path.exists():
        return b"\n"
    data = path.read_bytes()
    return b"\r\n" if b"\r\n" in data else b"\n"


def convert(chunk: bytes, newline: bytes) -> bytes:
    normalized = chunk.replace(b"\r\n", b"\n").replace(b"\r", b"\n")
    if not normalized.endswith(b"\n"):
        normalized += b"\n"
    if newline == b"\r\n":
        return normalized.replace(b"\n", b"\r\n")
    return normalized


def apply_one(worktree: Path, payload: bytes, check_only: bool) -> int:
    with tempfile.NamedTemporaryFile(delete=False, suffix=".patch") as handle:
        handle.write(payload)
        name = handle.name
    command = [
        "git",
        "-C",
        str(worktree),
        "apply",
        "-C0",
        "--whitespace=nowarn",
    ]
    if check_only:
        command.append("--check")
    command.append(name)
    result = subprocess.run(command, capture_output=True, text=True)
    Path(name).unlink(missing_ok=True)
    if result.stdout:
        print(result.stdout, end="" if result.stdout.endswith("\n") else "\n")
    if result.stderr:
        print(result.stderr, end="" if result.stderr.endswith("\n") else "\n")
    return result.returncode


def main() -> int:
    if len(sys.argv) < 3:
        print("usage: apply_pinned_patch.py WORKTREE PATCH [--check]", file=sys.stderr)
        return 2
    worktree = Path(sys.argv[1])
    patch = Path(sys.argv[2])
    check_only = "--check" in sys.argv[3:]
    failed = False
    for chunk in split_diffs(patch.read_bytes()):
        relative = target_path(chunk)
        destination = worktree / relative
        newline = newline_of(destination)
        style = "CRLF" if newline == b"\r\n" else "LF"
        print(f"{'CHECK' if check_only else 'APPLY'} {relative} {style}")
        code = apply_one(worktree, convert(chunk, newline), check_only)
        print(f"exit {code}")
        if code != 0:
            failed = True
            if not check_only:
                break
    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
