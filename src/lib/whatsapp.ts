import { OWNER_WHATSAPP, PLATFORM_NAME, COMMISSION_RATE } from './constants';

export function buildWhatsAppLink(
  phone: string | null | undefined,
  message: string
): string | null {
  if (!phone) return null;

  const digits = phone.replace(/[^0-9]/g, '');
  if (!digits) return null;

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildListingMessage(title: string, platform = PLATFORM_NAME): string {
  return `Hi, I'm interested in "${title}" listed on ${platform}. Is it still available?`;
}

const SELL_MESSAGE = `Hello, I want to list my academic materials for sale on ${PLATFORM_NAME}.

To register me as a seller, please use the same details as the online form:

*My Details*
1. Full Name:
2. Email Address:
3. Telephone Number:
4. WhatsApp Number:
5. Date of Birth (DD/MM/YYYY):
6. Previous School (optional):
7. Current School (optional):
8. Location (general area):

*My Material(s) — repeat for each item*
1. Title:
2. Material Type (Textbook / Academic Book / Pamphlet / Notes / Lab Manual / Question Paper / Other):
3. Condition (Like New / Good / Fair / Poor):
4. Author (optional):
5. Edition (optional):
6. Academic Level (Ordinary / Advanced):
7. Subject:
8. Delivery or Pickup (Pickup / Delivery / Both):
9. Expected Price (FCFA):
10. Photo Link (optional):

*Note:* A ${COMMISSION_RATE * 100}% commission is deducted from the sale price of each item.`;

export function buildSellingLink(): string {
  const digits = OWNER_WHATSAPP.replace(/[^0-9]/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(SELL_MESSAGE)}`;
}
