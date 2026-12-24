# Nomina Sacra

A site for ancient papyri that name Jesus, Christ or Christians, built from the open papyri.info data.

- `pnpm dev`: run the site locally
- `pnpm update-corpus`: pull the latest papyri.info data, search it again, and print any new texts
- `data/drafts.json`: draft translations, keyed by Trismegistos number
- `data/log.json`: progress log, newest first
- `scripts/extract.py`: the search

Corpus data is CC BY 3.0, from the Duke Databank of Documentary Papyri, HGV, DCLP and APIS.
"Untranslated" here means no translation on papyri.info. Printed editions may have one.
