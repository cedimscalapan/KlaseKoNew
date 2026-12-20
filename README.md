# KlaseKo teacher pilot
Use fictional codes only. This package has no configured cloud account and does not synchronize devices. Protect the local passphrase and export encrypted backups from Settings. Browser data can be erased.

## Start
Install Node 22, extract the full ZIP, then run node serve.cjs from the extracted folder. Open http://127.0.0.1:4180/ in Edge or Chrome. Use the same address and browser profile every time. Wait for Offline ready. Practice mode is temporary. Choose My workspace to create a local encrypted record.

## Test a class
1. Add a class and paste learner codes, one per line. Existing records use row positions. Do not rearrange codes.
2. Open Attendance from Today. Mark exceptions, mark remaining present and save.
3. Create exam, enter a title, then tap A through D or paste the key. Save.
4. Link to gradebook once per quiz. Choose the intended subject, period and category. Check the grading weights in Classes before relying on results.
5. Print matching QR sheets. Check papers and review uncertain marks before saving. Use manual entry if the camera fails.
6. Open Reports and select the class for results and SF1, SF2 or SF9 drafts. Review and reapply grades after any edits.

## Rebuild
Run npm ci, npm run check, npm test, node tests/klase.mjs, node tests/link.mjs, npm run build, then node tests/install.mjs. The browser test tests/pilot.cjs needs Playwright, a fresh test browser on CDP localhost port 9452 and the local server on port 4296.

## Release limits
No native SQLite migration, automatic cloud sync, photo OCR, commercial licenses or checkout in this build. Grading rules, print templates, backup recovery and camera accuracy need real-world validation before use with student records. Do not publish source, tests or environment files.

## Brand and backups
This build uses Petrol, Tangerine, Ivory and Sea Glass. The app wordmark and symbol are vector paths under static/. The black wordmark appears on KlaseKo classroom printouts. Scanner sheets and school form layouts keep their original dimensions. The original local database and cloud table names remain unchanged for compatibility.

New encrypted backups use .klaseko. Restore accepts both .klaseko and older .tsekna files. Keep your passphrase. Data belongs to a single browser profile and origin, including the port. Use a backup when changing addresses.

Run node tests/branding.mjs after building to check the manifest, offline assets, spreadsheet name and restore filter. Use tests/ui.cjs for the current browser flow.
