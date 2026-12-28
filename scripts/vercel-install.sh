#!/bin/sh
set -eu

# Amazon Linux's unversioned clang is too old for Blood.
dnf install -y --setopt=max_parallel_downloads=10 --setopt=install_weak_deps=False clang19-19.1.7 lld19-19.1.7 git-core tar gzip xz

tools="$PWD/target/tools"
mkdir -p "$tools"
cd "$tools"

download() {
  curl -fsSL --retry 3 "$1" -o "$2"
  printf '%s  %s\n' "$3" "$2" | sha256sum -c -
}

download https://github.com/anomalyco/blood/releases/download/v0.0.25/blood-0.0.25-linux-x86_64.tar.gz blood.tar.gz \
  0c5e90877eda2a174500dbe02f37b35b0c5e771a7e60919b3eb42cb517fd7e84
tar xzf blood.tar.gz blood std-store
download https://github.com/typst/typst/releases/download/v0.15.1/typst-x86_64-unknown-linux-musl.tar.xz typst.tar.xz \
  a6d077d0a95eed5a2eba715b2dae06be954f624ccbf85758a03f389ded33118c
tar xJf typst.tar.xz --strip-components=1 typst-x86_64-unknown-linux-musl/typst
rm -f blood.tar.gz typst.tar.xz
