export interface CoreFaqItem {
  question: string;
  answer: string;
}

export type CoreFaqPageKey =
  | 'tools'
  | 'services'
  | 'products'
  | 'portfolio'
  | 'about'
  | 'contact';

export const CORE_REACT_PAGE_FAQS: Record<CoreFaqPageKey, CoreFaqItem[]> = {
  tools: [
    {
      question: 'Are all Evonix business calculators and seller tools free to use?',
      answer:
        'Yes. Every calculator, invoice generator, VAT checker, barcode studio, and compliance tool listed on evonixtec.com/tools is 100% free with no account signup or payment required.',
    },
    {
      question: 'Do my business numbers or invoices get uploaded to a server?',
      answer:
        'No. Our calculators, fee estimators, and invoice tools run client-side inside your browser so your sale prices, costs, margins, and invoice details stay on your device.',
    },
    {
      question: 'Which marketplaces and tax systems are covered?',
      answer:
        'We cover eBay US and UK, Etsy, Amazon FBA and FBM, TikTok Shop, Shopify, Stripe, Depop, Poshmark, Mercari, Temu, UK HMRC VAT, EU IOSS VAT, UAE e-invoicing readiness, and FBR Tier-1 POS checks.',
    },
    {
      question: 'How often are marketplace fee and VAT rates reviewed?',
      answer:
        'Official fee and tax schedules are monitored weekly against published government and marketplace help centers, and any detected rate changes are reviewed before updating live formulas.',
    },
  ],
  services: [
    {
      question: 'What software and IT services does Evonix Technologies provide?',
      answer:
        'We deliver custom software development, offline-first ERP and POS systems, web and e-commerce platforms, mobile apps, UI/UX branding, technical SEO, AI automation, and hardware support.',
    },
    {
      question: 'Which countries and regions do you serve?',
      answer:
        'Our engineering desk is based in Sialkot, Pakistan (Registered with Sialkot Chamber of Commerce) and serves clients across Pakistan, the UAE, Saudi Arabia, the UK, Europe, and the USA.',
    },
    {
      question: 'Do clients receive source code ownership for custom projects?',
      answer:
        'Yes. For bespoke software and web development engagements, we provide documented Git handover and clear IP ownership terms outlined in your project agreement.',
    },
    {
      question: 'How can I request a quote or book a project consultation?',
      answer:
        'Visit our contact page, email info@evonixtec.com or support@evonixtec.com, or call/WhatsApp +92 326 324 0002 to share your requirements and receive an itemized estimate.',
    },
  ],
  products: [
    {
      question: 'How many ready-to-deploy software products does Evonix offer?',
      answer:
        'We offer 45 pre-built configurations across 7 industry editions including retail POS, pharmacy, wholesale distribution, leather and export ERP, healthcare, education, and services.',
    },
    {
      question: 'Is there a free trial available before purchasing?',
      answer:
        'Yes. Qualifying products include a 15-day free trial so you can test invoicing, inventory, customer ledgers, and thermal receipt printing on your own workflow before buying.',
    },
    {
      question: 'Does Evonix Hisaab Pro work without an active internet connection?',
      answer:
        'Yes. Evonix Hisaab Pro is built offline-first for Windows LAN setups so billing, stock deductions, and shift reports continue uninterrupted even when internet drops.',
    },
    {
      question: 'Can a ready-made system be customized for my business?',
      answer:
        'Yes. Our engineering team can customize receipt templates, tax rules, barcode formats, approval workflows, and reporting modules to match your exact operations.',
    },
  ],
  portfolio: [
    {
      question: 'What types of projects are featured in the Evonix portfolio?',
      answer:
        'Our portfolio highlights custom export ERPs, offline retail POS systems, pharmacy billing deployments, B2B manufacturer websites, e-commerce stores, and UI/UX identity systems.',
    },
    {
      question: 'Can I request a live demo of a similar software or website project?',
      answer:
        'Yes. Contact us via info@evonixtec.com or WhatsApp +92 326 324 0002 and we will schedule a live walkthrough tailored to your industry.',
    },
    {
      question: 'Do you build both local Pakistani and international projects?',
      answer:
        'Yes. We deliver projects for factories and retailers across Sialkot, Daska, Sambrial, Wazirabad, and nationwide Pakistan as well as B2B clients in the UAE, UK, and USA.',
    },
    {
      question: 'How long does a typical software or website project take?',
      answer:
        'Timelines depend on scope: ready-made POS deployments can go live quickly, while bespoke web portals and factory ERPs are delivered in clear milestone phases agreed before kickoff.',
    },
  ],
  about: [
    {
      question: 'Who is Evonix Technologies?',
      answer:
        'M/s. Evonix Technologies (Registered with Sialkot Chamber of Commerce) is a software engineering, ERP/POS, web development, and IT solutions company headquartered at Kotli Behram, Khadim Ali Road, Street No. 3, Sialkot, Pakistan.',
    },
    {
      question: 'What markets does Evonix Technologies serve?',
      answer:
        'We support retailers, wholesalers, and export factories across Pakistan alongside international clients in the UAE, Saudi Arabia, UK, Europe, and the USA.',
    },
    {
      question: 'What makes Evonix different from generic software vendors?',
      answer:
        'We focus on practical offline-first reliability, direct engineering support, clean documentation, and transparent project terms without hidden lock-in traps.',
    },
    {
      question: 'How can I verify or contact Evonix Technologies directly?',
      answer:
        'You can reach our desk via info@evonixtec.com, support@evonixtec.com, or phone/WhatsApp at +92 326 324 0002 during business hours.',
    },
  ],
  contact: [
    {
      question: 'How can I contact Evonix Technologies for sales or support?',
      answer:
        'For sales and project inquiries email info@evonixtec.com. For technical support email support@evonixtec.com, or call/WhatsApp +92 326 324 0002.',
    },
    {
      question: 'Where is the Evonix Technologies office located?',
      answer:
        'Our engineering desk is located at Kotli Behram, Khadim Ali Road, Street No. 3, Sialkot, Pakistan (Registered with Sialkot Chamber of Commerce).',
    },
    {
      question: 'Do you provide remote consultations for UAE, UK, and US clients?',
      answer:
        'Yes. We handle discovery calls, live software demos, and ongoing project support remotely for international clients via video call, email, and WhatsApp.',
    },
    {
      question: 'What details should I include when requesting a quote?',
      answer:
        'Share your business type, number of branches or users, required modules (POS, ERP, website, or mobile app), and preferred launch timeline so we can prepare an accurate estimate.',
    },
  ],
};
