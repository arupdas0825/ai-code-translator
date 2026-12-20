#!/usr/bin/env bash
set -euo pipefail
mkdir -p build
g++ -std=c++17 -Wall -Wextra -Werror examples/summary.cpp -o build/summary_cpp
rustc --edition 2021 -D warnings examples/summary.rs -o build/summary_rs
expected='mean=6.0, above=2'
[[ "$(build/summary_cpp)" == "$expected" ]]
[[ "$(build/summary_rs)" == "$expected" ]]
[[ "$(Rscript --vanilla examples/summary.R)" == "$expected" ]]
