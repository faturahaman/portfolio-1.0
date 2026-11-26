import 'server-only'

import { CASE_STUDIES, type CaseStudy } from '@/data/case-studies'
import { normalizeSheetCsvUrl, parseCaseStudiesCsv } from '@/lib/case-studies-sheet'

export async function getCaseStudies(): Promise<CaseStudy[]> {
  const configuredUrl = process.env.GOOGLE_SHEETS_CASE_STUDIES_CSV_URL?.trim()
  if (!configuredUrl) return CASE_STUDIES

  try {
    const url = normalizeSheetCsvUrl(configuredUrl)
    const response = await fetch(url, {
      headers: { Accept: 'text/csv' },
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(5000),
    })
    if (!response.ok) throw new Error(`Google Sheets returned HTTP ${response.status}`)
    const contentType = response.headers.get('content-type') ?? ''
    if (contentType.includes('text/html')) throw new Error('Sheet returned HTML; check CSV access')
    return parseCaseStudiesCsv(await response.text())
  } catch (error) {
    console.warn('[case-studies] Google Sheets unavailable; using local content.', error instanceof Error ? error.message : 'Unknown error')
    return CASE_STUDIES
  }
}
