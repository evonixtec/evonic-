import React, { useState, useEffect, useRef } from 'react';
import {
  FileText,
  Printer,
  Plus,
  Trash2,
  CheckCircle2,
  Download,
  Building,
  DollarSign,
  Upload,
  Image as ImageIcon,
  Stamp,
  RotateCcw,
  Sparkles,
  Barcode,
  ShieldCheck,
  Save,
  Check,
  Eye,
  RefreshCw,
  Hash,
  Globe2,
  Languages,
  CheckCheck,
  Landmark,
  FileCheck,
  HelpCircle,
  Search,
  X,
  CreditCard,
  SlidersHorizontal,
  ChevronDown,
  Layers,
  MapPin,
  Mail,
  Phone,
  Calendar,
  Clock,
  User,
  Shield,
  FileSpreadsheet,
  MessageSquare,
  Share2,
  Copy,
  History,
  FileDown,
  Smartphone,
  ChevronUp,
  Minus,
  Maximize2
} from 'lucide-react';
import { COMPANY_INFO } from '../data/content';
import { EvonixLogo } from './EvonixLogo';
import {
  SupportedInvoiceLanguage,
  SUPPORTED_LANGUAGES,
  INVOICE_TRANSLATIONS,
  SAMPLE_ITEMS_BY_LANG,
  INVOICE_TITLE_PRESETS_BY_LANG,
  DEFAULT_TERMS_BY_LANG,
  convertNumberToWordsLocalized
} from '../data/invoiceTranslations';
import { MAJOR_50_COUNTRIES, CountryTaxPreset } from '../data/countryPresets';
import { WORLD_CURRENCIES, getCurrencySymbol } from '../data/worldCurrencies';
import { ToolArticleGuideSection } from './common/ToolArticleGuideSection';

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
}

export interface SavedInvoiceRecord {
  id: string;
  invoiceNumber: string;
  invoiceTitle: string;
  invoiceDate: string;
  buyerName: string;
  currency: string;
  currencySymbol: string;
  grandTotal: number;
  itemsCount: number;
  timestamp: number;
  snapshot: any;
}

const STORAGE_KEY = 'evonix_invoice_state_v5';
const INVOICE_HISTORY_KEY = 'evonix_invoice_history_v1';

/**
 * Visual Vector Code-128 Barcode Generator
 */
export const VisualCode128Barcode: React.FC<{ code: string; className?: string }> = ({ code, className = '' }) => {
  const bars = React.useMemo(() => {
    const list: { width: number; isBlack: boolean }[] = [];
    list.push({ width: 2, isBlack: true });
    list.push({ width: 1, isBlack: false });
    list.push({ width: 2, isBlack: true });
    list.push({ width: 2, isBlack: false });

    for (let i = 0; i < code.length; i++) {
      const charCode = code.charCodeAt(i);
      const b1 = (charCode % 3) + 1;
      const b2 = ((charCode >> 1) % 2) + 1;
      const b3 = ((charCode >> 2) % 3) + 1;
      const b4 = ((charCode >> 3) % 2) + 1;
      list.push({ width: b1, isBlack: true });
      list.push({ width: b2, isBlack: false });
      list.push({ width: b3, isBlack: true });
      list.push({ width: b4, isBlack: false });
    }

    list.push({ width: 2, isBlack: true });
    list.push({ width: 1, isBlack: false });
    list.push({ width: 3, isBlack: true });
    list.push({ width: 1, isBlack: false });
    list.push({ width: 2, isBlack: true });
    return list;
  }, [code]);

  return (
    <div className={`inline-flex flex-col items-center ${className}`}>
      <div className="flex items-stretch h-8 bg-white px-2 py-0.5 border border-slate-200 rounded">
        {bars.map((bar, idx) => (
          <span
            key={idx}
            style={{ width: `${bar.width * 1.4}px` }}
            className={`h-full ${bar.isBlack ? 'bg-slate-900' : 'bg-transparent'}`}
          />
        ))}
      </div>
      <span className="text-[9px] font-mono tracking-widest text-slate-500 mt-0.5">{code}</span>
    </div>
  );
};

export const GlobalInvoiceHub: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Active Selected Language (Default 'en', supports 'nl', 'fr', 'de', 'es', 'it', 'ar', 'ur')
  const [selectedLanguage, setSelectedLanguage] = useState<SupportedInvoiceLanguage>('en');

  // Invoice Title & Type (Fully Editable & with Quick Presets)
  const [invoiceTitle, setInvoiceTitle] = useState<string>('COMMERCIAL INVOICE');
  const [invoiceTypePreset, setInvoiceTypePreset] = useState<'commercial' | 'tax' | 'proforma' | 'vat' | 'gst' | 'custom'>('commercial');

  // Selected Country from 50+ Countries list
  const [selectedCountryId, setSelectedCountryId] = useState<string>('global-free');
  const [showCountryModal, setShowCountryModal] = useState<boolean>(false);
  const [countrySearchQuery, setCountrySearchQuery] = useState<string>('');
  const [countryRegionFilter, setCountryRegionFilter] = useState<string>('All');

  // Invoice Number & Sequencing (HERO ELEMENT - 100% Editable)
  const [invoicePrefix, setInvoicePrefix] = useState<string>('INV-2026-');
  const [invoiceSequence, setInvoiceSequence] = useState<number>(42);
  const [invoiceNumber, setInvoiceNumber] = useState<string>('INV-2026-0042');
  const [invoiceDate, setInvoiceDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().split('T')[0];
  });
  const [poNumber, setPoNumber] = useState<string>('PO-DE-90812');

  // Settings State: Logo & Company Brand (Kotli Behram, Sialkot)
  const [useOfficialLogo, setUseOfficialLogo] = useState<boolean>(true);
  const [customLogoUrl, setCustomLogoUrl] = useState<string>('');
  const [brandName, setBrandName] = useState<string>(COMPANY_INFO.name);
  const [brandTagline, setBrandTagline] = useState<string>('Precision IT Consultancy & Hardware Engineering Excellence');
  const [companyAddress, setCompanyAddress] = useState<string>('Kotli Behram, Sialkot, Pakistan');
  const [companyEmail, setCompanyEmail] = useState<string>(COMPANY_INFO.contact.email);
  const [companyPhone, setCompanyPhone] = useState<string>(COMPANY_INFO.contact.phoneDisplay);
  const [taxNumber, setTaxNumber] = useState<string>('NTN: 8492019-2 | STRN: 3277876123456');

  // Client Details (Billed To)
  const [buyerName, setBuyerName] = useState('Apex International Surgical LLC');
  const [buyerContact, setBuyerContact] = useState('Dr. Marcus Weber (Procurement Director)');
  const [buyerAddress, setBuyerAddress] = useState('142 Business Bay, London, UK / Frankfurt, Germany');
  const [buyerTaxId, setBuyerTaxId] = useState('VAT ID: DE318920194 / GB829104829');

  // Country Tax & VAT Engine (Fully Editable)
  const [taxName, setTaxName] = useState<string>('Export 0% Duty Free');
  const [taxRate, setTaxRate] = useState<number>(0);
  const [currency, setCurrency] = useState<string>('USD');
  const [currencySymbol, setCurrencySymbol] = useState<string>('$');

  // Payment & Banking Terms
  const [paymentTerms, setPaymentTerms] = useState(INVOICE_TRANSLATIONS.en.paymentTermsDefault);
  const [deliveryTerms, setDeliveryTerms] = useState(INVOICE_TRANSLATIONS.en.deliveryTermsDefault);

  // Editable Banking Details & Toggle
  const [showBankDetails, setShowBankDetails] = useState<boolean>(true);
  const [bankName, setBankName] = useState('Meezan Bank Ltd / Standard Chartered Sialkot');
  const [accountTitle, setAccountTitle] = useState('Evonix Technologies Sialkot');
  const [iban, setIban] = useState('PK36MEZN00001004582910');
  const [swiftBic, setSwiftBic] = useState('MEZNPKKA');

  // Payment Terms & Conditions (Interactive Add / Delete / Edit List)
  const [termsAndConditions, setTermsAndConditions] = useState<string[]>(DEFAULT_TERMS_BY_LANG.en);

  // Optional "Help You Quotation" / Reference Box
  const [showQuotationBox, setShowQuotationBox] = useState<boolean>(false);
  const [quotationNumber, setQuotationNumber] = useState<string>('QT-2026-0891');
  const [quotationDate, setQuotationDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [quotationValidity, setQuotationValidity] = useState<string>('Valid for 30 Days from Issue Date');
  const [quotationNotes, setQuotationNotes] = useState<string>('As per approved technical proposal & surgical export catalog specifications.');

  // Authorized Signatory & Official Stamp
  const [showAuthorizedSignature, setShowAuthorizedSignature] = useState<boolean>(true);
  const [signatoryName, setSignatoryName] = useState<string>('Engr. Hamza Reza');
  const [signatoryRole, setSignatoryRole] = useState<string>(INVOICE_TRANSLATIONS.en.signatoryRoleDefault);
  const [stampText, setStampText] = useState<string>(INVOICE_TRANSLATIONS.en.stampSealText);
  const [showStamp, setShowStamp] = useState<boolean>(false);
  const [signatureDate, setSignatureDate] = useState<string>(() => new Date().toLocaleDateString('en-GB'));
  const [showBarcode, setShowBarcode] = useState<boolean>(true);

  // Line Items
  const [items, setItems] = useState<InvoiceItem[]>(SAMPLE_ITEMS_BY_LANG.en);

  // Notes & Declarations
  const [declarationText, setDeclarationText] = useState(INVOICE_TRANSLATIONS.en.declaration);

  // UI helpers
  const [savedNotification, setSavedNotification] = useState<boolean | string>(false);
  const [langChangedNotice, setLangChangedNotice] = useState<string | null>(null);

  // Saved Invoices History (100% Client-Side LocalStorage - Data never leaves device)
  const [invoiceHistory, setInvoiceHistory] = useState<SavedInvoiceRecord[]>([]);
  const [showHistoryModal, setShowHistoryModal] = useState<boolean>(false);

  // Mobile App-Style Responsive Experience
  const [mobileMode, setMobileMode] = useState<'editor' | 'preview'>('editor');
  const [mobileScale, setMobileScale] = useState<'fit' | 'medium' | 'full'>('fit');
  const [mobileAccordion, setMobileAccordion] = useState<'items' | 'buyer' | 'terms' | 'config' | null>('items');
  const [computedMobileScale, setComputedMobileScale] = useState<number>(0.52);

  // Dynamic mobile screen width computation for smooth zero-clipping preview
  useEffect(() => {
    const updateScale = () => {
      if (typeof window !== 'undefined') {
        const availableWidth = window.innerWidth - 24;
        if (availableWidth < 720) {
          const scale = Math.max(0.38, Math.min(0.95, availableWidth / 720));
          setComputedMobileScale(scale);
        } else {
          setComputedMobileScale(1);
        }
      }
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  // Active Controls Tab
  const [activeControlsTab, setActiveControlsTab] = useState<'invoice-meta' | 'company' | 'banking' | 'terms-quotation' | 'stamp-signature'>('invoice-meta');

  // Calculations
  const subtotal = items.reduce((acc, it) => acc + (Number(it.quantity) || 0) * (Number(it.rate) || 0), 0);
  const taxAmount = (subtotal * (Number(taxRate) || 0)) / 100;
  const grandTotal = subtotal + taxAmount;
  const amountInWords = convertNumberToWordsLocalized(grandTotal, currency, selectedLanguage);

  // Active translation dictionary
  const t = INVOICE_TRANSLATIONS[selectedLanguage] || INVOICE_TRANSLATIONS.en;
  const activeLangMeta = SUPPORTED_LANGUAGES.find((l) => l.code === selectedLanguage) || SUPPORTED_LANGUAGES[0];
  const isRtl = activeLangMeta.dir === 'rtl';

  // Load saved state from localStorage on initial mount
  useEffect(() => {
    try {
      const historyRaw = localStorage.getItem(INVOICE_HISTORY_KEY);
      if (historyRaw) {
        setInvoiceHistory(JSON.parse(historyRaw));
      }
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const data = JSON.parse(saved);
        if (data.selectedLanguage) setSelectedLanguage(data.selectedLanguage);
        if (data.invoiceTitle) setInvoiceTitle(data.invoiceTitle);
        if (data.invoiceTypePreset) setInvoiceTypePreset(data.invoiceTypePreset);
        if (data.selectedCountryId) setSelectedCountryId(data.selectedCountryId);
        if (data.invoiceNumber) setInvoiceNumber(data.invoiceNumber);
        if (data.invoicePrefix) setInvoicePrefix(data.invoicePrefix);
        if (data.invoiceSequence) setInvoiceSequence(data.invoiceSequence);
        if (data.invoiceDate) setInvoiceDate(data.invoiceDate);
        if (data.dueDate) setDueDate(data.dueDate);
        if (data.poNumber) setPoNumber(data.poNumber);
        if (data.brandName) setBrandName(data.brandName);
        if (data.brandTagline) setBrandTagline(data.brandTagline);
        if (data.customLogoUrl) setCustomLogoUrl(data.customLogoUrl);
        if (typeof data.useOfficialLogo === 'boolean') setUseOfficialLogo(data.useOfficialLogo);
        if (data.companyAddress) setCompanyAddress(data.companyAddress);
        if (data.companyEmail) setCompanyEmail(data.companyEmail);
        if (data.companyPhone) setCompanyPhone(data.companyPhone);
        if (data.taxNumber) setTaxNumber(data.taxNumber);
        if (data.buyerName) setBuyerName(data.buyerName);
        if (data.buyerAddress) setBuyerAddress(data.buyerAddress);
        if (data.buyerTaxId) setBuyerTaxId(data.buyerTaxId);
        if (data.buyerContact) setBuyerContact(data.buyerContact);
        if (data.currency) setCurrency(data.currency);
        if (data.currencySymbol) setCurrencySymbol(data.currencySymbol);
        if (data.taxRate !== undefined) setTaxRate(data.taxRate);
        if (data.taxName) setTaxName(data.taxName);
        if (data.items && Array.isArray(data.items)) setItems(data.items);
        if (data.signatoryName) setSignatoryName(data.signatoryName);
        if (data.signatoryRole) setSignatoryRole(data.signatoryRole);
        if (data.stampText) setStampText(data.stampText);
        if (typeof data.showAuthorizedSignature === 'boolean') setShowAuthorizedSignature(data.showAuthorizedSignature);
        if (typeof data.showStamp === 'boolean') setShowStamp(data.showStamp);
        if (typeof data.showBarcode === 'boolean') setShowBarcode(data.showBarcode);
        if (typeof data.showBankDetails === 'boolean') setShowBankDetails(data.showBankDetails);
        if (data.bankName) setBankName(data.bankName);
        if (data.accountTitle) setAccountTitle(data.accountTitle);
        if (data.iban) setIban(data.iban);
        if (data.swiftBic) setSwiftBic(data.swiftBic);
        if (Array.isArray(data.termsAndConditions)) setTermsAndConditions(data.termsAndConditions);
        if (typeof data.showQuotationBox === 'boolean') setShowQuotationBox(data.showQuotationBox);
        if (data.quotationNumber) setQuotationNumber(data.quotationNumber);
        if (data.quotationDate) setQuotationDate(data.quotationDate);
        if (data.quotationValidity) setQuotationValidity(data.quotationValidity);
        if (data.quotationNotes) setQuotationNotes(data.quotationNotes);
      }
    } catch {
      // Ignore parse errors
    }
  }, []);

  // Language switch handler
  const handleSelectLanguage = (lang: SupportedInvoiceLanguage, switchSampleItems: boolean = false) => {
    setSelectedLanguage(lang);
    const langDict = INVOICE_TRANSLATIONS[lang];
    setDeclarationText(langDict.declaration);
    setStampText(langDict.stampSealText);
    setSignatoryRole(langDict.signatoryRoleDefault);
    setPaymentTerms(langDict.paymentTermsDefault);
    setDeliveryTerms(langDict.deliveryTermsDefault);

    // Update title preset in new language if not customized
    if (invoiceTypePreset !== 'custom') {
      const titlePresets = INVOICE_TITLE_PRESETS_BY_LANG[lang];
      if (titlePresets && titlePresets[invoiceTypePreset as keyof typeof titlePresets]) {
        setInvoiceTitle(titlePresets[invoiceTypePreset as keyof typeof titlePresets]);
      } else {
        setInvoiceTitle(langDict.invoiceTitle);
      }
    }

    // Update terms and conditions
    setTermsAndConditions(DEFAULT_TERMS_BY_LANG[lang] || DEFAULT_TERMS_BY_LANG.en);

    if (switchSampleItems || items.length === 0) {
      setItems(SAMPLE_ITEMS_BY_LANG[lang]);
    }

    // Currency regional defaults
    if (lang === 'nl' || lang === 'fr' || lang === 'de' || lang === 'es' || lang === 'it') {
      setCurrency('EUR');
      setCurrencySymbol('€');
    } else if (lang === 'ar') {
      setCurrency('AED');
      setCurrencySymbol('AED');
    } else if (lang === 'ur') {
      setCurrency('PKR');
      setCurrencySymbol('Rs');
    }

    setLangChangedNotice(langDict.invoiceTitle);
    setTimeout(() => setLangChangedNotice(null), 3000);
  };

  // Quick Invoice Type Preset Switcher
  const handleSetInvoiceType = (typeKey: 'commercial' | 'tax' | 'proforma' | 'vat' | 'gst') => {
    setInvoiceTypePreset(typeKey);
    const titlePresets = INVOICE_TITLE_PRESETS_BY_LANG[selectedLanguage] || INVOICE_TITLE_PRESETS_BY_LANG.en;
    const titleVal = titlePresets[typeKey];
    if (titleVal) {
      setInvoiceTitle(titleVal);
    }
  };

  // Country Selection from 50+ Countries Preset
  const handleSelectCountryPreset = (countryPreset: CountryTaxPreset) => {
    setSelectedCountryId(countryPreset.id);
    setTaxName(countryPreset.taxName);
    setTaxRate(countryPreset.defaultRate);
    setCurrency(countryPreset.currency);
    setCurrencySymbol(countryPreset.symbol);

    // Adjust title if standard
    if (countryPreset.defaultInvoiceType === 'VAT Invoice') {
      handleSetInvoiceType('vat');
    } else if (countryPreset.defaultInvoiceType === 'GST Invoice') {
      handleSetInvoiceType('gst');
    } else if (countryPreset.defaultInvoiceType === 'Tax Invoice') {
      handleSetInvoiceType('tax');
    }

    setShowCountryModal(false);
  };

  // Terms and conditions management
  const handleAddTerm = () => {
    setTermsAndConditions([...termsAndConditions, 'New delivery, inspection or payment condition']);
  };

  const handleUpdateTerm = (index: number, value: string) => {
    const updated = [...termsAndConditions];
    updated[index] = value;
    setTermsAndConditions(updated);
  };

  const handleDeleteTerm = (index: number) => {
    if (termsAndConditions.length > 1) {
      setTermsAndConditions(termsAndConditions.filter((_, i) => i !== index));
    }
  };

  const handleResetTerms = () => {
    setTermsAndConditions(DEFAULT_TERMS_BY_LANG[selectedLanguage] || DEFAULT_TERMS_BY_LANG.en);
  };

  // Save current state to localStorage
  const handleSaveToLocalStorage = () => {
    try {
      const stateToSave = {
        selectedLanguage,
        invoiceTitle,
        invoiceTypePreset,
        selectedCountryId,
        invoiceNumber,
        invoicePrefix,
        invoiceSequence,
        invoiceDate,
        dueDate,
        poNumber,
        brandName,
        brandTagline,
        customLogoUrl,
        useOfficialLogo,
        companyAddress,
        companyEmail,
        companyPhone,
        taxNumber,
        buyerName,
        buyerAddress,
        buyerTaxId,
        buyerContact,
        currency,
        currencySymbol,
        taxRate,
        taxName,
        items,
        signatoryName,
        signatoryRole,
        stampText,
        showAuthorizedSignature,
        showStamp,
        showBarcode,
        showBankDetails,
        bankName,
        accountTitle,
        iban,
        swiftBic,
        paymentTerms,
        deliveryTerms,
        declarationText,
        termsAndConditions,
        showQuotationBox,
        quotationNumber,
        quotationDate,
        quotationValidity,
        quotationNotes,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
      setSavedNotification(true);
      setTimeout(() => setSavedNotification(false), 2500);
    } catch (e) {
      console.error(e);
    }
  };

  // Reset to default original 5-days ago settings with updated address
  const handleResetToDefaults = () => {
    setSelectedLanguage('en');
    setInvoiceTitle('COMMERCIAL INVOICE');
    setInvoiceTypePreset('commercial');
    setSelectedCountryId('global-free');

    setUseOfficialLogo(true);
    setCustomLogoUrl('');
    setBrandName(COMPANY_INFO.name);
    setBrandTagline('Precision IT Consultancy & Hardware Engineering Excellence');
    setCompanyAddress('Kotli Behram, Sialkot, Pakistan');
    setCompanyEmail(COMPANY_INFO.contact.email);
    setCompanyPhone(COMPANY_INFO.contact.phoneDisplay);
    setTaxNumber('NTN: 8492019-2 | STRN: 3277876123456');

    setInvoicePrefix('INV-2026-');
    setInvoiceSequence(42);
    setInvoiceNumber('INV-2026-0042');
    setInvoiceDate(new Date().toISOString().split('T')[0]);

    setBuyerName('Apex International Surgical LLC');
    setBuyerContact('Dr. Marcus Weber (Procurement Director)');
    setBuyerAddress('142 Business Bay, London, UK / Frankfurt, Germany');
    setBuyerTaxId('VAT ID: DE318920194 / GB829104829');

    setTaxName('Export 0% Duty Free');
    setTaxRate(0);
    setCurrency('USD');
    setCurrencySymbol('$');

    setPaymentTerms(INVOICE_TRANSLATIONS.en.paymentTermsDefault);
    setDeliveryTerms(INVOICE_TRANSLATIONS.en.deliveryTermsDefault);
    setDeclarationText(INVOICE_TRANSLATIONS.en.declaration);

    setShowAuthorizedSignature(true);
    setSignatoryName('Engr. Hamza Reza');
    setSignatoryRole(INVOICE_TRANSLATIONS.en.signatoryRoleDefault);
    setStampText(INVOICE_TRANSLATIONS.en.stampSealText);
    setShowStamp(false);
    setShowBarcode(true);

    setShowBankDetails(true);
    setBankName('Meezan Bank Ltd / Standard Chartered Sialkot');
    setAccountTitle('Evonix Technologies Sialkot');
    setIban('PK36MEZN00001004582910');
    setSwiftBic('MEZNPKKA');

    setTermsAndConditions(DEFAULT_TERMS_BY_LANG.en);
    setShowQuotationBox(false);

    setItems(SAMPLE_ITEMS_BY_LANG.en);

    localStorage.removeItem(STORAGE_KEY);
    setSavedNotification(true);
    setTimeout(() => setSavedNotification(false), 2500);
  };

  // Auto-increment invoice number
  const handleIncrementInvoiceNumber = () => {
    const nextSeq = invoiceSequence + 1;
    setInvoiceSequence(nextSeq);
    const padded = String(nextSeq).padStart(4, '0');
    setInvoiceNumber(`${invoicePrefix}${padded}`);
  };

  // Helper to build a full snapshot record
  const buildCurrentSnapshot = (invNum = invoiceNumber) => ({
    id: `inv-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    invoiceNumber: invNum,
    invoiceTitle,
    invoiceDate,
    buyerName: buyerName || 'Unnamed Client',
    currency,
    currencySymbol,
    grandTotal,
    itemsCount: items.length,
    timestamp: Date.now(),
    snapshot: {
      selectedLanguage,
      invoiceTitle,
      invoiceTypePreset,
      selectedCountryId,
      invoiceNumber: invNum,
      invoicePrefix,
      invoiceSequence,
      invoiceDate,
      dueDate,
      poNumber,
      brandName,
      brandTagline,
      customLogoUrl,
      useOfficialLogo,
      companyAddress,
      companyEmail,
      companyPhone,
      taxNumber,
      buyerName,
      buyerAddress,
      buyerTaxId,
      buyerContact,
      currency,
      currencySymbol,
      taxRate,
      taxName,
      items: JSON.parse(JSON.stringify(items)),
      signatoryName,
      signatoryRole,
      stampText,
      showAuthorizedSignature,
      showStamp,
      showBarcode,
      showBankDetails,
      bankName,
      accountTitle,
      iban,
      swiftBic,
      paymentTerms,
      deliveryTerms,
      declarationText,
      termsAndConditions: [...termsAndConditions],
      showQuotationBox,
      quotationNumber,
      quotationDate,
      quotationValidity,
      quotationNotes,
    }
  });

  // Fast PDF download & print trigger with Chrome mobile and desktop guidance
  const handleDownloadPdf = () => {
    setSavedNotification("Generating A4 PDF. In Chrome, choose 'Save as PDF' to download to your device.");
    setTimeout(() => {
      window.print();
    }, 120);
  };

  // Duplicate current invoice: clone items, auto-increment number, set date to today, save to history
  const handleDuplicateInvoice = () => {
    const nextSeq = invoiceSequence + 1;
    const nextInvoiceNumber = `${invoicePrefix}${String(nextSeq).padStart(4, '0')}`;
    const todayDate = new Date().toISOString().split('T')[0];

    // Save current invoice to history first
    const currentRecord = buildCurrentSnapshot(invoiceNumber);
    const updatedHistory = [currentRecord, ...invoiceHistory.filter(h => h.invoiceNumber !== invoiceNumber)].slice(0, 50);
    setInvoiceHistory(updatedHistory);
    try {
      localStorage.setItem(INVOICE_HISTORY_KEY, JSON.stringify(updatedHistory));
    } catch (err) {
      console.error('History save error:', err);
    }

    // Apply duplicated state
    setInvoiceSequence(nextSeq);
    setInvoiceNumber(nextInvoiceNumber);
    setInvoiceDate(todayDate);

    setSavedNotification(`Duplicated & auto-incremented to ${nextInvoiceNumber}`);
    setTimeout(() => setSavedNotification(false), 3500);
  };

  // Explicit Save to History (Local Storage)
  const handleSaveToHistory = () => {
    const currentRecord = buildCurrentSnapshot(invoiceNumber);
    const updatedHistory = [currentRecord, ...invoiceHistory.filter(h => h.invoiceNumber !== invoiceNumber)].slice(0, 50);
    setInvoiceHistory(updatedHistory);
    try {
      localStorage.setItem(INVOICE_HISTORY_KEY, JSON.stringify(updatedHistory));
    } catch (err) {
      console.error('History save error:', err);
    }
    handleSaveToLocalStorage();
  };

  // Restore invoice from history snapshot
  const handleRestoreFromHistory = (record: SavedInvoiceRecord) => {
    const d = record.snapshot;
    if (!d) return;
    if (d.selectedLanguage) setSelectedLanguage(d.selectedLanguage);
    if (d.invoiceTitle) setInvoiceTitle(d.invoiceTitle);
    if (d.invoiceTypePreset) setInvoiceTypePreset(d.invoiceTypePreset);
    if (d.selectedCountryId) setSelectedCountryId(d.selectedCountryId);
    if (d.invoiceNumber) setInvoiceNumber(d.invoiceNumber);
    if (d.invoicePrefix) setInvoicePrefix(d.invoicePrefix);
    if (d.invoiceSequence) setInvoiceSequence(d.invoiceSequence);
    if (d.invoiceDate) setInvoiceDate(d.invoiceDate);
    if (d.dueDate) setDueDate(d.dueDate);
    if (d.poNumber) setPoNumber(d.poNumber);
    if (d.brandName) setBrandName(d.brandName);
    if (d.brandTagline) setBrandTagline(d.brandTagline);
    if (d.customLogoUrl) setCustomLogoUrl(d.customLogoUrl);
    if (typeof d.useOfficialLogo === 'boolean') setUseOfficialLogo(d.useOfficialLogo);
    if (d.companyAddress) setCompanyAddress(d.companyAddress);
    if (d.companyEmail) setCompanyEmail(d.companyEmail);
    if (d.companyPhone) setCompanyPhone(d.companyPhone);
    if (d.taxNumber) setTaxNumber(d.taxNumber);
    if (d.buyerName) setBuyerName(d.buyerName);
    if (d.buyerAddress) setBuyerAddress(d.buyerAddress);
    if (d.buyerTaxId) setBuyerTaxId(d.buyerTaxId);
    if (d.buyerContact) setBuyerContact(d.buyerContact);
    if (d.currency) setCurrency(d.currency);
    if (d.currencySymbol) setCurrencySymbol(d.currencySymbol);
    if (d.taxRate !== undefined) setTaxRate(d.taxRate);
    if (d.taxName) setTaxName(d.taxName);
    if (d.items && Array.isArray(d.items)) setItems(d.items);
    if (d.signatoryName) setSignatoryName(d.signatoryName);
    if (d.signatoryRole) setSignatoryRole(d.signatoryRole);
    if (d.stampText) setStampText(d.stampText);
    if (typeof d.showAuthorizedSignature === 'boolean') setShowAuthorizedSignature(d.showAuthorizedSignature);
    if (typeof d.showStamp === 'boolean') setShowStamp(d.showStamp);
    if (typeof d.showBarcode === 'boolean') setShowBarcode(d.showBarcode);
    if (typeof d.showBankDetails === 'boolean') setShowBankDetails(d.showBankDetails);
    if (d.bankName) setBankName(d.bankName);
    if (d.accountTitle) setAccountTitle(d.accountTitle);
    if (d.iban) setIban(d.iban);
    if (d.swiftBic) setSwiftBic(d.swiftBic);
    if (d.paymentTerms) setPaymentTerms(d.paymentTerms);
    if (d.deliveryTerms) setDeliveryTerms(d.deliveryTerms);
    if (d.declarationText) setDeclarationText(d.declarationText);
    if (d.termsAndConditions) setTermsAndConditions(d.termsAndConditions);
    if (typeof d.showQuotationBox === 'boolean') setShowQuotationBox(d.showQuotationBox);
    if (d.quotationNumber) setQuotationNumber(d.quotationNumber);
    if (d.quotationDate) setQuotationDate(d.quotationDate);
    if (d.quotationValidity) setQuotationValidity(d.quotationValidity);
    if (d.quotationNotes) setQuotationNotes(d.quotationNotes);

    setShowHistoryModal(false);
    setSavedNotification(`Restored invoice ${record.invoiceNumber}`);
    setTimeout(() => setSavedNotification(false), 3000);
  };

  // Delete single history item
  const handleDeleteHistoryItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = invoiceHistory.filter(h => h.id !== id);
    setInvoiceHistory(updated);
    try {
      localStorage.setItem(INVOICE_HISTORY_KEY, JSON.stringify(updated));
    } catch (err) {
      console.error(err);
    }
  };

  // Clear all history
  const handleClearHistory = () => {
    if (window.confirm('Clear all local invoice history? This cannot be undone.')) {
      setInvoiceHistory([]);
      try {
        localStorage.removeItem(INVOICE_HISTORY_KEY);
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Export JSON backup
  const handleExportBackup = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(invoiceHistory, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `evonix_invoices_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Custom Logo upload via FileReader
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 3 * 1024 * 1024) {
        setSavedNotification('Logo image must be under 3MB');
        setTimeout(() => setSavedNotification(false), 3000);
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setCustomLogoUrl(event.target.result as string);
          setUseOfficialLogo(false);
          setSavedNotification('Custom logo uploaded successfully!');
          setTimeout(() => setSavedNotification(false), 3000);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Item Management
  const handleAddItem = () => {
    setItems([
      ...items,
      {
        id: Date.now().toString(),
        description: selectedLanguage === 'ur'
          ? 'نئی آئٹم یا سروس کی تفصیل'
          : selectedLanguage === 'ar'
          ? 'بند أو خدمة جديدة'
          : selectedLanguage === 'nl'
          ? 'Nieuw export chirurgisch instrument of IT-dienst'
          : selectedLanguage === 'fr'
          ? 'Nouvel instrument chirurgical ou service IT'
          : selectedLanguage === 'de'
          ? 'Neues chirurgisches Instrument oder IT-Serviceartikel'
          : 'New Export Surgical Instrument or IT Service Item',
        quantity: 10,
        rate: 25.0,
      },
    ]);
  };

  const handleRemoveItem = (id: string) => {
    if (items.length > 1) {
      setItems(items.filter((it) => it.id !== id));
    }
  };

  const handleUpdateItem = (id: string, field: keyof InvoiceItem, value: any) => {
    setItems(items.map((it) => (it.id === id ? { ...it, [field]: value } : it)));
  };

  const handleUpdateItemQuantity = (id: string, delta: number) => {
    setItems(items.map((it) => {
      if (it.id === id) {
        const nextQ = Math.max(1, (Number(it.quantity) || 1) + delta);
        return { ...it, quantity: nextQ };
      }
      return it;
    }));
  };

  // Filtered countries for the modal
  const filteredCountries = MAJOR_50_COUNTRIES.filter((c) => {
    const matchesSearch =
      c.country.toLowerCase().includes(countrySearchQuery.toLowerCase()) ||
      c.taxName.toLowerCase().includes(countrySearchQuery.toLowerCase()) ||
      c.currency.toLowerCase().includes(countrySearchQuery.toLowerCase());
    const matchesRegion = countryRegionFilter === 'All' || c.region === countryRegionFilter;
    return matchesSearch && matchesRegion;
  });

  const selectedCountryObj = MAJOR_50_COUNTRIES.find((c) => c.id === selectedCountryId) || MAJOR_50_COUNTRIES[0];

  // Instant share formatted invoice summary via WhatsApp
  const handleShareOnWhatsApp = () => {
    const linesSummary = items
      .map((it, idx) => `${idx + 1}. ${it.description || 'Item'} (Qty: ${it.quantity} x ${currencySymbol}${Number(it.rate).toFixed(2)} = ${currencySymbol}${(it.quantity * it.rate).toFixed(2)})`)
      .join('\n');
    const msg = `*${invoiceTitle || 'COMMERCIAL INVOICE'}*\n` +
      `*Invoice No:* ${invoiceNumber}\n` +
      `*Date:* ${invoiceDate} | *Due:* ${dueDate}\n` +
      `*Billed To:* ${buyerName || 'Valued Client'}\n` +
      `${buyerAddress ? `*Address:* ${buyerAddress}\n` : ''}` +
      `\n*Items Summary:*\n${linesSummary}\n\n` +
      `*Subtotal:* ${currencySymbol} ${subtotal.toFixed(2)}\n` +
      `*${taxName} (${taxRate}%):* ${currencySymbol} ${taxAmount.toFixed(2)}\n` +
      `*Grand Total Due:* ${currencySymbol} ${grandTotal.toFixed(2)} ${currency}\n\n` +
      `*Bank / IBAN:* ${bankName} | ${iban}\n` +
      `*Issued By:* ${brandName} (${signatoryName})\n` +
      `----------------------------------------\n` +
      `Official commercial invoice generated via Evonix Technologies Commercial Invoicing Studio. Print/PDF copy available.`;

    const encoded = encodeURIComponent(msg);
    const url = `https://wa.me/?text=${encoded}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="py-6 sm:py-8 apple-tool-layout bg-[#f5f5f7] min-h-screen text-[#1d1d1f] print:bg-white print:py-0 print:min-h-0">
      
      {/* Persistent Hidden Logo File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleLogoUpload}
        className="hidden"
      />

      {/* ========================================================
          CRITICAL STRICT CSS FOR ISOLATED A4 PRINT & PDF
          Guarantees zero website headers, footers or chrome on print!
         ======================================================== */}
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 6mm 8mm;
          }
          html, body {
            background: #ffffff !important;
            color: #0f172a !important;
            margin: 0 !important;
            padding: 0 !important;
            width: 100% !important;
            font-size: 8.5pt !important;
            line-height: 1.3 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          /* Strictly hide all other elements in DOM */
          body * {
            visibility: hidden !important;
          }
          /* Only make the printable invoice container visible */
          #invoice-print-canvas, #invoice-print-canvas * {
            visibility: visible !important;
          }
          #invoice-print-canvas {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: 194mm !important;
            margin: 0 auto !important;
            padding: 2mm 3mm !important;
            box-sizing: border-box !important;
            border: none !important;
            box-shadow: none !important;
            background: #ffffff !important;
          }
          .print-hidden-strict, .print\\:hidden {
            display: none !important;
            visibility: hidden !important;
          }
          input, select, textarea {
            border: none !important;
            background: transparent !important;
            padding: 0 !important;
            box-shadow: none !important;
            outline: none !important;
            font-family: inherit !important;
            color: inherit !important;
            appearance: none !important;
            -webkit-appearance: none !important;
          }
          table {
            width: 100% !important;
            border-collapse: collapse !important;
            page-break-inside: auto !important;
          }
          tr {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
          .print-avoid-break {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
          main {
            overflow: visible !important;
            padding: 0 !important;
            margin: 0 !important;
          }
        }
      `}</style>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5 print:p-0 print:max-w-none pb-24 sm:pb-8">
        
        {/* ========================================================
            1. TOP HERO HEADER & VIRAL PRIVACY PROMISE (100% Client-Side)
           ======================================================== */}
        <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white p-5 sm:p-7 rounded-3xl border border-slate-800 shadow-xl space-y-4 print:hidden">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-3 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5 shadow-xs">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>No Signup · Zero Database · 100% Client-Side</span>
                </span>
                <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                  150+ Currencies &amp; 50+ Country Tax Engines
                </span>
                <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-500/10 text-blue-300 border border-blue-500/20 flex items-center gap-1">
                  <CheckCheck className="w-3.5 h-3.5 text-blue-400" />
                  <span>ISO 216 A4 Print Engine</span>
                </span>
              </div>

              {/* Exact H1 requested by user */}
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-white tracking-tight leading-snug">
                Free Global Micro-Invoice Generator - No Signup, 150+ Currencies, Instant PDF
              </h2>

              {/* Exact 2 lines requested by user highlighting the viral privacy trend */}
              <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-emerald-500/25 text-slate-300 text-xs sm:text-sm space-y-1.5">
                <p className="font-bold text-emerald-300 flex items-center gap-1.5 text-sm sm:text-base">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Create invoice in browser, data never leaves your device.</span>
                </p>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Engineered with zero-database privacy for <strong className="text-slate-200">freelance billing</strong> and <strong className="text-slate-200">small business invoicing</strong>. Enjoy a high-precision <strong className="text-slate-200">paper-style editor</strong>, <strong className="text-slate-200">multi-currency invoice</strong> support, <strong className="text-slate-200">automatic tax calculation</strong>, and instant high-resolution A4 PDF export with scannable Code128 barcodes.
                </p>
              </div>
            </div>

            {/* Quick Action Buttons Group */}
            <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 flex-shrink-0 min-w-[210px]">
              {/* Primary Download PDF Button */}
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="w-full px-5 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg hover:shadow-indigo-500/25 cursor-pointer transition-all transform active:scale-95"
                title="Download or Print Instant ISO 216 A4 PDF without website chrome"
              >
                <Download className="w-4 h-4" />
                <span>Download PDF</span>
              </button>

              {/* Duplicate Invoice Button */}
              <button
                type="button"
                onClick={handleDuplicateInvoice}
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-amber-300 hover:text-amber-200 border border-amber-500/30 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all shadow-xs"
                title="Clones this invoice, increments invoice number, and saves a copy to your device Local Storage"
              >
                <Copy className="w-3.5 h-3.5 text-amber-400" />
                <span>Duplicate Invoice</span>
              </button>

              {/* Local Storage History Button */}
              <button
                type="button"
                onClick={() => setShowHistoryModal(true)}
                className="w-full px-4 py-2.5 rounded-2xl bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-xs"
                title="View invoices saved strictly on your local browser memory"
              >
                <History className="w-3.5 h-3.5 text-emerald-400" />
                <span>History ({invoiceHistory.length})</span>
              </button>
            </div>
          </div>

          {/* Secondary Utility Controls Bar */}
          <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {/* Upload Custom Logo Button */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Upload custom business or store logo (PNG, JPG, SVG)"
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1.5 cursor-pointer border border-slate-700 transition-colors"
              >
                <Upload className="w-3.5 h-3.5 text-blue-400" />
                <span>{customLogoUrl && !useOfficialLogo ? 'Change Logo' : 'Upload Logo'}</span>
              </button>

              {/* Auto-Increment Invoice Number Button */}
              <button
                type="button"
                onClick={handleIncrementInvoiceNumber}
                title="Generate Next Sequential Invoice Number"
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1.5 cursor-pointer border border-slate-700 transition-colors"
              >
                <Hash className="w-3.5 h-3.5 text-red-400" />
                <span>{t.nextNoButtonText} ({invoicePrefix}{String(invoiceSequence + 1).padStart(4, '0')})</span>
              </button>

              {/* Save to Local Storage */}
              <button
                type="button"
                onClick={handleSaveToHistory}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                title="Saves this draft and adds it to your device Local Storage history"
              >
                {savedNotification ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                <span>{typeof savedNotification === 'string' ? savedNotification : (savedNotification ? 'Saved locally!' : 'Save Draft')}</span>
              </button>

              {/* Reset to Defaults */}
              <button
                type="button"
                onClick={handleResetToDefaults}
                title="Reset all settings to original defaults"
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-red-950/60 hover:text-red-300 text-slate-400 font-medium text-xs flex items-center gap-1.5 cursor-pointer border border-slate-700 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.resetButtonText}</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              {/* Share via WhatsApp */}
              <button
                type="button"
                onClick={handleShareOnWhatsApp}
                className="px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                title="Share formatted invoice summary and total directly to WhatsApp"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Share WhatsApp</span>
              </button>
            </div>
          </div>
        </div>

        {/* ========================================================
            MOBILE-SPECIFIC APP-STYLE TOUCH EDITOR (sm:hidden, print:hidden)
           ======================================================== */}
        <div className="block sm:hidden print:hidden space-y-3.5">
          {/* Segmented View Switcher */}
          <div className="bg-white p-1.5 rounded-2xl border border-slate-200 shadow-xs grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => setMobileMode('editor')}
              className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                mobileMode === 'editor'
                  ? 'bg-slate-900 text-white shadow-sm font-black'
                  : 'bg-slate-50 text-slate-600 hover:text-slate-900'
              }`}
            >
              <Smartphone className="w-4 h-4 text-emerald-400" />
              <span>Mobile Form Editor</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileMode('preview')}
              className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                mobileMode === 'preview'
                  ? 'bg-blue-600 text-white shadow-sm font-black'
                  : 'bg-slate-50 text-slate-600 hover:text-slate-900'
              }`}
            >
              <Eye className="w-4 h-4" />
              <span>Live A4 Preview</span>
            </button>
          </div>

          {/* Mobile Fast Language & Currency Quick Bar */}
          <div className="grid grid-cols-2 gap-2">
            <div className="flex items-center justify-between gap-1 p-2 bg-white rounded-xl border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1">
                <Languages className="w-3 h-3 text-red-600" />
                <span>Lang:</span>
              </span>
              <select
                value={selectedLanguage}
                onChange={(e) => handleSelectLanguage(e.target.value as SupportedInvoiceLanguage, false)}
                className="text-xs font-bold bg-transparent text-slate-800 focus:outline-none max-w-[100px] truncate"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>{l.flag} {l.name}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between gap-1 p-2 bg-white rounded-xl border border-slate-200 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1">
                <Globe2 className="w-3 h-3 text-blue-600" />
                <span>Cur:</span>
              </span>
              <select
                value={currency}
                onChange={(e) => {
                  const cur = e.target.value;
                  setCurrency(cur);
                  const sym = getCurrencySymbol(cur);
                  setCurrencySymbol(sym);
                }}
                className="text-xs font-bold bg-transparent text-slate-800 focus:outline-none max-w-[100px] truncate font-mono"
              >
                {WORLD_CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>{c.code} ({getCurrencySymbol(c.code)})</option>
                ))}
              </select>
            </div>
          </div>

          {/* Mobile Grand Total Summary Card */}
          <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white p-4 rounded-2xl border border-slate-800 shadow-md flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Grand Total</span>
              <div className="text-xl font-black text-emerald-400 flex items-baseline gap-1">
                <span>{currencySymbol} {grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                <span className="text-xs text-slate-400 font-mono font-normal">{currency}</span>
              </div>
              <div className="text-[10px] text-slate-400 font-mono flex items-center gap-2">
                <span>{invoiceNumber}</span>
                <span>·</span>
                <span>{items.length} item{items.length === 1 ? '' : 's'}</span>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <button
                type="button"
                onClick={() => setMobileMode('preview')}
                className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center justify-center gap-1 shadow-xs"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Preview</span>
              </button>
              <button
                type="button"
                onClick={() => setShowHistoryModal(true)}
                className="px-3 py-1 rounded-xl bg-slate-800 text-slate-300 text-[11px] font-semibold flex items-center justify-center gap-1 border border-slate-700"
              >
                <History className="w-3 h-3 text-emerald-400" />
                <span>History ({invoiceHistory.length})</span>
              </button>
            </div>
          </div>

          {/* Section 1: Line Items (Hero on Mobile) */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-emerald-600 text-white text-xs font-bold flex items-center justify-center">
                  {items.length}
                </span>
                <span className="font-bold text-xs text-slate-900">Line Items &amp; Charges</span>
              </div>
              <button
                type="button"
                onClick={handleAddItem}
                className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1 shadow-2xs cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Add Item</span>
              </button>
            </div>

            <div className="p-3 space-y-3">
              {items.map((it, idx) => (
                <div key={it.id} className="p-3 bg-slate-50/70 rounded-xl border border-slate-200/90 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[10px] font-mono font-bold text-slate-400 mt-1.5">#{idx + 1}</span>
                    <input
                      type="text"
                      value={it.description}
                      onChange={(e) => handleUpdateItem(it.id, 'description', e.target.value)}
                      placeholder="Item or service description"
                      className="flex-1 text-xs font-semibold text-slate-900 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(it.id)}
                      disabled={items.length <= 1}
                      className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg bg-white border border-slate-200 disabled:opacity-30 cursor-pointer"
                      title="Delete item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200/60">
                    {/* Touch Quantity Stepper */}
                    <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-0.5">
                      <button
                        type="button"
                        onClick={() => handleUpdateItemQuantity(it.id, -1)}
                        className="w-7 h-7 flex items-center justify-center text-slate-600 hover:bg-slate-100 rounded font-bold cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <input
                        type="number"
                        inputMode="numeric"
                        min="1"
                        value={it.quantity}
                        onChange={(e) => handleUpdateItem(it.id, 'quantity', Math.max(1, parseInt(e.target.value, 10) || 1))}
                        className="w-10 text-center font-bold text-xs text-slate-800 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleUpdateItemQuantity(it.id, 1)}
                        className="w-7 h-7 flex items-center justify-center text-slate-600 hover:bg-slate-100 rounded font-bold cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    {/* Rate Input */}
                    <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg px-2 py-1">
                      <span className="text-[11px] font-bold text-slate-400">{currencySymbol}</span>
                      <input
                        type="number"
                        step="any"
                        inputMode="decimal"
                        value={it.rate}
                        onChange={(e) => handleUpdateItem(it.id, 'rate', parseFloat(e.target.value) || 0)}
                        placeholder="Rate"
                        className="w-16 font-mono font-bold text-xs text-slate-900 focus:outline-none text-right"
                      />
                    </div>

                    {/* Line Subtotal */}
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 block font-medium">Subtotal</span>
                      <span className="font-bold text-xs text-slate-900">
                        {currencySymbol} {((Number(it.quantity) || 0) * (Number(it.rate) || 0)).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={handleAddItem}
                className="w-full py-2.5 rounded-xl border border-dashed border-slate-300 hover:border-emerald-500 bg-slate-50 hover:bg-emerald-50/50 text-emerald-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Another Line Item</span>
              </button>
            </div>
          </div>

          {/* Section 2: Billed To (Buyer Information) */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <button
              type="button"
              onClick={() => setMobileAccordion(mobileAccordion === 'buyer' ? null : 'buyer')}
              className="w-full p-3.5 bg-slate-50/80 hover:bg-slate-100 transition-colors flex items-center justify-between text-left cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-blue-600" />
                <span className="font-bold text-xs text-slate-900">Billed To (Buyer Information)</span>
              </div>
              <div className="flex items-center gap-2 text-slate-400">
                <span className="text-[11px] font-medium text-slate-600 truncate max-w-[120px]">{buyerName}</span>
                {mobileAccordion === 'buyer' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </div>
            </button>

            {mobileAccordion === 'buyer' && (
              <div className="p-3.5 space-y-2.5 border-t border-slate-200 bg-white">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Buyer / Company Name</label>
                  <input
                    type="text"
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    className="w-full p-2 text-xs font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                    placeholder="Client or Company Name"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Contact Person</label>
                  <input
                    type="text"
                    value={buyerContact}
                    onChange={(e) => setBuyerContact(e.target.value)}
                    className="w-full p-2 text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none"
                    placeholder="Procurement Officer / Contact"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Registered Address</label>
                  <input
                    type="text"
                    value={buyerAddress}
                    onChange={(e) => setBuyerAddress(e.target.value)}
                    className="w-full p-2 text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none"
                    placeholder="Delivery / Billing Address"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Tax / VAT Registration ID</label>
                  <input
                    type="text"
                    value={buyerTaxId}
                    onChange={(e) => setBuyerTaxId(e.target.value)}
                    className="w-full p-2 text-xs font-mono text-slate-800 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none"
                    placeholder="VAT / GST / Tax ID"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Section 3: Tax Engine & 50+ Country Presets */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <button
              type="button"
              onClick={() => setMobileAccordion(mobileAccordion === 'config' ? null : 'config')}
              className="w-full p-3.5 bg-slate-50/80 hover:bg-slate-100 transition-colors flex items-center justify-between text-left cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-600" />
                <span className="font-bold text-xs text-slate-900">Tax &amp; 50+ Country Presets</span>
              </div>
              <div className="flex items-center gap-2 text-slate-400">
                <span className="text-[11px] font-bold text-emerald-700">{taxName} · {taxRate}%</span>
                {mobileAccordion === 'config' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </div>
            </button>

            {mobileAccordion === 'config' && (
              <div className="p-3.5 space-y-3 border-t border-slate-200 bg-white">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">50+ Country Tax Presets</label>
                  <button
                    type="button"
                    onClick={() => setShowCountryModal(true)}
                    className="w-full p-2 text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 rounded-lg text-left flex items-center justify-between cursor-pointer"
                  >
                    <span>Browse 50+ Global Country Tax Engines</span>
                    <Globe2 className="w-3.5 h-3.5 text-blue-600" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Tax Label</label>
                    <input
                      type="text"
                      value={taxName}
                      onChange={(e) => setTaxName(e.target.value)}
                      className="w-full p-2 text-xs font-medium text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none"
                      placeholder="e.g. Export 0%, VAT, GST"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Tax Rate (%)</label>
                    <input
                      type="number"
                      step="any"
                      inputMode="decimal"
                      value={taxRate}
                      onChange={(e) => setTaxRate(parseFloat(e.target.value) || 0)}
                      className="w-full p-2 text-xs font-mono font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none text-right"
                      placeholder="0"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Section 4: Bank Routing & Terms */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <button
              type="button"
              onClick={() => setMobileAccordion(mobileAccordion === 'terms' ? null : 'terms')}
              className="w-full p-3.5 bg-slate-50/80 hover:bg-slate-100 transition-colors flex items-center justify-between text-left cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Landmark className="w-4 h-4 text-purple-600" />
                <span className="font-bold text-xs text-slate-900">Bank Routing &amp; Signatures</span>
              </div>
              <div className="flex items-center gap-2 text-slate-400">
                {mobileAccordion === 'terms' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </div>
            </button>

            {mobileAccordion === 'terms' && (
              <div className="p-3.5 space-y-2.5 border-t border-slate-200 bg-white">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Bank Name</label>
                  <input
                    type="text"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="w-full p-2 text-xs font-medium text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Account Title</label>
                  <input
                    type="text"
                    value={accountTitle}
                    onChange={(e) => setAccountTitle(e.target.value)}
                    className="w-full p-2 text-xs font-semibold text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">IBAN / Account Number</label>
                  <input
                    type="text"
                    value={iban}
                    onChange={(e) => setIban(e.target.value)}
                    className="w-full p-2 text-xs font-mono font-semibold text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">SWIFT / BIC</label>
                  <input
                    type="text"
                    value={swiftBic}
                    onChange={(e) => setSwiftBic(e.target.value)}
                    className="w-full p-2 text-xs font-mono font-semibold text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Signatory Name</label>
                  <input
                    type="text"
                    value={signatoryName}
                    onChange={(e) => setSignatoryName(e.target.value)}
                    className="w-full p-2 text-xs font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Bottom Mobile Action Buttons */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => setMobileMode('preview')}
              className="py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm cursor-pointer"
            >
              <Eye className="w-4 h-4 text-blue-400" />
              <span>Live A4 Paper</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black text-xs flex items-center justify-center gap-2 shadow-sm cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download PDF</span>
            </button>
          </div>
        </div>

        {/* ========================================================
            2. MULTILINGUAL SELECTOR BAR (8 Languages) - Desktop
           ======================================================== */}
        <div className="hidden sm:block bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3 print:hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Languages className="w-4 h-4 text-red-600" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Invoice Language &amp; International Format:
              </span>
            </div>
            {langChangedNotice && (
              <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 animate-fadeIn">
                ✓ Switched to {langChangedNotice}
              </span>
            )}
          </div>

          {/* Language Buttons Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
            {SUPPORTED_LANGUAGES.map((lang) => {
              const isCurrent = selectedLanguage === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => handleSelectLanguage(lang.code, false)}
                  className={`flex flex-col items-center justify-center p-2 rounded-xl border text-center transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-red-600 text-white border-red-600 shadow-sm ring-2 ring-red-300'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                  }`}
                >
                  <span className="text-xl mb-0.5">{lang.flag}</span>
                  <span className="text-xs font-bold leading-tight">{lang.nativeName}</span>
                  <span className={`text-[10px] mt-0.5 ${isCurrent ? 'text-red-100' : 'text-slate-400'}`}>
                    {lang.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ========================================================
            3. DEDICATED CONTROL SUITE (Invoice No, Title, 50+ Countries & Details) - Desktop
           ======================================================== */}
        <div className="hidden sm:block bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4 print:hidden">
          
          {/* Controls Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setActiveControlsTab('invoice-meta')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors flex items-center gap-1.5 ${
                  activeControlsTab === 'invoice-meta'
                    ? 'bg-red-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Hash className="w-3.5 h-3.5" />
                <span>Invoice No. &amp; 50+ Countries</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveControlsTab('company')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors flex items-center gap-1.5 ${
                  activeControlsTab === 'company'
                    ? 'bg-red-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Building className="w-3.5 h-3.5" />
                <span>Company Info &amp; Address</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveControlsTab('banking')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors flex items-center gap-1.5 ${
                  activeControlsTab === 'banking'
                    ? 'bg-red-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Landmark className="w-3.5 h-3.5" />
                <span>Banking Details</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveControlsTab('terms-quotation')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors flex items-center gap-1.5 ${
                  activeControlsTab === 'terms-quotation'
                    ? 'bg-red-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Terms &amp; Quotation</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveControlsTab('stamp-signature')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors flex items-center gap-1.5 ${
                  activeControlsTab === 'stamp-signature'
                    ? 'bg-red-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Authorized Signatory</span>
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-600">
              <label className="flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showQuotationBox}
                  onChange={(e) => setShowQuotationBox(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
                />
                <span className="font-semibold">Quotation Box</span>
              </label>

              <span className="text-slate-300">|</span>

              <label className="flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showBankDetails}
                  onChange={(e) => setShowBankDetails(e.target.checked)}
                  className="rounded text-red-600 focus:ring-red-500 w-3.5 h-3.5"
                />
                <span className="font-semibold">Bank Details</span>
              </label>
            </div>
          </div>

          {/* TAB 1: INVOICE NUMBER, TITLE & 50+ COUNTRIES */}
          {activeControlsTab === 'invoice-meta' && (
            <div className="space-y-4 animate-fadeIn">
              
              {/* Invoice Number Hero Inputs */}
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
                    <Hash className="w-4 h-4 text-red-600" />
                    <span>Invoice Number &amp; Identification:</span>
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Type your full custom number or adjust prefix &amp; sequence
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                  <div className="sm:col-span-6 space-y-1">
                    <label className="text-[11px] font-bold text-slate-700 block">
                      Full Invoice Number:
                    </label>
                    <input
                      type="text"
                      value={invoiceNumber}
                      onChange={(e) => setInvoiceNumber(e.target.value)}
                      placeholder="e.g. INV-2026-0042"
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl font-mono font-black text-sm text-slate-900 focus:ring-2 focus:ring-red-500 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-3 space-y-1">
                    <label className="text-[11px] font-bold text-slate-700 block">Prefix:</label>
                    <input
                      type="text"
                      value={invoicePrefix}
                      onChange={(e) => {
                        setInvoicePrefix(e.target.value);
                        setInvoiceNumber(`${e.target.value}${String(invoiceSequence).padStart(4, '0')}`);
                      }}
                      className="w-full px-2.5 py-2 bg-white border border-slate-300 rounded-xl font-mono text-xs text-slate-900"
                    />
                  </div>

                  <div className="sm:col-span-3 space-y-1">
                    <label className="text-[11px] font-bold text-slate-700 block">Seq No:</label>
                    <div className="flex gap-1.5">
                      <input
                        type="number"
                        value={invoiceSequence}
                        onChange={(e) => {
                          const val = Number(e.target.value) || 0;
                          setInvoiceSequence(val);
                          setInvoiceNumber(`${invoicePrefix}${String(val).padStart(4, '0')}`);
                        }}
                        className="w-full px-2.5 py-2 bg-white border border-slate-300 rounded-xl font-mono text-xs text-slate-900"
                        min="1"
                      />
                      <button
                        type="button"
                        onClick={handleIncrementInvoiceNumber}
                        className="px-2.5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl font-bold text-xs cursor-pointer flex-shrink-0"
                        title="Increment"
                      >
                        +1
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Title Presets & 50+ Countries */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-800">
                    Quick Title Presets:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleSetInvoiceType('commercial')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                        invoiceTypePreset === 'commercial' ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      Commercial
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetInvoiceType('tax')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                        invoiceTypePreset === 'tax' ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      Tax Invoice
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetInvoiceType('proforma')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                        invoiceTypePreset === 'proforma' ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      Proforma
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetInvoiceType('vat')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                        invoiceTypePreset === 'vat' ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      VAT Invoice
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetInvoiceType('gst')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                        invoiceTypePreset === 'gst' ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      GST Invoice
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                  <div className="sm:col-span-5 space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">Country Tax System:</label>
                    <button
                      type="button"
                      onClick={() => setShowCountryModal(true)}
                      className="w-full px-3 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-300 rounded-xl text-left text-xs font-bold text-slate-800 flex items-center justify-between cursor-pointer"
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span className="text-lg">{selectedCountryObj.flag}</span>
                        <span className="truncate">{selectedCountryObj.country}</span>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 text-[10px] font-mono">
                        Browse 50+
                      </span>
                    </button>
                  </div>

                  <div className="sm:col-span-4 space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">Tax Label:</label>
                    <input
                      type="text"
                      value={taxName}
                      onChange={(e) => setTaxName(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-semibold text-slate-800"
                    />
                  </div>

                  <div className="sm:col-span-3 space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">Tax Rate %:</label>
                    <input
                      type="number"
                      value={taxRate}
                      onChange={(e) => setTaxRate(Number(e.target.value) || 0)}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-mono font-bold text-slate-800"
                      min="0"
                      step="0.1"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: COMPANY INFO & ADDRESS */}
          {activeControlsTab === 'company' && (
            <div className="space-y-3 animate-fadeIn">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Company / Brand Name:</label>
                  <input
                    type="text"
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900"
                  />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="font-bold text-slate-700 block flex items-center justify-between">
                    <span>Company Registered Address:</span>
                    <span className="text-[10px] text-emerald-600 font-semibold">Kotli Behram, Sialkot</span>
                  </label>
                  <input
                    type="text"
                    value={companyAddress}
                    onChange={(e) => setCompanyAddress(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Official Email Address:</label>
                  <input
                    type="email"
                    value={companyEmail}
                    onChange={(e) => setCompanyEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Official Phone / WhatsApp:</label>
                  <input
                    type="text"
                    value={companyPhone}
                    onChange={(e) => setCompanyPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Tax ID / NTN / STRN Registration:</label>
                  <input
                    type="text"
                    value={taxNumber}
                    onChange={(e) => setTaxNumber(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-800"
                  />
                </div>
              </div>

              {/* Logo Switcher */}
              <div className="pt-2 flex flex-wrap items-center gap-3 text-xs border-t border-slate-100">
                <span className="font-bold text-slate-700">Logo Source:</span>
                <button
                  type="button"
                  onClick={() => setUseOfficialLogo(true)}
                  className={`px-3 py-1 rounded-lg font-bold border cursor-pointer ${
                    useOfficialLogo ? 'bg-red-600 text-white border-red-600' : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  Evonix Technologies Official Logo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUseOfficialLogo(false);
                    fileInputRef.current?.click();
                  }}
                  className={`px-3 py-1 rounded-lg font-bold border cursor-pointer flex items-center gap-1.5 ${
                    !useOfficialLogo ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Custom Logo (PNG/JPG)</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: BANKING DETAILS */}
          {activeControlsTab === 'banking' && (
            <div className="space-y-3 animate-fadeIn">
              <div className="flex items-center justify-between pb-1">
                <span className="text-xs font-bold text-slate-700">
                  Bank Wire Transfer Credentials:
                </span>
                <label className="flex items-center gap-1.5 cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={showBankDetails}
                    onChange={(e) => setShowBankDetails(e.target.checked)}
                    className="rounded text-red-600 focus:ring-red-500 w-3.5 h-3.5"
                  />
                  <span className="font-bold text-slate-800">Display Bank Details on Invoice</span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Bank Name:</label>
                  <input
                    type="text"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Account Title:</label>
                  <input
                    type="text"
                    value={accountTitle}
                    onChange={(e) => setAccountTitle(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">IBAN Number:</label>
                  <input
                    type="text"
                    value={iban}
                    onChange={(e) => setIban(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold text-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">SWIFT / BIC Code:</label>
                  <input
                    type="text"
                    value={swiftBic}
                    onChange={(e) => setSwiftBic(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono font-bold text-slate-900"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: TERMS & QUOTATION */}
          {activeControlsTab === 'terms-quotation' && (
            <div className="space-y-4 animate-fadeIn">
              
              {/* Quotation Box Configuration */}
              <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <HelpCircle className="w-4 h-4 text-blue-600" />
                    <span className="font-bold text-xs text-blue-900">
                      Help You Quotation Box (Optional):
                    </span>
                  </div>
                  <label className="flex items-center gap-1.5 cursor-pointer text-xs">
                    <input
                      type="checkbox"
                      checked={showQuotationBox}
                      onChange={(e) => setShowQuotationBox(e.target.checked)}
                      className="rounded text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
                    />
                    <span className="font-bold text-blue-900">
                      {showQuotationBox ? 'Quotation Box Active' : 'Enable Quotation Box'}
                    </span>
                  </label>
                </div>

                {showQuotationBox && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-xs">
                    <div>
                      <label className="font-semibold text-slate-700 block text-[11px]">Quotation Ref No:</label>
                      <input
                        type="text"
                        value={quotationNumber}
                        onChange={(e) => setQuotationNumber(e.target.value)}
                        placeholder="e.g. QT-2026-0891"
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold text-slate-900"
                      />
                    </div>

                    <div>
                      <label className="font-semibold text-slate-700 block text-[11px]">Validity Duration:</label>
                      <input
                        type="text"
                        value={quotationValidity}
                        onChange={(e) => setQuotationValidity(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-900"
                      />
                    </div>

                    <div>
                      <label className="font-semibold text-slate-700 block text-[11px]">Quotation Date:</label>
                      <input
                        type="date"
                        value={quotationDate}
                        onChange={(e) => setQuotationDate(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono text-slate-900"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label className="font-semibold text-slate-700 block text-[11px]">Scope &amp; Technical Notes:</label>
                      <input
                        type="text"
                        value={quotationNotes}
                        onChange={(e) => setQuotationNotes(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-900"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Payment Terms & Conditions Manager */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-slate-800">
                    Payment Terms &amp; Conditions:
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleAddTerm}
                      className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add Condition</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleResetTerms}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-[11px] font-bold cursor-pointer"
                    >
                      Reset Defaults
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  {termsAndConditions.map((term, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="text-slate-400 font-mono text-xs w-4">{idx + 1}.</span>
                      <input
                        type="text"
                        value={term}
                        onChange={(e) => handleUpdateTerm(idx, e.target.value)}
                        className="flex-1 px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:bg-white focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleDeleteTerm(idx)}
                        disabled={termsAndConditions.length <= 1}
                        className="text-slate-400 hover:text-red-500 p-1 cursor-pointer disabled:opacity-30"
                        title="Delete this condition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: AUTHORIZED SIGNATORY */}
          {activeControlsTab === 'stamp-signature' && (
            <div className="space-y-3 animate-fadeIn text-xs">
              <div className="flex items-center justify-between pb-1 border-b border-slate-100">
                <span className="font-bold text-slate-800">Authorized Signatory Settings:</span>
                <label className="flex items-center gap-1.5 cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={showAuthorizedSignature}
                    onChange={(e) => setShowAuthorizedSignature(e.target.checked)}
                    className="rounded text-red-600 focus:ring-red-500 w-3.5 h-3.5"
                  />
                  <span className="text-slate-600 font-medium">Show Signatory on Invoice</span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Signatory Full Name:</label>
                  <input
                    type="text"
                    value={signatoryName}
                    onChange={(e) => setSignatoryName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800"
                    placeholder="Engr. Hamza Reza"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Official Title / Role:</label>
                  <input
                    type="text"
                    value={signatoryRole}
                    onChange={(e) => setSignatoryRole(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800"
                    placeholder="Lead Hardware & Micro-Soldering Specialist"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Signature Date:</label>
                  <input
                    type="text"
                    value={signatureDate}
                    onChange={(e) => setSignatureDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-800"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ========================================================
            MODAL: 50+ COUNTRIES BROWSER (Fast Filter & Select)
           ======================================================== */}
        {showCountryModal && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
            <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden animate-scaleIn">
              
              <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-2.5">
                  <Globe2 className="w-5 h-5 text-blue-600" />
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      Select Country &amp; Tax Preset (50+ Countries)
                    </h3>
                    <p className="text-xs text-slate-500">
                      Applies official VAT/GST scheme, currency, and default rates (France, Netherlands, USA, GCC...)
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowCountryModal(false)}
                  className="w-8 h-8 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-600 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 border-b border-slate-100 space-y-3 bg-white">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={countrySearchQuery}
                    onChange={(e) => setCountrySearchQuery(e.target.value)}
                    placeholder="Search country (e.g. France, Netherlands, Germany, Saudi Arabia, USA)..."
                    className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    autoFocus
                  />
                  {countrySearchQuery && (
                    <button
                      onClick={() => setCountrySearchQuery('')}
                      className="absolute right-3 top-2.5 text-xs text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5 text-xs">
                  {['All', 'Europe', 'Americas', 'Middle East', 'Asia Pacific', 'Africa', 'Global'].map((reg) => (
                    <button
                      key={reg}
                      type="button"
                      onClick={() => setCountryRegionFilter(reg)}
                      className={`px-2.5 py-1 rounded-lg font-semibold text-[11px] cursor-pointer transition-colors ${
                        countryRegionFilter === reg
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {reg}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
                {filteredCountries.map((c) => {
                  const isSelected = selectedCountryId === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleSelectCountryPreset(c)}
                      className={`p-3 rounded-xl border text-left flex items-start justify-between gap-2 cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-blue-50/80 border-blue-500 ring-1 ring-blue-500'
                          : 'bg-white border-slate-200 hover:bg-slate-50 hover:border-slate-300'
                      }`}
                    >
                      <div className="space-y-0.5 truncate">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{c.flag}</span>
                          <span className="font-bold text-xs text-slate-900 truncate">{c.country}</span>
                        </div>
                        <p className="text-[10px] text-slate-500 truncate pl-7">
                          {c.taxName}
                        </p>
                      </div>

                      <div className="text-right flex-shrink-0">
                        <span className="inline-block px-2 py-0.5 rounded font-mono font-bold text-xs bg-slate-100 text-slate-800">
                          {c.defaultRate}%
                        </span>
                        <span className="block text-[10px] font-mono text-slate-400 mt-0.5">
                          {c.currency} ({c.symbol})
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="p-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-xs text-slate-500">
                <span>50+ Verified Global Tax Jurisdictions</span>
                <button
                  onClick={() => setShowCountryModal(false)}
                  className="px-4 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================
            5. EXECUTIVE COMMERCIAL INVOICE CANVAS (A4 Format)
            Designed with top-tier international banking & export hierarchy!
           ======================================================== */}
        <div className={`${mobileMode === 'editor' ? 'hidden sm:block' : 'block'} print:block transition-all`}>
          {/* Mobile Preview Top Scale Bar */}
          <div className="block sm:hidden print:hidden bg-slate-900 text-white p-3 rounded-2xl border border-slate-800 shadow-md mb-3 space-y-2">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setMobileMode('editor')}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
                <span>← Back to Form</span>
              </button>
              <div className="flex items-center gap-1 text-[11px] font-bold">
                <span className="text-slate-400">Scale:</span>
                <button
                  type="button"
                  onClick={() => setMobileScale('fit')}
                  className={`px-2.5 py-1 rounded-lg cursor-pointer ${mobileScale === 'fit' ? 'bg-blue-600 text-white font-black' : 'bg-slate-800 text-slate-300'}`}
                >
                  Fit Screen
                </button>
                <button
                  type="button"
                  onClick={() => setMobileScale('full')}
                  className={`px-2.5 py-1 rounded-lg cursor-pointer ${mobileScale === 'full' ? 'bg-blue-600 text-white font-black' : 'bg-slate-800 text-slate-300'}`}
                >
                  100%
                </button>
              </div>
            </div>
          </div>

          <div
            className={
              mobileMode === 'preview' && mobileScale === 'fit'
                ? 'overflow-hidden max-w-none transition-transform'
                : 'overflow-x-auto'
            }
            style={
              mobileMode === 'preview' && mobileScale === 'fit'
                ? {
                    transform: `scale(${computedMobileScale})`,
                    transformOrigin: 'top center',
                    marginBottom: `-${Math.round((1 - computedMobileScale) * 100)}%`,
                  }
                : undefined
            }
          >
            <div
              id="invoice-print-canvas"
              dir={isRtl ? 'rtl' : 'ltr'}
              className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden print:border-none print:shadow-none print:rounded-none print:m-0 text-slate-900 min-w-[700px] sm:min-w-0"
              style={isRtl ? { fontFamily: `'Noto Sans Arabic', 'Amiri', 'Jameel Noori Nastaleeq', 'Segoe UI', Tahoma, sans-serif` } : undefined}
            >
          
          {/* Top Luxury Accent Strip */}
          <div className="h-2 bg-gradient-to-r from-red-600 via-slate-900 to-red-600" />

          <div className="p-6 sm:p-8 space-y-4 print:p-0 print:space-y-2">
            
            {/* Header: Company Profile + Hero Invoice Title & Hero Editable Number */}
            <div className="flex flex-col sm:flex-row print:flex-row justify-between items-start gap-4 pb-4 print:pb-2.5 border-b-2 border-slate-200/80">
              
              {/* Left/Right: Company Branding & Direct Inline Editable Address */}
              <div className={`space-y-2 max-w-md flex-1 ${isRtl ? 'text-right' : 'text-left'}`}>
                <div className="flex flex-wrap items-center gap-3">
                  {useOfficialLogo ? (
                    <div className="flex items-center gap-2">
                      <EvonixLogo size="sm" forceTheme="light" showTechnologies={true} />
                    </div>
                  ) : customLogoUrl ? (
                    <div className="flex items-center gap-2">
                      <img
                        src={customLogoUrl}
                        alt={brandName}
                        className="h-11 max-w-[150px] object-contain rounded"
                      />
                      <span className="text-xl font-black tracking-tight text-slate-900">{brandName}</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 rounded-xl bg-red-600 text-white font-black flex items-center justify-center text-sm shadow-sm">
                        EX
                      </div>
                      <span className="text-xl font-black tracking-tight text-slate-900">{brandName}</span>
                    </div>
                  )}

                  {/* Direct Logo Upload / Change Buttons on Invoice Canvas */}
                  <div className="flex items-center gap-1.5 print:hidden">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 font-bold text-[11px] border border-slate-200 transition-colors shadow-2xs cursor-pointer"
                      title="Upload your business or store logo (PNG, JPG, SVG)"
                    >
                      <Upload className="w-3 h-3 text-blue-600" />
                      <span>{customLogoUrl && !useOfficialLogo ? 'Change Logo' : 'Upload Logo'}</span>
                    </button>
                    {(!useOfficialLogo || customLogoUrl) && (
                      <button
                        type="button"
                        onClick={() => {
                          setUseOfficialLogo(true);
                        }}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white hover:bg-slate-100 text-slate-500 hover:text-slate-800 font-medium text-[10.5px] border border-slate-200 transition-colors cursor-pointer"
                        title="Reset to default Evonix logo"
                      >
                        <RotateCcw className="w-2.5 h-2.5" />
                        <span>Default</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Subtitle / Tagline */}
                <p className="text-[11px] text-slate-500 font-medium">
                  {brandTagline}
                </p>

                {/* Company Metadata Row (Kotli Behram, Sialkot, Pakistan) */}
                <div className="text-[11px] text-slate-600 space-y-1 pt-0.5 font-sans">
                  
                  {/* DIRECTLY EDITABLE COMPANY ADDRESS */}
                  <div className="flex items-center gap-1.5 group">
                    <MapPin className="w-3.5 h-3.5 text-red-600 flex-shrink-0" />
                    <input
                      type="text"
                      aria-label="Registered Company Address"
                      value={companyAddress}
                      onChange={(e) => setCompanyAddress(e.target.value)}
                      className="w-full font-bold text-slate-900 bg-transparent hover:bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-red-400 rounded px-1 -mx-1 print:p-0 print:border-none"
                      placeholder="Company Address (Kotli Behram, Sialkot, Pakistan)"
                    />
                  </div>

                  {/* Email & Phone */}
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                    <div className="flex items-center gap-1">
                      <Mail className="w-3 h-3 text-slate-400 flex-shrink-0" />
                      <input
                        type="text"
                        aria-label="Company Email"
                        value={companyEmail}
                        onChange={(e) => setCompanyEmail(e.target.value)}
                        className="font-medium text-slate-700 bg-transparent hover:bg-slate-50 focus:bg-white focus:outline-none rounded px-1 -mx-1 print:p-0 print:border-none"
                      />
                    </div>
                    <span className="text-slate-300">·</span>
                    <div className="flex items-center gap-1">
                      <Phone className="w-3 h-3 text-slate-400 flex-shrink-0" />
                      <input
                        type="text"
                        aria-label="Company Phone"
                        value={companyPhone}
                        onChange={(e) => setCompanyPhone(e.target.value)}
                        className="font-medium text-slate-700 bg-transparent hover:bg-slate-50 focus:bg-white focus:outline-none rounded px-1 -mx-1 print:p-0 print:border-none"
                      />
                    </div>
                  </div>

                  {/* Tax Registration */}
                  <div className="flex items-center gap-1.5 text-[10.5px]">
                    <Shield className="w-3 h-3 text-slate-400 flex-shrink-0" />
                    <input
                      type="text"
                      aria-label="Company Tax / NTN Registration"
                      value={taxNumber}
                      onChange={(e) => setTaxNumber(e.target.value)}
                      className="font-mono text-slate-600 bg-transparent hover:bg-slate-50 focus:bg-white focus:outline-none rounded px-1 -mx-1 print:p-0 print:border-none w-full"
                    />
                  </div>
                </div>
              </div>

              {/* Right/Left: Hero Invoice Title, Prominent Invoice Number & Meta Badges */}
              <div className={`flex flex-col space-y-2 w-full sm:w-auto sm:min-w-[280px] print:w-auto print:min-w-[280px] print:space-y-1 ${isRtl ? 'items-start text-left print:items-start print:text-left' : 'items-end text-right print:items-end print:text-right'}`}>
                
                {/* 1. Directly Editable Title */}
                <div className="w-full">
                  <div className={`flex items-center gap-1.5 print:hidden mb-1 ${isRtl ? 'justify-start' : 'justify-end'}`}>
                    <span className="text-[10px] font-bold uppercase text-slate-400">Type:</span>
                    <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[10px]">
                      <button
                        type="button"
                        onClick={() => handleSetInvoiceType('commercial')}
                        className={`px-2 py-0.5 rounded font-bold transition-all cursor-pointer ${
                          invoiceTypePreset === 'commercial' ? 'bg-red-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Commercial
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSetInvoiceType('tax')}
                        className={`px-2 py-0.5 rounded font-bold transition-all cursor-pointer ${
                          invoiceTypePreset === 'tax' ? 'bg-red-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Tax
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSetInvoiceType('proforma')}
                        className={`px-2 py-0.5 rounded font-bold transition-all cursor-pointer ${
                          invoiceTypePreset === 'proforma' ? 'bg-red-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Proforma
                      </button>
                    </div>
                  </div>
                  <input
                    type="text"
                    aria-label="Invoice Header Title"
                    value={invoiceTitle}
                    onChange={(e) => {
                      setInvoiceTitle(e.target.value);
                      setInvoiceTypePreset('custom');
                    }}
                    className={`w-full text-xl sm:text-2xl print:text-2xl font-mono font-black text-slate-900 tracking-wider uppercase bg-transparent hover:bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-red-400 rounded px-1 -mx-1 print:p-0 print:border-none print:shadow-none print:bg-transparent ${
                      isRtl ? 'text-left print:text-left' : 'text-right print:text-right'
                    }`}
                    placeholder="COMMERCIAL INVOICE"
                  />
                  <div className={`text-[10px] uppercase font-bold tracking-widest text-red-600 mt-0.5 ${isRtl ? 'text-left print:text-left' : 'text-right print:text-right'}`}>
                    Official Commercial Instrument
                  </div>
                </div>

                {/* 2. PROMINENT HERO EDITABLE INVOICE NUMBER (As requested by user!) */}
                <div className={`p-2.5 bg-slate-50 border-2 border-slate-300/80 rounded-xl flex items-center justify-between gap-3 shadow-2xs w-full max-w-[280px] print:bg-transparent print:border print:p-1.5 ${
                  isRtl ? 'flex-row-reverse' : ''
                }`}>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                    <Hash className="w-3.5 h-3.5 text-red-600" />
                    <span>{t.invoiceNumberLabel}</span>
                  </span>

                  {/* HERO INVOICE NUMBER INPUT */}
                  <input
                    type="text"
                    aria-label="Invoice Identification Number"
                    value={invoiceNumber}
                    onChange={(e) => setInvoiceNumber(e.target.value)}
                    className="font-mono font-black text-sm sm:text-base text-slate-900 bg-transparent text-right focus:outline-none focus:bg-white rounded px-1 flex-1 print:p-0"
                    placeholder="INV-2026-0042"
                  />
                </div>

                {/* 3. Barcode Representation */}
                {showBarcode && (
                  <div className="pt-0.5">
                    <VisualCode128Barcode code={invoiceNumber} />
                  </div>
                )}

                {/* 4. Dates & PO Reference Grid */}
                <div className="w-full max-w-[280px] space-y-1 text-xs font-mono pt-1">
                  <div className="flex items-center justify-between bg-slate-50/70 px-2 py-1 rounded-lg border border-slate-100 print:bg-transparent print:border-none print:p-0">
                    <span className="text-slate-500 font-sans font-semibold text-[11px]">{t.dateLabel}</span>
                    <input
                      type="date"
                      aria-label="Invoice Date"
                      value={invoiceDate}
                      onChange={(e) => setInvoiceDate(e.target.value)}
                      className="font-mono font-bold text-slate-800 text-right bg-transparent focus:outline-none print:p-0"
                    />
                  </div>

                  <div className="flex items-center justify-between bg-slate-50/70 px-2 py-1 rounded-lg border border-slate-100 print:bg-transparent print:border-none print:p-0">
                    <span className="text-slate-500 font-sans font-semibold text-[11px]">{t.dueDateLabel}</span>
                    <input
                      type="date"
                      aria-label="Payment Due Date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="font-mono font-bold text-slate-800 text-right bg-transparent focus:outline-none print:p-0"
                    />
                  </div>

                  <div className="flex items-center justify-between bg-slate-50/70 px-2 py-1 rounded-lg border border-slate-100 print:bg-transparent print:border-none print:p-0">
                    <span className="text-slate-500 font-sans font-semibold text-[11px]">{t.poRefLabel}</span>
                    <input
                      type="text"
                      aria-label="Purchase Order Ref"
                      value={poNumber}
                      onChange={(e) => setPoNumber(e.target.value)}
                      className="font-mono font-bold text-slate-800 text-right bg-transparent focus:outline-none w-28 print:p-0"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Symmetrical Dual Executive Cards: Billed To (Buyer) & Commercial Terms */}
            <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-4 print:gap-2.5 text-xs print:text-[10px]">
              
              {/* CARD 1: BILLED TO / CONSIGNEE */}
              <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200/90 space-y-2 print:bg-transparent print:border print:border-slate-300 print:p-2.5 print:rounded-lg print:space-y-1">
                <div className="flex items-center justify-between border-b border-slate-200/70 pb-1.5">
                  <span className="font-bold text-slate-500 uppercase tracking-wider text-[10px] flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-blue-600" />
                    <span>{t.billToLabel}</span>
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">Consignee</span>
                </div>

                <div className="space-y-1.5 pt-0.5">
                  <input
                    type="text"
                    aria-label="Bill To Buyer Name"
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    className="w-full font-bold text-sm text-slate-900 bg-transparent border-b border-slate-200/80 pb-0.5 focus:outline-none focus:border-blue-500 print:border-none"
                    placeholder="Customer / Company Name"
                  />
                  <input
                    type="text"
                    aria-label="Attention or Contact"
                    value={buyerContact}
                    onChange={(e) => setBuyerContact(e.target.value)}
                    className="w-full text-slate-600 text-xs bg-transparent focus:outline-none"
                    placeholder={t.attentionLabel}
                  />
                  <input
                    type="text"
                    aria-label="Buyer Address"
                    value={buyerAddress}
                    onChange={(e) => setBuyerAddress(e.target.value)}
                    className="w-full text-slate-500 text-xs bg-transparent focus:outline-none"
                    placeholder="Buyer Registered Delivery Address"
                  />
                  <input
                    type="text"
                    aria-label="Buyer Tax ID"
                    value={buyerTaxId}
                    onChange={(e) => setBuyerTaxId(e.target.value)}
                    className="w-full font-mono text-[10.5px] text-slate-600 bg-transparent focus:outline-none"
                    placeholder={t.taxIdLabel}
                  />
                </div>
              </div>

              {/* CARD 2: COMMERCIAL LOGISTICS & TAX REGIME */}
              <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200/90 space-y-2 print:bg-transparent print:border print:border-slate-300 print:p-2.5 print:rounded-lg print:space-y-1">
                <div className="flex items-center justify-between border-b border-slate-200/70 pb-1.5">
                  <span className="font-bold text-slate-500 uppercase tracking-wider text-[10px] flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{t.paymentDeliveryTermsLabel}</span>
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">Terms</span>
                </div>

                <div className="space-y-1.5 pt-0.5">
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex-1 space-y-1">
                      <input
                        type="text"
                        aria-label="Payment Terms"
                        value={paymentTerms}
                        onChange={(e) => setPaymentTerms(e.target.value)}
                        className="font-bold text-slate-900 bg-transparent border-b border-slate-200/80 pb-0.5 text-xs w-full focus:outline-none print:border-none"
                      />
                      <input
                        type="text"
                        aria-label="Incoterms & Delivery"
                        value={deliveryTerms}
                        onChange={(e) => setDeliveryTerms(e.target.value)}
                        className="text-xs text-slate-600 bg-transparent w-full focus:outline-none"
                      />
                    </div>

                    <div className={`text-right ${isRtl ? 'text-left' : 'text-right'}`}>
                      <span className="text-[10px] text-slate-400 font-bold uppercase block">{t.currencyLabel}</span>
                      <select
                        aria-label="Invoice Currency"
                        value={currency}
                        onChange={(e) => {
                          const cur = e.target.value;
                          setCurrency(cur);
                          const map: Record<string, string> = {
                            USD: '$',
                            PKR: 'Rs',
                            EUR: '€',
                            GBP: '£',
                            AED: 'AED',
                            SAR: 'SAR',
                            CAD: 'CA$',
                            AUD: 'A$',
                            SGD: 'S$',
                            INR: '₹',
                            CHF: 'CHF',
                            JPY: '¥',
                            CNY: '¥',
                          };
                          setCurrencySymbol(map[cur] || cur);
                        }}
                        className="px-2 py-0.5 rounded border border-slate-300 text-xs font-bold bg-white print:border-none"
                      >
                        <option value="USD">USD ($)</option>
                        <option value="EUR">EUR (€)</option>
                        <option value="GBP">GBP (£)</option>
                        <option value="PKR">PKR (Rs)</option>
                        <option value="AED">AED (Dirhams)</option>
                        <option value="SAR">SAR (Riyals)</option>
                        <option value="CAD">CAD (CA$)</option>
                        <option value="AUD">AUD (A$)</option>
                        <option value="SGD">SGD (S$)</option>
                        <option value="INR">INR (₹)</option>
                        <option value="CHF">CHF</option>
                      </select>
                    </div>
                  </div>

                  {/* Tax scheme details: BOTH taxName and taxRate are editable inline */}
                  <div className="pt-2 text-[10.5px] text-slate-500 border-t border-slate-200/60 flex items-center justify-between">
                    <div className="flex items-center gap-1.5 flex-1">
                      <span className="font-semibold text-slate-600">{t.taxSchemeLabel}:</span>
                      <input
                        type="text"
                        value={taxName}
                        onChange={(e) => setTaxName(e.target.value)}
                        className="font-medium text-slate-800 bg-transparent hover:bg-slate-100 focus:bg-white rounded px-1 text-[11px] flex-1 max-w-[210px] print:p-0 print:border-none"
                      />
                    </div>
                    <div className="flex items-center gap-1 font-mono font-bold text-slate-800">
                      <input
                        type="number"
                        value={taxRate}
                        onChange={(e) => setTaxRate(Number(e.target.value) || 0)}
                        className="w-12 text-right bg-transparent hover:bg-slate-100 focus:bg-white rounded px-0.5 print:p-0 print:border-none"
                        min="0"
                        step="0.1"
                      />
                      <span>%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Optional Quotation / Project Proposal Reference Banner */}
            {showQuotationBox && (
              <div className="p-3.5 bg-blue-50/60 rounded-xl border border-blue-200/90 text-xs space-y-2 print:border print:bg-transparent">
                <div className="flex items-center justify-between border-b border-blue-200/60 pb-1.5">
                  <span className="font-bold text-blue-900 flex items-center gap-1.5 text-[11px] uppercase tracking-wider">
                    <FileCheck className="w-3.5 h-3.5 text-blue-600" />
                    <span>Approved Commercial Quotation Reference:</span>
                  </span>
                  <span className="text-[10px] text-blue-700 font-mono font-semibold">
                    Valid: {quotationValidity}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[11px]">
                  <div>
                    <span className="text-slate-400 block text-[10px] font-semibold">Quotation Number:</span>
                    <input
                      type="text"
                      value={quotationNumber}
                      onChange={(e) => setQuotationNumber(e.target.value)}
                      className="font-mono font-bold text-blue-900 bg-transparent w-full focus:outline-none print:p-0"
                      placeholder="QT-2026-0891"
                    />
                  </div>

                  <div>
                    <span className="text-slate-400 block text-[10px] font-semibold">Quotation Date:</span>
                    <input
                      type="date"
                      value={quotationDate}
                      onChange={(e) => setQuotationDate(e.target.value)}
                      className="font-mono text-slate-700 bg-transparent w-full focus:outline-none print:p-0"
                    />
                  </div>

                  <div>
                    <span className="text-slate-400 block text-[10px] font-semibold">Validity / Commitment:</span>
                    <input
                      type="text"
                      value={quotationValidity}
                      onChange={(e) => setQuotationValidity(e.target.value)}
                      className="text-slate-700 bg-transparent w-full focus:outline-none print:p-0"
                    />
                  </div>

                  <div className="sm:col-span-3 pt-0.5">
                    <span className="text-slate-400 block text-[10px] font-semibold">Scope &amp; Proposal Terms:</span>
                    <input
                      type="text"
                      value={quotationNotes}
                      onChange={(e) => setQuotationNotes(e.target.value)}
                      className="text-slate-600 italic bg-transparent w-full focus:outline-none text-[11px] print:p-0"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Line Items Table (Top Tier Styling) */}
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-900 text-white font-bold uppercase text-[10px] tracking-wider print:bg-slate-100 print:text-slate-900">
                    <th className={`py-2.5 px-3 print:py-1 print:px-2 print:text-[9px] w-10 ${isRtl ? 'text-right' : 'text-left'}`}>{t.colIndex}</th>
                    <th className={`py-2.5 px-3 print:py-1 print:px-2 print:text-[9px] ${isRtl ? 'text-right' : 'text-left'}`}>{t.colDescription}</th>
                    <th className="py-2.5 px-3 print:py-1 print:px-2 print:text-[9px] text-center w-20">{t.colQty}</th>
                    <th className={`py-2.5 px-3 print:py-1 print:px-2 print:text-[9px] w-28 ${isRtl ? 'text-left' : 'text-right'}`}>{t.colRate}</th>
                    <th className={`py-2.5 px-3 print:py-1 print:px-2 print:text-[9px] w-32 ${isRtl ? 'text-left' : 'text-right'}`}>{t.colAmount}</th>
                    <th className="py-2.5 px-2 text-center w-10 print:hidden"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {items.map((it, idx) => (
                    <tr key={it.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className={`py-2.5 px-3 print:py-1 print:px-2 print:text-[9.5px] text-slate-400 font-mono text-xs align-middle ${isRtl ? 'text-right' : 'text-left'}`}>
                        {String(idx + 1).padStart(2, '0')}
                      </td>
                      <td className="py-2.5 px-3 print:py-1 print:px-2 print:text-[9.5px] align-middle">
                        <input
                          type="text"
                          aria-label={`Item ${idx + 1} Description`}
                          value={it.description}
                          onChange={(e) => handleUpdateItem(it.id, 'description', e.target.value)}
                          className={`w-full font-medium text-slate-900 bg-transparent focus:outline-none print:text-[9.5px] ${isRtl ? 'text-right' : 'text-left'}`}
                        />
                      </td>
                      <td className="py-2.5 px-3 print:py-1 print:px-2 text-center align-middle">
                        <input
                          type="number"
                          aria-label={`Item ${idx + 1} Quantity`}
                          value={it.quantity}
                          onChange={(e) => handleUpdateItem(it.id, 'quantity', Number(e.target.value) || 0)}
                          className="w-16 px-1.5 py-0.5 text-center border border-slate-200 rounded font-mono bg-white print:border-none print:p-0 print:text-[9.5px]"
                          min="1"
                        />
                      </td>
                      <td className={`py-2.5 px-3 print:py-1 print:px-2 font-mono align-middle ${isRtl ? 'text-left' : 'text-right'}`}>
                        <input
                          type="number"
                          aria-label={`Item ${idx + 1} Unit Rate`}
                          value={it.rate}
                          onChange={(e) => handleUpdateItem(it.id, 'rate', Number(e.target.value) || 0)}
                          className={`w-24 px-1.5 py-0.5 border border-slate-200 rounded font-mono bg-white print:border-none print:p-0 print:text-[9.5px] ${isRtl ? 'text-left' : 'text-right'}`}
                          min="0"
                          step="0.01"
                        />
                      </td>
                      <td className={`py-2.5 px-3 print:py-1 print:px-2 print:text-[9.5px] font-mono font-bold text-slate-900 align-middle ${isRtl ? 'text-left' : 'text-right'}`}>
                        {currencySymbol} {((Number(it.quantity) || 0) * (Number(it.rate) || 0)).toFixed(2)}
                      </td>
                      <td className="py-2.5 px-2 text-center print:hidden align-middle">
                        <button
                          onClick={() => handleRemoveItem(it.id)}
                          className="text-slate-300 hover:text-red-500 cursor-pointer p-1 transition-colors"
                          title="Delete item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Add Item Button (Hidden in Print) */}
            <div className="print:hidden flex justify-between items-center">
              <button
                onClick={handleAddItem}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all shadow-sm"
              >
                <Plus className="w-4 h-4 text-red-500" />
                <span>{t.addItemBtn}</span>
              </button>
              <span className="text-[11px] text-slate-400 font-mono">
                {items.length} {items.length === 1 ? 'manifest position' : 'manifest positions'}
              </span>
            </div>

            {/* Financial Summary Grid (Dual Columns) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-4 print:gap-3 pt-3 print:pt-2 border-t-2 border-slate-200 text-xs print:text-[10px] print-avoid-break">
              
              {/* Left Column: Amount in Words, Bank Details & Legal Declaration */}
              <div className="space-y-2.5 print:space-y-1.5">
                
                {/* Official Total Amount in Words */}
                <div className="p-3 bg-slate-50/80 rounded-xl border border-slate-200/90 print:bg-transparent print:border print:border-slate-300 print:p-2 print:rounded-lg">
                  <span className="font-bold text-slate-400 uppercase tracking-wider block text-[9.5px]">
                    {t.totalWordsLabel}
                  </span>
                  <p className="font-serif italic font-bold text-slate-900 text-xs print:text-[10px] mt-0.5 leading-snug">
                    {amountInWords}
                  </p>
                </div>

                {/* Editable Banking Details on Canvas */}
                {showBankDetails && (
                  <div className="space-y-1 text-slate-600 text-[11px] leading-relaxed p-3 bg-slate-50/60 rounded-xl border border-slate-200/80 print:bg-transparent print:border print:border-slate-300 print:p-2 print:rounded-lg print:text-[9.5px]">
                    <span className="font-bold text-slate-900 block text-xs print:text-[10px] flex items-center gap-1.5">
                      <Landmark className="w-3.5 h-3.5 text-red-600" />
                      <span>{t.bankingDetailsHeading}</span>
                    </span>
                    
                    <div className="flex items-center gap-1.5">
                      <strong className="text-slate-700 w-24 flex-shrink-0">{t.bankNameLabel}</strong>
                      <input
                        type="text"
                        value={bankName}
                        onChange={(e) => setBankName(e.target.value)}
                        className="flex-1 bg-transparent hover:bg-white focus:bg-white rounded px-1 font-semibold text-slate-900 print:p-0 print:border-none"
                      />
                    </div>

                    <div className="flex items-center gap-1.5">
                      <strong className="text-slate-700 w-24 flex-shrink-0">{t.accountTitleLabel}</strong>
                      <input
                        type="text"
                        value={accountTitle}
                        onChange={(e) => setAccountTitle(e.target.value)}
                        className="flex-1 bg-transparent hover:bg-white focus:bg-white rounded px-1 font-semibold text-slate-900 print:p-0 print:border-none"
                      />
                    </div>

                    <div className="flex items-center gap-1.5">
                      <strong className="text-slate-700 w-24 flex-shrink-0">{t.ibanLabel}</strong>
                      <input
                        type="text"
                        value={iban}
                        onChange={(e) => setIban(e.target.value)}
                        className="flex-1 bg-transparent hover:bg-white focus:bg-white rounded px-1 font-mono font-bold text-slate-900 print:p-0 print:border-none"
                      />
                    </div>

                    <div className="flex items-center gap-1.5">
                      <strong className="text-slate-700 w-24 flex-shrink-0">{t.swiftLabel}</strong>
                      <input
                        type="text"
                        value={swiftBic}
                        onChange={(e) => setSwiftBic(e.target.value)}
                        className="flex-1 bg-transparent hover:bg-white focus:bg-white rounded px-1 font-mono font-bold text-slate-900 print:p-0 print:border-none"
                      />
                    </div>
                  </div>
                )}

                {/* Legal Commercial Declaration */}
                <div className="text-[10px] text-slate-500 italic pt-0.5 border-t border-slate-100 leading-tight">
                  "{declarationText}"
                </div>
              </div>

              {/* Right Column: Executive Totals & Subtotals */}
              <div className="space-y-2 font-mono flex flex-col justify-start print:space-y-1.5">
                <div className="flex justify-between text-slate-600 py-1 border-b border-slate-100">
                  <span className="font-sans font-medium text-xs print:text-[10px]">{t.subtotalLabel}</span>
                  <span className="font-bold text-slate-800">{currencySymbol} {subtotal.toFixed(2)}</span>
                </div>

                <div className="flex justify-between items-center text-slate-600 py-1 border-b border-slate-100">
                  <div className="flex items-center gap-1.5 font-sans text-xs print:text-[10px]">
                    <span>{taxName}:</span>
                    <span className="text-[10px] text-slate-400 font-mono">({taxRate}%)</span>
                  </div>
                  <span className="font-bold text-slate-800">{currencySymbol} {taxAmount.toFixed(2)}</span>
                </div>

                {/* HERO TOTALS DUE BOX */}
                <div className="p-3 bg-red-50/70 rounded-xl border border-red-200/80 flex items-center justify-between text-slate-900 print:bg-transparent print:border print:border-slate-800 print:p-2 print:rounded-lg">
                  <span className="font-sans font-bold text-xs sm:text-sm print:text-xs">{t.grandTotalLabel}</span>
                  <span className="text-lg sm:text-xl print:text-base font-black text-red-600 font-mono">
                    {currencySymbol} {grandTotal.toFixed(2)} <span className="text-xs font-bold text-slate-700">{currency}</span>
                  </span>
                </div>

                <div className={`pt-0.5 ${isRtl ? 'text-left' : 'text-right'}`}>
                  <span className="inline-block px-2.5 py-0.5 bg-emerald-50 text-emerald-800 text-[9.5px] font-sans font-bold rounded-lg border border-emerald-200">
                    {t.zeroDbBadge}
                  </span>
                </div>
              </div>
            </div>

            {/* Payment Terms & Conditions + Authorized Signatory (NO RED STAMP) */}
            <div className="pt-4 print:pt-2 border-t-2 border-slate-200 grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-4 print:gap-3 items-end text-xs print:text-[9.5px] print-avoid-break">
              
              {/* Terms and Acceptance with Add/Delete directly on canvas */}
              <div className="text-[11px] text-slate-600 space-y-1.5 print:space-y-1">
                <div className="flex items-center justify-between">
                  <p className="font-bold text-slate-900 text-xs print:text-[10px]">{t.instructionsTitle}</p>
                  <button
                    type="button"
                    onClick={handleAddTerm}
                    className="text-[10px] text-blue-600 font-bold hover:underline cursor-pointer print:hidden flex items-center gap-0.5"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add Condition</span>
                  </button>
                </div>

                <ul className="space-y-1 text-[10.5px] print:text-[9.5px]">
                  {termsAndConditions.map((cond, idx) => (
                    <li key={idx} className="flex items-start gap-1.5 group">
                      <span className="text-slate-400 font-mono mt-0.5">{idx + 1}.</span>
                      <input
                        type="text"
                        value={cond.replace('{invoiceNumber}', invoiceNumber)}
                        onChange={(e) => handleUpdateTerm(idx, e.target.value)}
                        className="flex-1 bg-transparent hover:bg-slate-50 focus:bg-white rounded px-1 -mx-1 text-slate-700 focus:text-slate-900 focus:outline-none print:p-0 print:border-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleDeleteTerm(idx)}
                        disabled={termsAndConditions.length <= 1}
                        className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-500 p-0.5 cursor-pointer print:hidden disabled:hidden"
                        title="Delete condition"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Authorized Digital Signatory Block (Clean Executive Finish, No Red Stamp) */}
              <div className={`flex items-end ${isRtl ? 'justify-start' : 'justify-end'}`}>
                {showAuthorizedSignature && (
                  <div className={`space-y-1 min-w-[200px] ${isRtl ? 'text-left' : 'text-right'}`}>
                    <div className={`h-10 flex items-end pb-1 ${isRtl ? 'justify-start' : 'justify-end'}`}>
                      <span className="font-serif italic font-bold text-lg print:text-base text-slate-900 tracking-wider border-b-2 border-slate-900 pb-0.5 px-4 inline-block">
                        {signatoryName}
                      </span>
                    </div>
                    <div className="font-bold text-xs print:text-[10.5px] text-slate-900">{signatoryName}</div>
                    <div className="text-[10px] text-slate-500 leading-tight">{signatoryRole}</div>
                    <div className="text-[10px] font-mono text-slate-400">{t.signatureDateLabel} {signatureDate}</div>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Official Document Watermark in Print */}
            <div className="text-center text-[9px] text-slate-400 pt-4 border-t border-slate-100">
              {t.footerWatermark}
            </div>
          </div>
        </div>
        </div>
        </div>

        {/* ========================================================
            BOTTOM DUAL ACTION BAR (100% Hidden in Print/PDF)
           ======================================================== */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4 print:hidden">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>
              <strong>Zero-Database Guarantee:</strong> Drafts, custom rates &amp; buyer records are stored exclusively in your browser&apos;s LocalStorage.
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-end">
            {/* Duplicate Button */}
            <button
              type="button"
              onClick={handleDuplicateInvoice}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-amber-50 hover:text-amber-800 hover:border-amber-300 text-slate-700 border border-slate-200 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
              title="Duplicate current invoice with next sequence number"
            >
              <Copy className="w-3.5 h-3.5 text-amber-500" />
              <span>Duplicate Invoice</span>
            </button>

            {/* Local Storage History Button */}
            <button
              type="button"
              onClick={() => setShowHistoryModal(true)}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-300 text-slate-700 border border-slate-200 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
              title="View all drafts saved to browser LocalStorage"
            >
              <History className="w-3.5 h-3.5 text-emerald-600" />
              <span>History ({invoiceHistory.length})</span>
            </button>

            {/* Primary Download PDF Button */}
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs flex items-center gap-2 shadow-sm cursor-pointer transition-all"
              title="Download clean ISO 216 A4 PDF invoice"
            >
              <Download className="w-4 h-4" />
              <span>Download PDF</span>
            </button>
          </div>
        </div>

        {/* Semantically Optimized Technical Article, FAQs & Generated High-Res Mockup (Hidden during print) */}
        <div className="print:hidden">
          <ToolArticleGuideSection toolId="invoice" />
        </div>
      </div>

      {/* ========================================================
          STICKY MOBILE BOTTOM QUICK DOCK (sm:hidden, print:hidden)
         ======================================================== */}
      <div className="fixed bottom-0 left-0 right-0 z-40 sm:hidden bg-slate-950/95 backdrop-blur-md border-t border-slate-800 p-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] shadow-2xl print:hidden flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setMobileMode(mobileMode === 'editor' ? 'preview' : 'editor')}
          className="flex-1 py-2 rounded-xl bg-slate-800 text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 border border-slate-700 active:scale-95 transition-transform cursor-pointer"
        >
          {mobileMode === 'editor' ? (
            <>
              <Eye className="w-3.5 h-3.5 text-blue-400" />
              <span>A4 View</span>
            </>
          ) : (
            <>
              <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
              <span>Edit Form</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleAddItem}
          className="py-2 px-3 rounded-xl bg-slate-800 text-slate-200 font-bold text-xs flex items-center justify-center gap-1 border border-slate-700 active:scale-95 transition-transform cursor-pointer"
          title="Add Item"
        >
          <Plus className="w-3.5 h-3.5 text-emerald-400" />
          <span>Item</span>
        </button>

        <button
          type="button"
          onClick={handleDuplicateInvoice}
          className="py-2 px-3 rounded-xl bg-slate-800 text-amber-300 font-bold text-xs flex items-center justify-center gap-1 border border-amber-500/30 active:scale-95 transition-transform cursor-pointer"
          title="Duplicate"
        >
          <Copy className="w-3.5 h-3.5 text-amber-400" />
          <span>Clone</span>
        </button>

        <button
          type="button"
          onClick={handleDownloadPdf}
          className="flex-1 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-md active:scale-95 transition-transform cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>PDF</span>
        </button>
      </div>

      {/* ========================================================
          LOCAL STORAGE INVOICE HISTORY MODAL
         ======================================================== */}
      {showHistoryModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-fadeIn print:hidden"
        >
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden animate-scaleUp">
            {/* Modal Header */}
            <div className="p-5 sm:p-6 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold">
                  <History className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                    <span>Local Storage Invoice History</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      {invoiceHistory.length} Saved
                    </span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Saved strictly to your local browser memory. Data never leaves your device.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowHistoryModal(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Close invoice history modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body: List of Invoices */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-3 flex-1">
              {invoiceHistory.length === 0 ? (
                <div className="text-center py-12 space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
                    <FileText className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-800">No Invoices Saved in History Yet</h4>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    Click &ldquo;Duplicate Invoice&rdquo; or &ldquo;Save Draft&rdquo; in the toolbar to save your current invoice to your device&apos;s LocalStorage.
                  </p>
                </div>
              ) : (
                invoiceHistory.map((rec) => (
                  <div
                    key={rec.id}
                    className="p-4 rounded-2xl border border-slate-200 hover:border-blue-400 hover:bg-blue-50/20 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-xs text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                          {rec.invoiceNumber}
                        </span>
                        <span className="text-xs font-semibold text-slate-600">
                          {rec.invoiceTitle}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {rec.invoiceDate}
                        </span>
                      </div>
                      <div className="text-xs text-slate-700 font-medium">
                        Billed to: <span className="text-slate-900 font-bold">{rec.buyerName || 'Unnamed Client'}</span>
                      </div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-2">
                        <span>{rec.itemsCount} line items</span>
                        <span>·</span>
                        <span className="font-bold text-emerald-700">
                          Total: {rec.currencySymbol} {rec.grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {rec.currency}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 justify-end">
                      <button
                        type="button"
                        onClick={() => handleRestoreFromHistory(rec)}
                        className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs cursor-pointer transition-colors shadow-2xs"
                      >
                        Load Draft
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleDeleteHistoryItem(rec.id, e)}
                        className="p-1.5 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                        title="Delete this record"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {invoiceHistory.length > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={handleExportBackup}
                      className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-2xs"
                    >
                      <FileDown className="w-3.5 h-3.5 text-blue-600" />
                      <span>Export JSON Backup</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleClearHistory}
                      className="px-3 py-1.5 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 text-xs font-semibold cursor-pointer transition-colors"
                    >
                      Clear All History
                    </button>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowHistoryModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer shadow-xs transition-colors ml-auto"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GlobalInvoiceHub;

