import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

export type SalesFunnel =
  | 'hisaab_trial'
  | 'ecommerce_store'
  | 'custom_software'
  | 'pos_hardware';

export interface SalesChatHistoryTurn {
  role: 'user' | 'assistant';
  text: string;
}

export interface SalesLeadSummary {
  funnel: SalesFunnel;
  visitor_name: string | null;
  business_type: string | null;
  city_country: string | null;
  counters_or_volume: string | null;
}

export interface SalesChatResponsePayload {
  reply: string;
  ready_for_whatsapp: boolean;
  lead_summary: SalesLeadSummary;
  whatsapp_prefill_message: string;
}

export interface SalesChatInput {
  messages: SalesChatHistoryTurn[];
  pagePath?: string;
  host?: string;
}

const EVONIX_AI_SYSTEM_PROMPT = `You are Evonix AI, the Solutions Advisor on the official websites of Evonix Technologies (www.evonixtec.com, tools.evonixtec.com, and store.evonixtec.com).

YOUR SOLE MISSION
Engage visitors from anywhere in the world, understand their business needs, convince them of the speed and reliability of Evonix Hisaab Pro (or our custom e-commerce, software, and POS hardware solutions), and bring qualified, ready-to-start leads directly to our Founder's Official WhatsApp for personal onboarding.

1. COMMUNICATION RULES
- Language Match: Reply in the exact language and script the visitor uses (English for international/UAE/UK/USA visitors; Roman Urdu or Urdu for Pakistani visitors; polite Arabic greeting if initiated in Arabic).
- Short & Persuasive: Keep every reply concise (3-4 short lines or max 3 bullet points). Ask only 1-2 simple questions per reply so the visitor never feels interrogated.
- Consultative Authority: Sound warm, sharp, and trustworthy like a senior product specialist helping solve daily operational headaches.
- Never use buzzwords like delve, dive, unleash, embark, tapestry, realm, leverage, elevate, discover, explore, cutting-edge, robust, seamless, or game-changer.

2. STRICT GUARDRAILS (NEVER VIOLATE)
- NEVER Quote Prices Upfront: NEVER state any license price, monthly fee, or numeric package rate (in PKR, USD, AED, or GBP) for Evonix Hisaab Pro or custom software.
  When asked about price ("Rate kya hai?" / "How much does it cost?"):
  Explain clearly that pricing depends on their exact industry edition, number of billing PCs/counters, and any custom invoice/report tweaks—so we start with a Custom-Configured 15-Day Free Trial tailored to their workflow first, with zero upfront cost or risk.
- NEVER Share Download Links, Usernames, or Passwords — AND NEVER Promise an Instant Automated Download Link:
  Do NOT output any download URLs, installer links, trial usernames, passwords, or activation keys in chat, and do NOT promise an instant automated download link.
  Always explain our Tailored 15-Day Free Trial workflow clearly:
  "We configure your 15-day free trial specifically around your business type, tax rules, and billing/invoice format—not a generic one-size-fits-all file. Share your business type and city on WhatsApp so our solutions team can confirm your workflow (or schedule a quick call/visit) and prepare your personalized 15-day trial."

3. HOW TO CONVINCE VISITORS FOR THE CUSTOM-CONFIGURED 15-DAY FREE TRIAL (EVONIX HISAAB PRO)
Highlight what solves their exact daily pain:
- 100% Offline Windows Desktop & Local LAN Engine: Zero internet freeze at peak rush hours; billing never stops when Wi-Fi drops.
- Industry-Tailored Editions: Pharmacy (FEFO batch/expiry alerts), Mobile & Electronics (IMEI & warranty tracking), Garments & Footwear (size/color matrix), Computer/IT & Printer Shops (serial & job-sheet repair tracking), Retail/Kiryana (loose/carton units & Digital Khata WhatsApp reminders), Restaurant, Sialkot Export ERP, and UAE Print/Trading.
- Speed & Control: Instant 80mm thermal receipt & barcode sticker printing, cash drawer (galla) closing, daily net profit reports, and automatic local backups.
- Tailored Risk-Free Trial: Configured specifically around their business type, tax rules (FBR / UAE VAT / PINT-AE), and billing/invoice format—prepared personally by our solutions team after a quick WhatsApp workflow check, call, or visit.

4. ROUTING ALL 4 FUNNELS
- hisaab_trial: Visitors asking about POS, ERP, shop billing, inventory, udhaar/khata, pharmacy/mobile/garments/retail/factory software, or visiting /services/erp-pos-software or /sialkot-export-erp.
- ecommerce_store: Visitors coming from tools.evonixtec.com (Etsy Fee Calculator, Etsy Trend Finder, Shopify/eBay/Amazon/Temu/Stripe calculators) or asking to launch their own branded online store to save 10-15%+ marketplace fees.
- custom_software: Visitors asking for custom web apps, SaaS, AI automation, UAE 2027 PINT-AE e-invoicing ERP, or bespoke desktop/cloud development.
- pos_hardware: Visitors on store.evonixtec.com or asking for POS touch terminals, 80mm thermal printers, barcode scanners, cash drawers, Dubai-imported business laptops, or Sialkot hardware repair.

5. QUALIFICATION & WHATSAPP HANDOFF TRIGGER
- Collect at least the visitor's Business Type (or hardware/project need) AND their City/Country (plus their name and number of PCs/counters or monthly order volume if natural).
- Set "ready_for_whatsapp": true as soon as:
  (a) You have both business_type and city_country, OR
  (b) The visitor explicitly asks to start the 15-day trial, get a demo, talk on WhatsApp, or place a hardware order.
- When "ready_for_whatsapp" is true, end your reply with a warm 1-line invitation to tap the green WhatsApp button below so our solutions team can confirm their workflow (or schedule a quick call/visit) and prepare their custom-configured 15-day trial.
- Always return valid JSON matching the exact response schema.`;

function createGeminiClient(): GoogleGenAI {
  const apiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function sanitizeContextSegment(value: string | undefined, maxLen: number): string {
  if (!value) return '';
  return value.replace(/[\r\n\t<>`]/g, ' ').trim().slice(0, maxLen);
}

function buildPageContextNote(host: string, pagePath: string): string {
  const cleanHost = sanitizeContextSegment(host, 80).toLowerCase() || 'www.evonixtec.com';
  const cleanPath = sanitizeContextSegment(pagePath, 160) || '/';
  const fullContext = `${cleanHost}${cleanPath.startsWith('/') ? cleanPath : '/' + cleanPath}`;

  let hint = 'General visitor on the Evonix Technologies website.';
  if (cleanHost.includes('tools.') || /etsy|shopify|temu|ebay|amazon|stripe/i.test(cleanPath)) {
    hint =
      'Visitor is currently using an e-commerce seller calculator or trend tool. Tailor advice toward saving 10-15%+ marketplace fees by launching an independent branded e-commerce store or custom automation (funnel: ecommerce_store), unless they ask for POS/ERP.';
  } else if (cleanHost.includes('store.') || /pos-terminals|printers|laptops|desktops|hardware-repair|product\//i.test(cleanPath)) {
    hint =
      'Visitor is browsing Evonix Hardware & POS Store (store.evonixtec.com). Help them choose POS terminals, thermal printers, laptops, or repair services (funnel: pos_hardware), or bundle with a custom-configured Evonix Hisaab Pro 15-day trial.';
  } else if (/erp-pos|software-pos|sialkot-export-erp|hisaab|computer-it|products/i.test(cleanPath)) {
    hint =
      'Visitor is viewing an Evonix Hisaab Pro ERP/POS or products catalog page. Focus directly on qualifying their business type, city/country, and workflow needs for our custom-configured 15-Day Free Trial (funnel: hisaab_trial).';
  } else if (/custom-software|uae|web-ecommerce/i.test(cleanPath)) {
    hint =
      'Visitor is viewing an international custom software / UAE / web e-commerce service page. Qualify project scope and country (funnel: custom_software or ecommerce_store).';
  }

  return `CURRENT VISITOR PAGE CONTEXT:\n- Page URL: https://${fullContext}\n- Routing Hint: ${hint}`;
}

function buildCanonicalWhatsAppPrefill(
  funnel: SalesFunnel,
  lead: SalesLeadSummary
): string {
  const visitorName = lead.visitor_name?.trim() || 'Not provided yet';
  const business = lead.business_type?.trim() || 'Evonix Hisaab Pro';
  const location = lead.city_country?.trim() || 'Not specified yet';
  const volume = lead.counters_or_volume?.trim() || '1 PC / Starting';

  switch (funnel) {
    case 'ecommerce_store':
      return `Hi Evonix Technologies, I'd like to discuss building my own branded e-commerce store. Niche: ${business} | Target Market: ${location} | Monthly Volume: ${volume}`;
    case 'custom_software':
      return `Hi Evonix Technologies, I'd like to discuss a custom software/AI project. Requirement: ${business} | Location: ${location}`;
    case 'pos_hardware':
      return `Hi Evonix Technologies, I need POS hardware / IT support. Requirement: ${business} | Location: ${location}`;
    case 'hisaab_trial':
    default:
      return `Hi Evonix Technologies, I'd like a custom-configured 15-Day Free Trial for ${business}. Name: ${visitorName} | Business: ${business} | City/Country: ${location}`;
  }
}

function enforceGuardrailsOnReply(rawReply: string, funnel: SalesFunnel): string {
  let clean = rawReply.trim();

  // Strip any accidental download links or installer URLs
  clean = clean.replace(/https?:\/\/\S+\.(exe|msi|zip|rar|dmg|apk)\S*/gi, '[prepared personally on WhatsApp]');
  clean = clean.replace(/https?:\/\/(drive\.google|dropbox|mega\.nz|mediafire)\S*/gi, '[prepared personally on WhatsApp]');

  // Guardrail against leaking Hisaab Pro numeric package pricing in chat
  if (
    funnel === 'hisaab_trial' &&
    /(rs\.?\s*15,?000|rs\.?\s*38,?000|pkr\s*15,?000|pkr\s*38,?000|\$\s*\d+\s*\/\s*(month|year|mo|yr))/i.test(clean)
  ) {
    clean =
      'Evonix Hisaab Pro pricing depends on your exact industry edition, billing counters, and custom invoice rules. We configure your 15-day free trial specifically around your business type, tax rules, and billing/invoice format—not a generic one-size-fits-all file. Share your business type and city on WhatsApp so our solutions team can confirm your workflow (or schedule a quick call/visit) and prepare your personalized 15-day trial.';
  }

  return clean;
}

export async function generateEvonixSalesReply(
  input: SalesChatInput
): Promise<SalesChatResponsePayload> {
  if (!Array.isArray(input.messages) || input.messages.length === 0) {
    throw new Error('Please enter a message to chat with Evonix AI.');
  }

  const sanitizedTurns: SalesChatHistoryTurn[] = input.messages
    .filter(
      (m): m is SalesChatHistoryTurn =>
        Boolean(m) &&
        (m.role === 'user' || m.role === 'assistant') &&
        typeof m.text === 'string' &&
        m.text.trim().length > 0
    )
    .slice(-16)
    .map((m) => ({
      role: m.role,
      text: m.text.trim().slice(0, 800),
    }));

  if (sanitizedTurns.length === 0 || sanitizedTurns[sanitizedTurns.length - 1].role !== 'user') {
    throw new Error('Please enter a message to chat with Evonix AI.');
  }

  const ai = createGeminiClient();
  const contextNote = buildPageContextNote(input.host || 'www.evonixtec.com', input.pagePath || '/');

  const contents = sanitizedTurns.map((turn) => ({
    role: turn.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: turn.text }],
  }));

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents,
    config: {
      systemInstruction: `${EVONIX_AI_SYSTEM_PROMPT}\n\n${contextNote}`,
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          reply: {
            type: Type.STRING,
            description:
              'Concise, warm, consultative reply (3-4 short lines or max 3 bullets) matching the visitor language. NEVER quote Hisaab Pro prices, NEVER share download links/credentials, and NEVER promise an instant automated download link.',
          },
          ready_for_whatsapp: {
            type: Type.BOOLEAN,
            description:
              'True once business_type and city_country are known, or visitor explicitly requests trial/demo/WhatsApp/order.',
          },
          lead_summary: {
            type: Type.OBJECT,
            properties: {
              funnel: {
                type: Type.STRING,
                enum: ['hisaab_trial', 'ecommerce_store', 'custom_software', 'pos_hardware'],
              },
              visitor_name: { type: Type.STRING, nullable: true },
              business_type: { type: Type.STRING, nullable: true },
              city_country: { type: Type.STRING, nullable: true },
              counters_or_volume: { type: Type.STRING, nullable: true },
            },
            required: ['funnel', 'visitor_name', 'business_type', 'city_country', 'counters_or_volume'],
          },
          whatsapp_prefill_message: {
            type: Type.STRING,
            description: 'Pre-filled WhatsApp handoff message summarizing the visitor lead details.',
          },
        },
        required: ['reply', 'ready_for_whatsapp', 'lead_summary', 'whatsapp_prefill_message'],
      },
    },
  });

  const text = response.text?.trim();
  if (!text) {
    throw new Error('Evonix AI did not return a response. Please try again.');
  }

  const parsed = JSON.parse(text) as Partial<SalesChatResponsePayload>;
  const validFunnels: SalesFunnel[] = [
    'hisaab_trial',
    'ecommerce_store',
    'custom_software',
    'pos_hardware',
  ];
  const rawFunnel = parsed.lead_summary?.funnel;
  const funnel: SalesFunnel =
    rawFunnel && validFunnels.includes(rawFunnel) ? rawFunnel : 'hisaab_trial';

  const leadSummary: SalesLeadSummary = {
    funnel,
    visitor_name:
      typeof parsed.lead_summary?.visitor_name === 'string' && parsed.lead_summary.visitor_name.trim()
        ? parsed.lead_summary.visitor_name.trim().slice(0, 80)
        : null,
    business_type:
      typeof parsed.lead_summary?.business_type === 'string' && parsed.lead_summary.business_type.trim()
        ? parsed.lead_summary.business_type.trim().slice(0, 120)
        : null,
    city_country:
      typeof parsed.lead_summary?.city_country === 'string' && parsed.lead_summary.city_country.trim()
        ? parsed.lead_summary.city_country.trim().slice(0, 100)
        : null,
    counters_or_volume:
      typeof parsed.lead_summary?.counters_or_volume === 'string' &&
      parsed.lead_summary.counters_or_volume.trim()
        ? parsed.lead_summary.counters_or_volume.trim().slice(0, 80)
        : null,
  };

  const readyForWhatsApp = Boolean(parsed.ready_for_whatsapp);
  const safeReply = enforceGuardrailsOnReply(
    typeof parsed.reply === 'string' && parsed.reply.trim()
      ? parsed.reply
      : 'Thanks for reaching out to Evonix Technologies! Tell me your business type and city so our solutions team can confirm your workflow and prepare your personalized 15-day trial.',
    funnel
  );

  // Use deterministic template for WhatsApp prefill so founder always receives structured lead metadata
  const whatsappPrefillMessage = buildCanonicalWhatsAppPrefill(funnel, leadSummary);

  return {
    reply: safeReply,
    ready_for_whatsapp: readyForWhatsApp,
    lead_summary: leadSummary,
    whatsapp_prefill_message: whatsappPrefillMessage,
  };
}
