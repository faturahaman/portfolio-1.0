import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import ts from 'typescript'
import { CASE_STUDIES } from '../data/case-studies.ts'
import { CASE_STUDY_COLUMNS, normalizeSheetCsvUrl, parseCsv, parseCaseStudiesCsv } from '../lib/case-studies-sheet.ts'

function row(study, order = 0) {
  const cells = { id: study.id, published: 'TRUE', order: String(order), metric: study.metric, tags: study.tags.join(' | ') }
  for (const [column, property] of Object.entries({category: 'category', title: 'title', summary: 'summary', metric_label: 'metricLabel', outcome: 'outcome'})) {
    cells[`${column}_en`] = study[property].en
    cells[`${column}_id`] = study[property].id
  }
  study.layers.forEach((layer, index) => {
    cells[`layer_${index + 1}_name`] = layer.name
    cells[`layer_${index + 1}_detail_en`] = layer.detail.en
    cells[`layer_${index + 1}_detail_id`] = layer.detail.id
  })
  return cells
}
const quote = value => `"${String(value ?? '').replaceAll('"', '""')}"`
const csv = (rows, columns = CASE_STUDY_COLUMNS) => [columns, ...rows.map(cells => columns.map(name => cells[name] ?? ''))].map(cells => cells.map(quote).join(',')).join('\r\n')
const seed = () => CASE_STUDIES.map(row)

test('CSV handles multiline copy, commas, escaped quotes, CRLF and BOM', () => {
  assert.deepEqual(parseCsv('\uFEFFid,title\r\n1,"Hi, ""Riffa""\nNext line"\r\n'), [['id', 'title'], ['1', 'Hi, "Riffa"\nNext line']])
  for (const invalid of ['a,"unfinished', 'a,"closed"extra', 'a,b"bad']) assert.throws(() => parseCsv(invalid))
})
test('existing bilingual showcase content round trips through the Sheet schema', () => {
  assert.deepEqual(parseCaseStudiesCsv(csv(seed())), CASE_STUDIES)
})
test('row order and publishing controls determine visible projects', () => {
  const rows = seed()
  rows[0].order = '20'
  rows[1].order = '10'
  rows[2].published = 'FALSE'
  assert.deepEqual(parseCaseStudiesCsv(csv(rows)).map(item => item.id), ['healthcare', 'cms'])
  assert.deepEqual(parseCaseStudiesCsv(csv(rows.map(item => ({ ...item, published: 'FALSE' })))), [])
})
test('optional Indonesian cells fall back to English', () => {
  const columns = CASE_STUDY_COLUMNS.filter(name => !name.endsWith('_id'))
  const [item] = parseCaseStudiesCsv(csv([row(CASE_STUDIES[0])], columns))
  assert.equal(item.title.id, item.title.en)
  assert.equal(item.layers[2].detail.id, item.layers[2].detail.en)
})
test('invalid published rows reject the entire response instead of losing content silently', () => {
  for (const change of [{id: 'bad id'}, {title_en: ''}, {published: 'yes'}, {order: 'NaN'}, {tags: '|'}]) {
    assert.throws(() => parseCaseStudiesCsv(csv([{...row(CASE_STUDIES[0]), ...change}])))
  }
  assert.throws(() => parseCaseStudiesCsv(csv([row(CASE_STUDIES[0]), row(CASE_STUDIES[0])])) )
  assert.throws(() => parseCaseStudiesCsv(csv(seed(), ['id', 'published'])))
  assert.throws(() => parseCaseStudiesCsv('id,id\n1,2'))
})
test('Google Sheets URLs are canonicalized and other fetch targets are rejected', () => {
  assert.equal(normalizeSheetCsvUrl('https://docs.google.com/spreadsheets/d/e/demo/pubhtml?gid=0&widget=true'), 'https://docs.google.com/spreadsheets/d/e/demo/pub?output=csv&gid=0&single=true')
  assert.equal(normalizeSheetCsvUrl('https://docs.google.com/spreadsheets/d/demo/export?gid=123'), 'https://docs.google.com/spreadsheets/d/demo/export?format=csv&gid=123')
  for (const value of ['http://docs.google.com/spreadsheets/d/demo/export', 'https://evil.example/file.csv', 'https://docs.google.com.evil.example/file.csv', 'https://docs.google.com/spreadsheets/d/demo/edit', 'https://docs.google.com/spreadsheets/d/demo/export?gid=bad']) assert.throws(() => normalizeSheetCsvUrl(value))
})

function loader(url, fetcher) {
  const code = ts.transpileModule(fs.readFileSync(new URL('../lib/server-case-studies.ts', import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText
  const context = {
    exports: {}, process: {env: {GOOGLE_SHEETS_CASE_STUDIES_CSV_URL: url}}, fetch: fetcher, AbortSignal,
    console: {warn: () => {}},
    require: name => name === 'server-only' ? {} : name.endsWith('/case-studies-sheet') ? {normalizeSheetCsvUrl, parseCaseStudiesCsv} : {CASE_STUDIES},
  }
  vm.runInNewContext(code, context)
  return context.exports.getCaseStudies
}
test('no configuration preserves local content without a network request', async () => {
  assert.equal(await loader('', () => {throw new Error('must not fetch')})(), CASE_STUDIES)
})
test('remote content is read on the server with a 60-second Next cache', async () => {
  const get = loader('https://docs.google.com/spreadsheets/d/demo/export', async (url, options) => {
    assert.match(url, /format=csv/)
    assert.equal(options.next.revalidate, 60)
    assert.ok(options.signal)
    return new Response(csv([row(CASE_STUDIES[1])]), {headers: {'Content-Type': 'text/csv'}})
  })
  assert.equal((await get())[0].id, 'healthcare')
})
test('inaccessible, HTML, network-error and invalid Sheets preserve local content', async () => {
  const sources = [
    async () => new Response('', {status: 403}),
    async () => new Response('<html>Login</html>', {headers: {'Content-Type': 'text/html'}}),
    async () => {throw new Error('offline')},
    async () => new Response('invalid,csv'),
  ]
  for (const fetcher of sources) {
    assert.equal(await loader('https://docs.google.com/spreadsheets/d/demo/export', fetcher)(), CASE_STUDIES)
  }
})
