import React from 'react';
import { GLOBAL_BLOGS_DATA } from '../config/blogsList';
import { toolsRegistry } from '../data/toolsRegistry';
import { isStoreSubdomain } from '../lib/domainUtils';
import { STORE_CATEGORIES } from '../data/storeCategories';
import { COMPREHENSIVE_STORE_PRODUCTS } from '../data/storeProducts';
import { HARDWARE_STORE_BLOGS } from '../data/blogs';

export default function FooterLinks() {
  const isStoreHost = isStoreSubdomain();

  // Sialkot Localized Sells & Service Branches Area Clusters Array
  const locationLinks = isStoreHost
    ? [
        { name: "All Store Hardware", path: "/" },
        { name: "Sialkot POS Hardware Depot", path: "/locations/sialkot/pos-hardware" },
        ...STORE_CATEGORIES.map((cat) => ({
          name: cat.label,
          path: `/${cat.slug}`,
        })),
      ]
    : [
        { name: "Sialkot POS Hardware Depot", path: "/locations/sialkot/pos-hardware" },
        { name: "Daska IT Support Hub", path: "/locations/daska" },
        { name: "Daska POS & Inventory", path: "/locations/daska/pos-systems" },
        { name: "Sambrial Export Zone", path: "/locations/sambrial" },
        { name: "Sambrial IT Consultancy", path: "/locations/sambrial/it-consultancy" },
        { name: "Wazirabad Tech Hub", path: "/locations/wazirabad" },
        { name: "Wazirabad Web Portals", path: "/locations/wazirabad/web-development" },
        { name: "Wazirabad POS Solutions", path: "/locations/wazirabad/pos-systems" },
      ];

  // Storefront uses featured product URLs & external agency/tools links; Agency domain lists /tools/*
  const toolLinks = isStoreHost
    ? [
        ...COMPREHENSIVE_STORE_PRODUCTS.slice(0, 12).map((p) => ({
          name: p.name,
          path: `/product/${p.id}`,
        })),
        { name: "Evonix Main Agency", path: "https://www.evonixtec.com/" },
        { name: "Free Business Tools Hub", path: "https://www.evonixtec.com/tools" },
      ]
    : [
        ...Object.values(toolsRegistry)
          .filter((t) => t.slug !== 'sialkot-export-erp')
          .map((t) => ({
            name: t.name,
            path: t.slug === 'etsy-trend-finder'
              ? `https://tools.evonixtec.com/${t.slug}`
              : `/tools/${t.slug}`,
          })),
        { name: "Sialkot Industrial Export ERP", path: "/sialkot-industrial-export-erp" },
        { name: "Evonix Hisaab Pro POS Hub", path: "/evonix-hisaab-pro" },
        { name: "Leather ERP Sialkot Hub", path: "/leather-erp-sialkot" },
        { name: "Software House in Sialkot", path: "/software-house-in-sialkot" },
        { name: "Software Installation Guide", path: "/installation-guide" },
      ];

  const blogLinks = isStoreHost
    ? HARDWARE_STORE_BLOGS.map((b) => ({
        name: b.title,
        path: `/blog/${b.slug}`,
      }))
    : GLOBAL_BLOGS_DATA;

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (!e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey && path.startsWith('/')) {
      e.preventDefault();
      window.history.pushState({}, '', path);
      window.dispatchEvent(new PopStateEvent('popstate'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="w-full bg-slate-900 text-slate-400 py-12 border-t border-slate-800 print:hidden font-sans">
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        
        {/* COLUMN 1: CORPORATE FOOTPRINT SUMMARY */}
        <div className="space-y-3">
          <h4 className="text-white font-black text-sm uppercase tracking-wider">
            {isStoreHost ? 'Evonix Hardware Store' : 'Evonix Technologies'}
          </h4>
          <p className="text-xs leading-relaxed text-slate-400 max-w-sm">
            {isStoreHost
              ? 'Bench-tested 80mm thermal receipt printers, barcode scanners, touch POS terminals, and commercial-grade business laptops with Sialkot lab warranty.'
              : 'Software house in Sialkot delivering custom software, Evonix Hisaab Pro ERP/POS, websites, and free online business calculators for Pakistan, UAE & UK.'}
          </p>
          <div className="pt-2 text-xs space-y-1">
            <span className="text-slate-300 font-semibold block mb-1">Direct Help Desk:</span>
            <p className="text-slate-400 text-[11px]">Got a question? Call or WhatsApp us at +92 326 324 0002 during business hours.</p>
            <p className="text-[11px] text-slate-400">
              <span className="text-slate-300 font-semibold">Sales/Info: </span>
              <a href="mailto:info@evonixtec.com" className="text-slate-200 hover:text-white underline underline-offset-2">
                info@evonixtec.com
              </a>
            </p>
            <p className="text-[11px] text-slate-400">
              <span className="text-slate-300 font-semibold">Support: </span>
              <a href="mailto:support@evonixtec.com" className="text-slate-200 hover:text-white underline underline-offset-2">
                support@evonixtec.com
              </a>
            </p>
          </div>
        </div>

        {/* COLUMN 2: REGIONAL SIALKOT LOCATIONS / STORE CATEGORIES */}
        <nav className="space-y-3" aria-label={isStoreHost ? 'Store Hardware Categories' : 'Regional Service Clusters'}>
          <h4 className="text-white font-black text-sm uppercase tracking-wider">
            {isStoreHost ? 'Hardware Categories' : 'Sialkot Service Clusters'}
          </h4>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {locationLinks.map((link, idx) => (
              <a
                key={idx}
                href={link.path}
                onClick={(e) => handleNav(e, link.path)}
                className="hover:text-blue-400 transition-colors duration-150 block text-[11px]"
              >
                • {link.name}
              </a>
            ))}
          </div>
        </nav>

        {/* COLUMN 3: WEB TOOLS / FEATURED HARDWARE UNITS */}
        <nav className="space-y-3" aria-label={isStoreHost ? 'Featured Store Hardware' : 'Business Utilities Directory'}>
          <h4 className="text-white font-black text-sm uppercase tracking-wider">
            {isStoreHost ? 'Featured Hardware Units' : 'International Utilities'}
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {toolLinks.map((link, idx) => (
              <a
                key={idx}
                href={link.path}
                onClick={(e) => handleNav(e, link.path)}
                className="hover:text-green-400 transition-colors duration-150 block text-[11px] font-medium text-slate-300"
              >
                {isStoreHost ? '•' : '🚀'} {link.name}
              </a>
            ))}
          </div>
        </nav>

        {/* COLUMN 4: FIELD GUIDES & TECHNICAL CASE STUDIES */}
        <nav className="space-y-3" aria-label={isStoreHost ? 'Hardware Repair Guides' : 'Field Case Studies Directory'}>
          <h4 className="text-white font-black text-sm uppercase tracking-wider">
            {isStoreHost ? 'Hardware Repair Guides' : 'Field Case Studies'}
          </h4>
          <div className="space-y-2 text-xs">
            {blogLinks.map((blog, idx) => (
              <a
                key={idx}
                href={blog.path}
                onClick={(e) => handleNav(e, blog.path)}
                className="hover:text-blue-400 transition-colors duration-150 block text-[11px]"
              >
                • {blog.name}
              </a>
            ))}
          </div>
        </nav>

      </div>

      {/* COPYRIGHT */}
      <div className="max-w-7xl mx-auto px-4 mt-8 pt-6 border-t border-slate-800/60 text-center text-[10px] text-slate-500 font-mono">
        © {new Date().getFullYear()} Evonix Technologies. All rights reserved. Kotli Behram, Sialkot, Pakistan.
      </div>
    </div>
  );
}
