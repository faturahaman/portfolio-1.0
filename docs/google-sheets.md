# Google Sheets content source

The selected-work showcase can read a dedicated Google Sheets CSV tab on the
server. No browser API key, service-account key, Google sign-in, or extra
library is used. The existing GitHub archive and other resume sections keep
their existing data sources.

## Set up

1. Create a dedicated tab for public portfolio content. Keep unrelated/private
   information outside this tab. This integration does not change permissions.
2. Generate the current content as importable UTF-8 CSV (Node 22.18+ or 24):

   ```powershell
   node scripts/export-case-studies-template.mjs case-studies.csv
   ```

3. Import the CSV into the content tab. Keep the header row. Format `metric`
   and `id` as plain text so Google Sheets preserves values such as `5+`.
4. Choose a readable CSV source:
   - Publish **that content tab** to CSV through Google Sheets, if you want
     this content published. Copy its published CSV URL.
   - Or use an existing publicly readable tab's export URL:
     `https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/export?format=csv&gid=TAB_ID`.
     An ordinary private or `/edit` URL cannot be fetched anonymously.
   - Private authenticated Sheets are not supported by this CSV adapter. Do
     not make an existing private spreadsheet public just to use this mode.
5. Copy `.env.example` to `.env.local` and set:

   ```dotenv
   GOOGLE_SHEETS_CASE_STUDIES_CSV_URL="YOUR_GOOGLE_SHEETS_CSV_URL"
   ```

6. Restart local development after setting the variable. For hosting, configure
   the same **server-only** environment variable and deploy once. Later content
   edits in Sheets do not require redeployment.

Google can cache published exports independently. Next.js revalidates its data
cache after 60 seconds on a subsequent request. The first request after expiry
may receive the previous cached content while refresh runs. This is not live
push: reload or revisit the page to retrieve updated content. Editing a Sheet
does not automatically update an already-open page.

## Columns

One row is one case study. Keep unique, stable IDs when editing/reordering.
Indonesian copy can be empty and will use English. English copy is required
for every published row. Keep the column names exactly as below:

| Column | Meaning |
| --- | --- |
| `id` | Stable lowercase identifier, e.g. `cms`; letters, digits, `_` or `-` |
| `published` | `TRUE` shows a case; `FALSE` or blank keeps it hidden |
| `order` | Ascending numeric order; blank preserves row order |
| `category_en`, `category_id` | Project-tab label |
| `title_en`, `title_id` | Case-study headline |
| `summary_en`, `summary_id` | Short project context |
| `metric_label_en`, `metric_label_id` | Explanation of the result |
| `outcome_en`, `outcome_id` | Longer result description |
| `metric` | Display text such as `60–70%`, `5+`, `100%` |
| `tags` | Technology names separated with `\|`, e.g. `React \| Laravel` |
| `layer_1_name` | First system layer's name |
| `layer_1_detail_en`, `layer_1_detail_id` | First layer's explanation |
| `layer_2_name` | Second layer's name |
| `layer_2_detail_en`, `layer_2_detail_id` | Second layer's explanation |
| `layer_3_name` | Third layer's name |
| `layer_3_detail_en`, `layer_3_detail_id` | Third layer's explanation |

Add/delete rows to change the number of studies. Tabs scroll horizontally when
needed. The diagram continues to have three layers per study. Supports up to
200 non-empty rows, of which up to 50 can be published. Don't add notes below
the content table. Keep the metric claims accurate and verifiable.

## Failure behavior

- No source configured: the current local cases remain visible.
- A timeout (5 seconds), inaccessible Sheet, login page, or malformed published
  row: the whole showcase falls back to the current local cases. A diagnostic
  appears in server logs, without logging the CSV contents.
- A valid Sheet with no published rows: an empty-state message appears. This
  honors the publishing controls rather than resurrecting hidden projects.
- Duplicate IDs or invalid required cells reject the entire remote response,
  so the page doesn't quietly drop individual published projects.
- HTML in cells is rendered as text. Sheet values are never executed as code.

The Google Drive connection in the development assistant is separate from
production website authentication. Connecting Drive here does not grant the
public website access to a private Sheet.

## Checks

```powershell
node --test --test-isolation=none tests/case-studies-sheet.test.mjs
npm run build
```
