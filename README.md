# KlaseKo teacher pilot
Use fictional codes unless your school has authorized real student data. Without Supabase configuration, records stay in this browser and do not synchronize. With account sync enabled, full records are recoverable from Supabase and are not end-to-end encrypted; authorized project administrators may access them. Protect the local passphrase and export encrypted backups from Settings. Browser data can be erased.

## Start
Install Node 22, extract the full ZIP, then run node serve.cjs from the extracted folder. Open http://127.0.0.1:4180/ in Edge or Chrome. Wait for Offline ready. Practice mode is temporary. Choose Get started to create or sign in to an online account when configured, then create a separate local workspace passphrase. New devices can restore the account's cloud record after setting a local passphrase. Without cloud configuration, the workspace is local-only.

## Test a class
1. Add a class and paste learner codes, one per line. Existing records use row positions. Do not rearrange codes.
2. Open Attendance from Today. Mark exceptions, mark remaining present and save.
3. Create exam, enter a title, then tap A through D or paste the key. Save.
4. Link to gradebook once per quiz. Choose the intended subject, period and category. Check the grading weights in Classes before relying on results.
5. Print matching QR sheets. Check papers and review uncertain marks before saving. Use manual entry if the camera fails.
6. Open Reports for local quiz analytics and draft worksheets labelled SF1, SF2 or SF9. These are not official DepEd templates; use the current DepEd LIS records for official transactions.

## Rebuild
Run npm ci, npm run check, npm test, node tests/klase.mjs, node tests/link.mjs, npm run build, then node tests/install.mjs. The browser test tests/pilot.cjs needs Playwright, a fresh test browser on CDP localhost port 9452 and the local server on port 4296.

## Account and cloud setup
Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in the deployment environment; never commit credentials. Apply the Supabase migrations in order (`supabase/migrations/001_backups.sql`, `002_school.sql`, and `003_teacher_records.sql`). Configure Supabase Auth email confirmation, password reset, and the site's allowed redirect URLs for the deployed origin.

Automatic account sync writes the full validated workspace to the account-owned `teacher_records` table. Row-level security restricts access to the signed-in owner, and version checks prevent silent concurrent overwrites. This is recoverable account sync, not end-to-end encryption: the authorized Supabase project can read the stored records. Obtain school authorization before syncing real learner data. The separate optional snapshot backup remains encrypted with the local workspace key.

## Release limits
No native SQLite migration, photo OCR, commercial licenses or checkout in this build. Cloud sync requires a configured Supabase project and applied migrations; otherwise the app works locally only. Grading rules, print templates, backup recovery and camera accuracy need real-world validation before use with student records. Do not publish source, tests or environment files.

## DepEd forms and reports
The built-in forms are local worksheets and do not reproduce the current official DepEd templates. SF labels identify the related form family only; verify the exact template, fields and applicability in [DepEd LIS](https://lis.deped.gov.ph/) before printing or submitting. The SHS and Kindergarten worksheet IDs in the app are not verified official form IDs, and the incident/LIS-support worksheets are local helpers.

DO 006, s. 2025 identifies the Learning Outcome Assessment Record, Class Record, Test Result and Analysis, Report on Remedial and Intervention Program, and Individualized Learning Plan as standard forms for all teachers. Its ancillary form assignments vary by role. The app does not currently generate those official files.

Policy references checked on December 21, 2026: [DO 006, s. 2025](https://www.deped.gov.ph/2025/03/20/march-20-2025-do-006-s-2025-guidelines-on-the-streamlining-of-school-forms-and-reports-accomplished-by-teachers/) on streamlining school forms and reports; [DM 029, s. 2026](https://www.deped.gov.ph/2026/05/11/may-11-2026-dm-029-s-2026-national-technical-working-group-for-the-digitization-of-school-forms/); [DO 058, s. 2017](https://www.deped.gov.ph/2017/11/27/do-58-s-2017-adoption-of-new-school-forms-for-kindergarten-senior-high-school-alternative-learning-system-health-and-nutrition-and-standardization-of-permanent-records-3/); [DO 011, s. 2018](https://www.deped.gov.ph/2018/03/07/do-11-s-2018-guidelines-on-the-preparation-and-checking-of-school-forms/); and [DO 008, s. 2015](https://www.deped.gov.ph/2015/04/01/do-8-s-2015-policy-guidelines-on-classroom-assessment-for-the-k-to-12-basic-education-program/). Check DepEd for newer issuances before relying on these references.

## Brand and backups
This build uses Petrol, Tangerine, Ivory and Sea Glass. The app wordmark and symbol are vector paths under static/. The black wordmark appears on KlaseKo classroom printouts. Scanner sheets and school form layouts keep their original dimensions. The original local database and cloud table names remain unchanged for compatibility.

New encrypted backups use .klaseko. Restore accepts both .klaseko and older .tsekna files. Keep your passphrase. Data belongs to a single browser profile and origin, including the port. Use a backup when changing addresses.

Run node tests/branding.mjs after building to check the manifest, offline assets, spreadsheet name and restore filter. Use tests/ui.cjs for the current browser flow.
