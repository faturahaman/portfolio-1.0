import type { CaseStudy } from '@/data/case-studies'

const COPY_FIELDS = ['category', 'title', 'summary', 'metric_label', 'outcome'] as const
export const CASE_STUDY_COLUMNS = [
  'id', 'published', 'order',
  ...COPY_FIELDS.flatMap(field => [`${field}_en`, `${field}_id`]),
  'metric', 'tags',
  ...[1, 2, 3].flatMap(index => [`layer_${index}_name`, `layer_${index}_detail_en`, `layer_${index}_detail_id`]),
]

/** Decode quoted CSV cells, including commas, escaped quotes and multiline copy. */
export function parseCsv(input: string): string[][] {
  if (input.length > 2_000_000) throw new Error('Sheet exceeds the supported size')
  const source = input.replace(/^\uFEFF/, '')
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let quoted = false
  let closed = false
  const endCell = () => { row.push(cell); cell = ''; closed = false }
  const endRow = () => { endCell(); rows.push(row); row = [] }

  for (let index = 0; index < source.length; index++) {
    const char = source[index]
    if (quoted) {
      if (char === '"' && source[index + 1] === '"') { cell += '"'; index++ }
      else if (char === '"') { quoted = false; closed = true }
      else cell += char
    } else if (char === ',') endCell()
    else if (char === '\n' || char === '\r') {
      if (char === '\r' && source[index + 1] === '\n') index++
      endRow()
    } else if (char === '"' && cell.length === 0 && !closed) quoted = true
    else if (closed || char === '"') throw new Error('Malformed quoted CSV cell')
    else cell += char
  }
  if (quoted) throw new Error('Unclosed quoted CSV cell')
  if (cell.length > 0 || row.length > 0 || closed) endRow()
  return rows.filter(cells => cells.some(value => value.trim() !== ''))
}

/** Accept only Google Sheets CSV export URLs, never arbitrary fetch targets. */
export function normalizeSheetCsvUrl(input: string): string {
  const url = new URL(input)
  if (url.protocol !== 'https:' || url.hostname !== 'docs.google.com' || url.port || url.username || url.password) {
    throw new Error('Use a Google Sheets HTTPS CSV URL')
  }
  const match = url.pathname.match(/^\/spreadsheets\/d\/(e\/)?([\w-]+)\/(pub|pubhtml|export)\/?$/)
  if (!match || (!!match[1] && match[3] === 'export') || (!match[1] && match[3] !== 'export')) {
    throw new Error('Use the published CSV or export URL, not the edit link')
  }
  const published = Boolean(match[1])
  const canonical = new URL(`https://docs.google.com/spreadsheets/d/${match[1] ?? ''}${match[2]}/${published ? 'pub' : 'export'}`)
  canonical.searchParams.set(published ? 'output' : 'format', 'csv')
  const gid = url.searchParams.get('gid')
  if (gid !== null) {
    if (!/^\d+$/.test(gid)) throw new Error('Invalid Google Sheets tab ID')
    canonical.searchParams.set('gid', gid)
  }
  if (published) canonical.searchParams.set('single', 'true')
  return canonical.toString()
}

export function parseCaseStudiesCsv(source: string): CaseStudy[] {
  const [header, ...rows] = parseCsv(source)
  if (!header || rows.length > 200) throw new Error('Missing headers or too many Sheet rows')
  const columns = header.map(value => value.trim().toLowerCase())
  if (new Set(columns).size !== columns.length) throw new Error('Duplicate column headers')
  // Indonesian copy is optional and falls back to the corresponding English cell.
  const required = CASE_STUDY_COLUMNS.filter(name => !name.endsWith('_id') && name !== 'order')
  if (required.some(name => !columns.includes(name))) throw new Error('The Sheet is missing required columns')
  const ids = new Set<string>()
  const studies: { study: CaseStudy; order: number }[] = []

  rows.forEach((cells, rowIndex) => {
    const get = (name: string) => (cells[columns.indexOf(name)] ?? '').trim()
    const published = get('published').toLowerCase()
    if (published === '' || published === 'false') return
    if (published !== 'true') throw new Error(`Row ${rowIndex + 2}: published must be TRUE or FALSE`)
    const text = (name: string) => {
      const value = get(name)
      if (!value || value.length > 4000) throw new Error(`Row ${rowIndex + 2}: invalid ${name}`)
      return value
    }
    const copy = (name: string) => {
      const en = text(`${name}_en`)
      return { en, id: get(`${name}_id`) || en }
    }
    const id = text('id')
    if (!/^[a-z0-9][a-z0-9_-]{0,63}$/.test(id) || ids.has(id)) throw new Error(`Row ${rowIndex + 2}: invalid or duplicate id`)
    ids.add(id)
    const order = get('order') === '' ? rowIndex : Number(get('order'))
    if (!Number.isFinite(order)) throw new Error(`Row ${rowIndex + 2}: invalid order`)
    const tags = text('tags').split('|').map(tag => tag.trim()).filter(Boolean)
    if (tags.length === 0 || tags.length > 12) throw new Error(`Row ${rowIndex + 2}: invalid tags`)
    const layer = (index: number) => ({ name: text(`layer_${index}_name`), detail: copy(`layer_${index}_detail`) })
    studies.push({ order, study: {
      id, category: copy('category'), title: copy('title'), summary: copy('summary'),
      metric: text('metric'), metricLabel: copy('metric_label'), outcome: copy('outcome'),
      tags, layers: [layer(1), layer(2), layer(3)],
    } })
  })
  if (studies.length > 50) throw new Error('At most 50 published studies are supported')
  return studies.sort((a, b) => a.order - b.order).map(entry => entry.study)
}
