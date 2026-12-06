#!/bin/sh
# build, syntax-check, then smoke + member-signature compare against the baseline
cd "$(dirname "$0")/.." || exit 1
node build.mjs out.html >/dev/null || exit 1
awk '/<script type="module">/{f=1;next}/<\/script>/{if(f){exit}}f' out.html > /tmp/_mod.mjs
node --check /tmp/_mod.mjs || { echo SYNTAX_FAIL; exit 1; }
python3 tools/check.py out.html compare "${1:-tools/sig_baseline.json}"
