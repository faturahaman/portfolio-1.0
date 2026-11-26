import fs from 'node:fs'
import { CASE_STUDIES } from '../data/case-studies.ts'
import { CASE_STUDY_COLUMNS } from '../lib/case-studies-sheet.ts'

const rows = CASE_STUDIES.map((study, index) => {
  const row = { id: study.id, published: 'TRUE', order: String(index + 1), metric: study.metric, tags: study.tags.join(' | ') }
  for (const [column, property] of Object.entries({ category: 'category', title: 'title', summary: 'summary', metric_label: 'metricLabel', outcome: 'outcome' })) {
    for (const language of ['en', 'id']) row[`${column}_${language}`] = study[property][language]
  }
  study.layers.forEach((layer, index) => {
    row[`layer_${index + 1}_name`] = layer.name
    for (const language of ['en', 'id']) row[`layer_${index + 1}_detail_${language}`] = layer.detail[language]
  })
  return row
})
const quote = value => `"${String(value ?? '').replaceAll('"', '""')}"`
const csv = [CASE_STUDY_COLUMNS, ...rows.map(row => CASE_STUDY_COLUMNS.map(column => row[column]))].map(row => row.map(quote).join(',')).join('\r\n') + '\r\n'
const [output] = process.argv.slice(2)
if (output) fs.writeFileSync(output, csv, 'utf8')
else process.stdout.write(csv)
