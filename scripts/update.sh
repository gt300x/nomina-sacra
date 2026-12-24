#!/bin/sh
# Pull the latest papyri.info data and re-run the extraction.
set -e
cd "$(dirname "$0")/.."
if [ ! -d .corpus/idp ]; then
  mkdir -p .corpus
  git clone --depth 1 --filter=blob:none --sparse https://github.com/papyri/idp.data.git .corpus/idp
  git -C .corpus/idp sparse-checkout set DDbDP HGV_meta_EpiDoc Translations DCLP APIS
else
  git -C .corpus/idp pull --depth 1 --rebase
fi
python3 -I scripts/extract.py .corpus/idp data/texts.json
