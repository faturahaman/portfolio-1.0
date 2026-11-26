import { getCaseStudies } from '@/lib/server-case-studies'
import { WorkShowcase } from './work-showcase'

export async function SelectedWorkSection() {
  return <WorkShowcase caseStudies={await getCaseStudies()} />
}
