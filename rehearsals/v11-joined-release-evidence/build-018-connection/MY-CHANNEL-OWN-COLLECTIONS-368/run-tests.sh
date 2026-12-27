#!/usr/bin/env bash
set -euo pipefail
base="$(cd .. && pwd)"
export SB_BASELINE_DIR="$base/base119"
for n in 120 135 145 146 154 160 173 241; do export "SB_${n}_BASELINE_DIR=$base/base$n"; done
cd "$1"
node --test tests/*.test.mjs
