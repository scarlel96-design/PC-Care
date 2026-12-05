#!/usr/bin/env bash
set -euo pipefail
[[ $# -eq 1 && -f "$1" && ! -L "$1" ]] || exit 2
base="$(cd -- "$(dirname -- "$0")" && pwd)"
original="$base/ORIGINAL_FILE"
read -r current _ < <(sha256sum -- "$1")
read -r saved _ < <(sha256sum -- "$original")
[[ "$current" == '45aa62296ded4d0646fff8ea281e28fb86e58e7f3721a73c9020489bf0bf5032' && "$saved" == 'bc19b40828a66df64e1ae89d008ee7e559bc74c0c695fe61615def81338be7fe' ]] || exit 3
cp -- "$original" "$1"
read -r restored _ < <(sha256sum -- "$1")
[[ "$restored" == "$saved" ]]
printf 'RESTORED_SHA256=%s\n' "$restored"
