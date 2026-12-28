#!/bin/sh
# Builds the site into dist/. Needs blood, clang, wasm-ld and typst on PATH.
#   ./build.sh          check, lint, test, then build and verify dist
#   SKIP_CHECKS=1 ./build.sh   build and verify dist
set -eu
cd "$(dirname "$0")"

# blood-web has no releases yet, so the build pins a commit.
BLOOD_WEB_REV=0cad9e775519704e4b986a0b8c9a15ffa6078bd4
if [ "$(git -C .blood-web rev-parse HEAD 2>/dev/null || true)" != "$BLOOD_WEB_REV" ]; then
  rm -rf .blood-web
  git init -q .blood-web
  git -C .blood-web fetch -q --depth 1 https://github.com/anomalyco/blood-web.git "$BLOOD_WEB_REV"
  git -C .blood-web checkout -q FETCH_HEAD
fi

export BLOOD_CALLS=off
mkdir -p target
blood() { command blood --db target/blood-store "$@"; }
# Compiler output is noise until something fails.
quiet() {
  log=target/$1.log; shift
  "$@" >"$log" 2>&1 || { cat "$log" >&2; return 1; }
}

if [ -z "${SKIP_CHECKS:-}" ]; then
  blood check --all-errors
  blood lint
  blood test src
fi

quiet pune-wasm blood build pune_wasm.root -o target/pune.wasm --emit cdylib --target wasm32-unknown-unknown --opt z
quiet sakuga-wasm blood build sakuga_wasm.root -o target/sakuga.wasm --emit cdylib --target wasm32-unknown-unknown --opt z
quiet resume blood build resume.main -o target/resume
./target/resume
quiet builder blood build builder.main -o target/site-build

rm -rf dist
./target/site-build
quiet site-check blood build site_check.main -o target/site-check
./target/site-check
