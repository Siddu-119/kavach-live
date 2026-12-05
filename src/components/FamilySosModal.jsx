import { useState } from 'react';
import { Check, Copy, ExternalLink, MessageCircle, ShieldCheck, X } from 'lucide-react';
import { buildWhatsAppUrl } from '../utils/whatsappUtils';

export default function FamilySosModal({ isOpen, onClose, initialMessage }) {
  const [message, setMessage] = useState(initialMessage || '');
  const [familyPhone, setFamilyPhone] = useState('');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const whatsappUrl = buildWhatsAppUrl(message, familyPhone);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const handleConfirmOpenWhatsApp = () => {
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="family-sos-title"
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border-2 border-emerald-500/40 bg-white p-5 shadow-2xl dark:bg-navy-900 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
              <MessageCircle className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h2 id="family-sos-title" className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
                Confirm Family SOS WhatsApp Alert
              </h2>
              <p className="text-base text-slate-600 dark:text-slate-300">
                Review your message before opening WhatsApp. Nothing is sent until you confirm.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Family SOS confirmation"
            className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-navy-800"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="family-phone-input"
              className="block text-base font-bold text-slate-900 dark:text-white"
            >
              Family Member&apos;s Phone Number (Optional)
            </label>
            <input
              id="family-phone-input"
              type="tel"
              value={familyPhone}
              onChange={(e) => setFamilyPhone(e.target.value)}
              placeholder="e.g. 9876543210 (leave blank to pick a contact inside WhatsApp)"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-lg text-slate-900 placeholder:text-slate-400 dark:border-navy-700 dark:bg-navy-950 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="family-sos-message"
              className="block text-base font-bold text-slate-900 dark:text-white"
            >
              Emergency Message to Send
            </label>
            <textarea
              id="family-sos-message"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="mt-1.5 w-full rounded-2xl border border-slate-300 bg-slate-50 p-3.5 text-lg leading-relaxed text-slate-900 dark:border-navy-700 dark:bg-navy-950 dark:text-white"
            />
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-sky-200 bg-sky-50 p-3.5 text-base text-sky-900 dark:border-sky-500/30 dark:bg-sky-950/30 dark:text-sky-200">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <p>
              Clicking <strong>Confirm &amp; Open WhatsApp</strong> opens WhatsApp with this message ready—just tap
              Send in WhatsApp to alert your family.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[52px] items-center gap-2 rounded-xl border border-slate-300 bg-slate-100 px-5 py-2.5 text-base font-bold text-slate-800 hover:bg-slate-200 dark:border-navy-700 dark:bg-navy-800 dark:text-slate-100"
            >
              {copied ? <Check className="h-5 w-5 text-emerald-600" /> : <Copy className="h-5 w-5" />}
              <span>{copied ? 'Copied Message' : 'Copy Text'}</span>
            </button>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[52px] rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-base font-bold text-slate-700 hover:bg-slate-100 dark:border-navy-700 dark:bg-navy-800 dark:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!message.trim()}
                onClick={handleConfirmOpenWhatsApp}
                className="inline-flex min-h-[52px] items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-lg font-extrabold text-white shadow-lg hover:bg-emerald-700 disabled:opacity-50"
              >
                <ExternalLink className="h-5 w-5" aria-hidden="true" />
                <span>Confirm &amp; Open WhatsApp</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
