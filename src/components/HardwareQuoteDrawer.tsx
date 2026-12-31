import React, { useState } from 'react';
import {
  ShoppingCart,
  X,
  Plus,
  Minus,
  Trash2,
  MessageSquare,
  Send,
  CheckCircle2,
} from 'lucide-react';
import { useHardwareCart } from '../contexts/HardwareCartContext';
import { COMPANY_INFO } from '../data/content';
import { saveQuoteToFirestore } from '../lib/leadsRepository';

export const HardwareQuoteDrawer: React.FC = () => {
  const { items, totalQty, estimatedSubtotal, isDrawerOpen, setDrawerOpen, updateQty, removeItem, clearCart } =
    useHardwareCart();
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [area, setArea] = useState('Sialkot');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  if (!isDrawerOpen && totalQty === 0) return null;

  const summaryLines = items.map(
    (item) => `• ${item.name} × ${item.quantity} (${item.priceLabel})`
  );

  const waHref = `https://wa.me/${COMPANY_INFO.contact.whatsapp}?text=${encodeURIComponent(
    `Assalam-o-Alaikum Evonix Technologies,\nI would like a bundle quote for the following hardware items:\n\n${summaryLines.join(
      '\n'
    )}${estimatedSubtotal > 0 ? `\n\nEst. Subtotal (Retail Ref): PKR ${estimatedSubtotal.toLocaleString()}` : ''}${
      customerName ? `\nName: ${customerName}` : ''
    }${phone ? `\nPhone: ${phone}` : ''}${area ? `\nArea: ${area}` : ''}`
  )}`;

  const handleSubmitBundleQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || items.length === 0) {
      setFormError('Please enter your name and WhatsApp / phone number.');
      return;
    }
    setSubmitting(true);
    setFormError(null);
    const refId = `EVX-HW-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    try {
      await saveQuoteToFirestore({
        referenceId: refId,
        fullName: customerName.trim(),
        phone: phone.trim(),
        serviceType: `Hardware Bundle Quote (${totalQty} items)`,
        locationArea: area.trim() || 'Sialkot',
        budget:
          estimatedSubtotal > 0
            ? `Est. PKR ${estimatedSubtotal.toLocaleString()}`
            : 'Volume Quote Requested',
        isHomeService: true,
        details: summaryLines.join('\n').slice(0, 1200),
        sourcePage: typeof window !== 'undefined' ? window.location.pathname : '/shop',
      });
      setSubmittedRef(refId);
    } catch {
      setFormError('Could not save online right now. Please tap WhatsApp Bundle Quote below.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Floating Cart Button */}
      {totalQty > 0 && !isDrawerOpen && (
        <button
          type="button"
          onClick={() => {
            setSubmittedRef(null);
            setDrawerOpen(true);
          }}
          className="fixed bottom-20 lg:bottom-6 left-4 lg:left-6 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-2xl border border-slate-700 cursor-pointer print:hidden"
        >
          <ShoppingCart className="w-4 h-4 text-red-400" />
          <span>Quote Cart ({totalQty})</span>
        </button>
      )}

      {/* Slide-over Drawer */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs print:hidden">
          <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-red-600" />
                <h3 className="text-base font-extrabold text-slate-900">
                  Hardware Quote Bundle ({totalQty})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close hardware quote cart"
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {submittedRef ? (
                <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-3 text-center">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                  <h4 className="text-base font-extrabold text-emerald-900">
                    Bundle Quote Saved!
                  </h4>
                  <p className="text-xs text-emerald-800">
                    Reference ID: <strong className="font-mono">{submittedRef}</strong>
                  </p>
                  <p className="text-xs text-slate-600">
                    You can also open WhatsApp to send this itemized list immediately to our Sialkot hardware desk.
                  </p>
                  <div className="flex flex-col gap-2 pt-2">
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center justify-center gap-2"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>Send on WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        clearCart();
                        setSubmittedRef(null);
                        setDrawerOpen(false);
                      }}
                      className="w-full py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                    >
                      Done &amp; Clear Cart
                    </button>
                  </div>
                </div>
              ) : items.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-12">
                  Your hardware quote cart is empty. Add POS terminals, printers, laptops, or SSDs to request a single bundle quote.
                </p>
              ) : (
                <>
                  <ul className="space-y-3">
                    {items.map((item) => (
                      <li
                        key={item.id}
                        className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="text-xs font-bold text-slate-900 line-clamp-2">{item.name}</div>
                          <div className="text-[11px] text-slate-500">{item.priceLabel}</div>
                          <div className="inline-flex items-center gap-1 pt-1">
                            <button
                              type="button"
                              onClick={() => updateQty(item.id, item.quantity - 1)}
                              className="w-6 h-6 rounded-md bg-white border border-slate-300 flex items-center justify-center text-slate-700 cursor-pointer"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2 text-xs font-mono font-bold text-slate-900">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQty(item.id, item.quantity + 1)}
                              className="w-6 h-6 rounded-md bg-white border border-slate-300 flex items-center justify-center text-slate-700 cursor-pointer"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </li>
                    ))}
                  </ul>

                  {estimatedSubtotal > 0 && (
                    <div className="p-3.5 rounded-xl bg-slate-900 text-white flex items-center justify-between text-xs">
                      <span className="text-slate-300">Estimated Retail Reference</span>
                      <span className="font-mono font-bold">
                        PKR {estimatedSubtotal.toLocaleString()}
                      </span>
                    </div>
                  )}

                  <form onSubmit={handleSubmitBundleQuote} className="space-y-2.5 pt-2 border-t border-slate-200">
                    <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                      Submit Bundle Quote Request
                    </h4>
                    {formError && (
                      <p className="text-[11px] text-red-600 bg-red-50 border border-red-200 p-2 rounded-lg">
                        {formError}
                      </p>
                    )}
                    <input
                      required
                      placeholder="Your Name / Company *"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-red-500"
                    />
                    <input
                      required
                      placeholder="WhatsApp / Phone Number *"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono focus:outline-none focus:border-red-500"
                    />
                    <input
                      placeholder="City / Industrial Area"
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:border-red-500"
                    />
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{submitting ? 'Saving Bundle Quote...' : 'Save Formal Bundle Quote'}</span>
                    </button>
                  </form>
                </>
              )}
            </div>

            {items.length > 0 && !submittedRef && (
              <div className="p-4 border-t border-slate-200 bg-slate-50 flex flex-col gap-2">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center justify-center gap-2"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Send Bundle on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-[11px] font-semibold text-slate-500 hover:text-red-600 cursor-pointer"
                >
                  Clear Cart
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
