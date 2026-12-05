/**
 * Normalizes an optional Indian or international phone number for WhatsApp wa.me links.
 * Returns empty string when omitted so WhatsApp opens the contact picker directly.
 */
export function normalizeWhatsAppPhone(rawPhone) {
  if (typeof rawPhone !== 'string') return '';
  const digits = rawPhone.replace(/\D/g, '');
  if (!digits) return '';
  // If user entered a 10-digit Indian mobile number, prepend India country code 91
  if (digits.length === 10) {
    return `91${digits}`;
  }
  return digits;
}

export function buildWhatsAppUrl(message, rawPhone = '') {
  const cleanMessage = typeof message === 'string' ? message.trim() : '';
  const encodedText = encodeURIComponent(cleanMessage);
  const phone = normalizeWhatsAppPhone(rawPhone);

  if (phone) {
    return `https://wa.me/${phone}?text=${encodedText}`;
  }
  return `https://wa.me/?text=${encodedText}`;
}
