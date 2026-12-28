#!/bin/sh
# Builds the site into dist/. Needs blood, clang, wasm-ld and typst on PATH.
#   ./build.sh          check, lint, test, then build and verify dist
#   SKIP_CHECKS=1 ./build.sh   build and verify dist
# To look at it afterwards: bun .blood-web/js/serve.mjs dist 4321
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
store=blood-store
blood() { command blood --db "target/$store" "$@"; }
# Compiler output is noise until something fails.
quiet() {
  # Builds that run at the same time can't share a store.
  store=store-$1 log=target/$1.log; shift
  "$@" >"$log" 2>&1 || { cat "$log" >&2; return 1; }
}

if [ -z "${SKIP_CHECKS:-}" ]; then
  blood check --all-errors
  blood lint
  blood test src
fi

wasm() { blood build "$1.root" -o "target/$2.wasm" --emit cdylib --target wasm32-unknown-unknown --opt z; }
tool() { blood build "$1.main" -o "target/$2"; }

rm -f target/*.wasm target/resume target/site-build target/site-check
quiet pune-wasm wasm pune_wasm pune &
quiet sakuga-wasm wasm sakuga_wasm sakuga &
quiet resume tool resume resume &
quiet builder tool builder site-build &
quiet site-check tool site_check site-check &
wait
# `wait` hides failures, so look for what each build should have left behind.
for file in pune.wasm sakuga.wasm resume site-build site-check; do
  [ -e "target/$file" ] || exit 1
done

./target/resume
rm -rf dist
./target/site-build
./target/site-check
