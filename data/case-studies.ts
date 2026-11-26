import type { LanguageCode } from '@/lib/translations'

type Copy = Record<LanguageCode, string>
type Layer = { name: string; detail: Copy }
export type CaseStudy = {
  id: string
  category: Copy
  title: Copy
  summary: Copy
  metric: string
  metricLabel: Copy
  outcome: Copy
  tags: string[]
  layers: [Layer, Layer, Layer]
}

// Curated from the existing EXPERIENCE records in resume.ts, not live analytics.
export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'cms',
    category: { en: 'Content platforms', id: 'Platform konten' },
    title: { en: 'A clearer path from content to publication.', id: 'Dari konten ke publikasi, lebih sederhana.' },
    summary: { en: 'Government website and CMS development at DISKOMINFO Bogor City.', id: 'Pengembangan website pemerintah dan CMS di DISKOMINFO Kota Bogor.' },
    metric: '60–70%',
    metricLabel: { en: 'less time spent updating content', id: 'pengurangan waktu pembaruan konten' },
    outcome: { en: 'Content automation reduced update time, supported by 15+ CMS features and 20+ REST API endpoints.', id: 'Otomasi konten memangkas waktu pembaruan, didukung 15+ fitur CMS dan 20+ REST API endpoints.' },
    tags: ['React', 'Laravel', 'REST API'],
    layers: [
      { name: 'CMS', detail: { en: 'Structured management of articles, pages, and media, with authentication and role management.', id: 'Pengelolaan artikel, halaman, dan media terstruktur, dengan autentikasi dan manajemen role.' } },
      { name: 'REST API', detail: { en: '20+ endpoints connect the admin panel to content operations.', id: '20+ endpoints menghubungkan admin panel dengan operasi konten.' } },
      { name: 'Website', detail: { en: 'The official kominfo.kotabogor.go.id website, developed with React and Laravel.', id: 'Website resmi kominfo.kotabogor.go.id, dikembangkan dengan React dan Laravel.' } },
    ],
  },
  {
    id: 'healthcare',
    category: { en: 'Multi-tenant systems', id: 'Sistem multi-tenant' },
    title: { en: 'One system. Multiple health centres.', id: 'Satu sistem. Banyak puskesmas.' },
    summary: { en: 'Multi-tenant puskesmas application development at DISKOMINFO Bogor City.', id: 'Pengembangan aplikasi puskesmas multi-tenant di DISKOMINFO Kota Bogor.' },
    metric: '5+',
    metricLabel: { en: 'tenants supported in one system', id: 'tenant didukung dalam satu sistem' },
    outcome: { en: '25+ API endpoints, JWT/RBAC access control, and database optimization that improved query efficiency by 30–40%.', id: '25+ API endpoints, kontrol akses JWT/RBAC, dan optimasi database yang meningkatkan efisiensi query 30–40%.' },
    tags: ['Next.js', 'NestJS', 'MySQL'],
    layers: [
      { name: 'Next.js', detail: { en: 'The application interface serves workflows across 5+ health-centre tenants.', id: 'Antarmuka aplikasi mendukung alur kerja di 5+ tenant puskesmas.' } },
      { name: 'NestJS', detail: { en: '25+ endpoints handle system operations, with JWT authentication and role-based authorization.', id: '25+ endpoints menangani operasi sistem, dengan autentikasi JWT dan otorisasi berbasis role.' } },
      { name: 'MySQL', detail: { en: 'Database migration and query optimization improved efficiency while processing 1,000+ government records.', id: 'Migrasi database dan optimasi query meningkatkan efisiensi dalam pemrosesan 1.000+ data pemerintah.' } },
    ],
  },
  {
    id: 'freelance',
    category: { en: 'Freelance delivery', id: 'Proyek freelance' },
    title: { en: 'Built around real business needs.', id: 'Dibangun untuk kebutuhan bisnis nyata.' },
    summary: { en: 'Custom web applications, dashboards, and API integrations for freelance clients.', id: 'Aplikasi web custom, dashboard, dan integrasi API untuk klien freelance.' },
    metric: '100%',
    metricLabel: { en: 'on-time project delivery', id: 'pengiriman proyek tepat waktu' },
    outcome: { en: 'Delivered 5+ client applications and 10+ custom features, with website optimization reaching 80–95+ PageSpeed scores.', id: 'Mengerjakan 5+ aplikasi klien dan 10+ fitur custom, dengan optimasi website mencapai skor PageSpeed 80–95+.' },
    tags: ['JavaScript', 'PHP', 'MySQL'],
    layers: [
      { name: 'Web app', detail: { en: 'Responsive interfaces built around requirements discussed directly with each client.', id: 'Antarmuka responsif berdasarkan kebutuhan yang dibahas langsung bersama tiap klien.' } },
      { name: 'Features', detail: { en: '10+ custom features across authentication, dashboards, and API integrations.', id: '10+ fitur custom meliputi autentikasi, dashboard, dan integrasi API.' } },
      { name: 'Delivery', detail: { en: 'Performance optimization and a 100% on-time delivery record across freelance projects.', id: 'Optimasi performa dan rekam pengiriman 100% tepat waktu untuk proyek freelance.' } },
    ],
  },
]
