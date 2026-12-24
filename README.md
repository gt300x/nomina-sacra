# Nomina Sacra

A site for ancient papyri and inscriptions that name Jesus, Christ or Christians, built from openly licensed data.

- `pnpm dev`: run the site locally
- `pnpm update-corpus`: fetch the sources and rerun every search
- `data/drafts.json`: draft translations, keyed by Trismegistos number
- `data/log.json`: progress log, newest first
- `data/reviews/`: AI specialists' notes on each lead. `python3 -I scripts/leads.py` merges them into `data/leads.json`
- `scripts/extract.py`, `scripts/inscriptions.py`: find the texts
- `scripts/match.py`: find quotations, with its own tests against chance
- `scripts/people.py`: find one person in several papyri. Its results failed our accuracy check, so the full list is not published

"Needs a translation" means none on papyri.info. Printed editions may have one.
A lead is not a discovery until a specialist confirms it.

Sources, versions and licences: `data/sources.json` and [LICENSE.md](LICENSE.md). The inscriptions are for non-commercial use only.
