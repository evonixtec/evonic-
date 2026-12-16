export interface StoreCategoryDef {
  slug: string;
  categoryName: string;
  label: string;
  title: string;
  description: string;
  heading: string;
  subheading: string;
}

export const STORE_CATEGORIES: StoreCategoryDef[] = [
  {
    slug: 'pos-terminals',
    categoryName: 'POS Hardware',
    label: 'POS Terminals & Billing',
    title: 'POS Terminals & Billing Hardware | Evonix Store',
    description:
      'Dual-screen touch POS terminals, 2D barcode scanners, heavy-duty cash drawers, and complete counter billing bundles with Sialkot warranty.',
    heading: 'POS Terminals & Retail Billing Hardware',
    subheading: 'All-in-One Touch POS Systems, 2D Barcode Scanners & Cash Drawers',
  },
  {
    slug: 'printers',
    categoryName: 'Printers & Scanners',
    label: 'Thermal & Laser Printers',
    title: 'Thermal Receipt & Laser Printers | Evonix Store',
    description:
      '80mm auto-cutter thermal receipt printers, 4x6 shipping barcode label printers, and commercial HP & Canon laser printers in Sialkot.',
    heading: 'Thermal Receipt, Barcode & Laser Printers',
    subheading: '80mm POS Receipt Printers, 4x6 Label Printers & Heavy-Duty Laser Units',
  },
  {
    slug: 'laptops',
    categoryName: 'Laptops & PCs',
    label: 'Commercial Business Laptops',
    title: 'Certified Commercial Business Laptops | Evonix Store',
    description:
      'Certified HP EliteBook, Dell Latitude, and Lenovo ThinkPad Core i5 & i7 bench-tested commercial laptops with written Sialkot warranty.',
    heading: 'Certified Business Laptops — Commercial Grade',
    subheading: '40-Point Bench Tested HP, Dell & Lenovo Laptops with Written Warranty',
  },
  {
    slug: 'desktops',
    categoryName: 'Desktops & Workstations',
    label: 'Desktops & Towers',
    title: 'Office Desktops & Tower Workstations | Evonix Store',
    description:
      'Commercial Dell OptiPlex, HP ProDesk, and Xeon CAD tower workstations tested for 24/7 billing counters and export factory offices.',
    heading: 'Office Desktops & Commercial Workstations',
    subheading: 'High-Uptime Billing PCs & Export Factory Desktop Towers',
  },
  {
    slug: 'ram-upgrades',
    categoryName: 'RAM Upgrades',
    label: 'RAM Memory Upgrades',
    title: 'Laptop & Desktop RAM Upgrades | Evonix Store',
    description:
      'Genuine DDR3L, DDR4, and DDR5 memory upgrades for HP, Dell, and Lenovo laptops and office desktops with free Sialkot lab installation.',
    heading: 'DDR4 & DDR5 RAM Memory Upgrades',
    subheading: 'Genuine Laptop SODIMM & Desktop Memory Modules',
  },
  {
    slug: 'ssd-storage',
    categoryName: 'SSD & Storage',
    label: 'NVMe & SATA SSDs',
    title: 'NVMe & SATA SSD Upgrades | Evonix Store',
    description:
      'High-speed NVMe M.2 and 2.5-inch SATA SSDs with lossless OS cloning and 3-year warranty in Sialkot.',
    heading: 'NVMe M.2 & SATA Solid State Drives (SSD)',
    subheading: '10x Faster Boot Speeds with Lossless Data Migration',
  },
  {
    slug: 'hardware-repair',
    categoryName: 'Spare Parts & Accessories',
    label: 'Hardware Repair & Parts',
    title: 'IT Hardware Repair & Original Parts | Evonix Store',
    description:
      'Chip-level laptop motherboard diagnostics, printer fuser servicing, original chargers, batteries, and on-site hardware repair in Sialkot.',
    heading: 'Hardware Lab Repair & Genuine Replacement Parts',
    subheading: 'Original Adapters, Laptop Batteries, Thermal Servicing & On-Site Support',
  },
  {
    slug: 'laptop-repairing-sialkot',
    categoryName: 'Laptops & PCs',
    label: 'Laptop Repairing Sialkot',
    title: 'Laptop Repairing & Parts in Sialkot | Evonix Store',
    description:
      'Precision laptop repairing in Sialkot: Type-C charging IC replacement, hinge rebuilds, screen swaps, SSD upgrades, and certified replacement laptops.',
    heading: 'Laptop Repairing Lab & Replacement Units in Sialkot',
    subheading: 'Chip-Level Diagnostics, Type-C Power IC Repair & Certified Business Laptops',
  },
];

export const STORE_CATEGORY_BY_SLUG: Record<string, StoreCategoryDef> = Object.fromEntries(
  STORE_CATEGORIES.map((c) => [c.slug, c])
);

const CATEGORY_TO_SLUG_MAP: Record<string, string> = {
  'POS Hardware': 'pos-terminals',
  'Printers & Scanners': 'printers',
  'Laptops & PCs': 'laptops',
  'Desktops & Workstations': 'desktops',
  'RAM Upgrades': 'ram-upgrades',
  'SSD & Storage': 'ssd-storage',
  'Hard Disk Drives (HDD)': 'ssd-storage',
  'Keyboards & Mice': 'pos-terminals',
  'Spare Parts & Accessories': 'hardware-repair',
};

export function getStoreCategoryBySlug(slug: string | null | undefined): StoreCategoryDef | null {
  if (!slug) return null;
  const clean = slug.replace(/^\/+|\/+$/g, '').toLowerCase();
  return STORE_CATEGORY_BY_SLUG[clean] || null;
}

export function getStoreCategorySlug(categoryName: string): string {
  return CATEGORY_TO_SLUG_MAP[categoryName] || 'laptops';
}
