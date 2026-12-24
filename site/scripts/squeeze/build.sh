#!/bin/bash
# Only needed after changing squeeze.c. Needs clang with the wasm32 target and wasm-ld.
set -e
cd "$(dirname "$0")"
F="--target=wasm32 -O3 -ffp-contract=off -msimd128 -mbulk-memory -nostdlib -fvisibility=hidden -Wl,--no-entry -Wl,--export-dynamic -Wl,--strip-all -Wl,-z,stack-size=8192"
clang $F -DPACK -o squeeze.wasm squeeze.c
clang $F -Os -o ../../app/games/day-shift/play/unsqueeze.wasm squeeze.c
ls -la squeeze.wasm ../../app/games/day-shift/play/unsqueeze.wasm
