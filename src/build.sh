#!/bin/sh
# Compiles engine.c to WebAssembly (clang + wasm-ld, no other dependencies)
cd "$(dirname "$0")"
clang --target=wasm32 -O3 -ffast-math -msimd128 -mbulk-memory -fno-builtin -nostdlib -fvisibility=hidden \
  -Wl,--no-entry -Wl,--export-dynamic -Wl,--strip-all -Wl,--allow-undefined -o engine.wasm engine.c rig.c voice.c keys.c
clang --target=wasm32 -O3 -ffast-math -msimd128 -mbulk-memory -fno-builtin -nostdlib -fvisibility=hidden \
  -Wl,--no-entry -Wl,--export-dynamic -Wl,--strip-all -Wl,--allow-undefined -o fx.wasm fx.c
