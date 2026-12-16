import { SectionId } from '../../types';

export type BlogCategory = 'web-graphics' | 'software-dev' | 'hardware-repair';

export interface BlogInternalLink {
  label: string;
  targetSection: SectionId | string;
  anchorText: string;
  toolPage?: string;
  targetPage?: string;
  description?: string;
}

export interface BlogFAQ {
  question: string;
  answer: string;
}

export interface BlogDiagnosticRow {
  symptom: string;
  likelyComponent: string;
  diagnosticCheck: string;
  repairAction: string;
}

export interface BlogHighlightCta {
  badge: string;
  heading: string;
  description: string;
  primaryLabel: string;
  primaryHref: string;
  primarySection: string;
  secondaryLabel: string;
  secondaryHref: string;
  secondarySection: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  category: BlogCategory;
  categoryLabel: string;
  excerpt: string;
  readTime: string;
  publishedDate: string;
  author: {
    name: string;
    role: string;
  };
  tags: string[];
  metaTitle: string;
  metaDescription: string;
  targetKeywords: string[];
  internalLinks: BlogInternalLink[];
  imageUrl?: string;
  imageAlt?: string;
  content: string;
  faqs?: BlogFAQ[];
  diagnosticTable?: {
    title: string;
    rows: BlogDiagnosticRow[];
  };
  highlightCta?: BlogHighlightCta;
}
