#!/bin/sh
# Fetch the sources into .corpus/ (never committed) and rebuild the data files.
# papyri.info is updated to its latest version; the reference texts stay at the pinned versions in data/sources.json.
set -e
cd "$(dirname "$0")/.."
mkdir -p .corpus
if [ ! -d .corpus/idp ]; then
  git clone --depth 1 --filter=blob:none --sparse https://github.com/papyri/idp.data.git .corpus/idp
  git -C .corpus/idp sparse-checkout set DDbDP HGV_meta_EpiDoc HGV_trans_EpiDoc Translations DCLP APIS
else
  git -C .corpus/idp pull --depth 1 --rebase
fi

# pin <folder> <repository> <commit> [paths to keep]
pin() {
  dir=.corpus/$1; url=$2; commit=$3; shift 3
  if [ -d "$dir" ]; then [ "$(git -C "$dir" rev-parse HEAD)" = "$commit" ] && return
  else git init -q "$dir"; git -C "$dir" remote add origin "$url"; fi
  if [ $# -gt 0 ]; then git -C "$dir" sparse-checkout set --no-cone "$@"; fi
  git -C "$dir" fetch -q --depth 1 --filter=blob:none origin "$commit"
  git -C "$dir" checkout -q "$commit"
}
pin sblgnt https://github.com/Faithlife/SBLGNT.git 489e9591fcb25c7d13c953247376aec4e3b5f431
pin nestle1904 https://github.com/biblicalhumanities/Nestle1904.git 713f28a3b7d4d66132f5aa809fa223fe79762e5d '/morph/' '/README*' '/LICENSE*'
pin swete https://github.com/nathans/lxx-swete.git 26bad3eb42bba98471d154c954e36a6f30a0279d
pin fathers https://github.com/jtauber/apostolic-fathers.git a07f9207902d2a7a88aa3e7c8fb3671d7ef6f0ff
pin first1k https://github.com/OpenGreekAndLatin/First1KGreek.git 7d1ceb0a8849a07f79705836bd573917432bd173 /data/tlg0645/ /data/tlg2042/ /data/tlg2018/ /data/tlg0018/ /data/tlg1463/ /data/tlg0317/ /data/tlg2038/ /data/tlg2949/ /data/tlg2948/ /data/tlg1217/ '/*.md'
pin josephus https://github.com/PerseusDL/canonical-greekLit.git 7d430e754771db61a4ae6dc3e79965bf937623e9 /data/tlg0526/ '/*.md'
pin iip https://github.com/Brown-University-Library/iip-texts.git 0b7dc8358ccdfd0c9391f049da4839fbd91c26e5

python3 -I scripts/extract.py .corpus/idp data/texts.json
python3 -I scripts/inscriptions.py
python3 -I scripts/load.py
python3 -I scripts/match.py
python3 -I scripts/people.py
