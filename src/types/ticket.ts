export type ConcertStatus = 'on-sale' | 'upcoming';

export type PaymentMethodId = 'apple-pay' | 'credit-card' | 'line-pay';

export type AppView =
  | 'home'
  | 'overview'
  | 'grab'
  | 'checkout'
  | 'ticket';

export interface TicketTier {
  id: string;
  name: string;
  shortName: string;
  price: number;
  remaining: number;
  zoneColor: string;
  zoneLabel: string;
}

export interface Concert {
  id: string;
  artist: string;
  title: string;
  tourLabel: string;
  status: ConcertStatus;
  dateShort: string;
  dateFull: string;
  doorsInfo: string;
  venue: string;
  venueShort: string;
  minPrice: number;
  maxPrice: number;
  priceListText: string;
  image: string;
  imageAlt: string;
  saleStartNote?: string;
  about: string[];
  rules: string[];
  tiers: TicketTier[];
}

export interface AttendeeInfo {
  name: string;
  idNumber: string;
  phone: string;
}

export interface TicketReservation {
  concertId: string;
  tierId: string;
  tierName: string;
  tierShortName: string;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
  expiresAt: number;
}

export interface PurchasedTicket {
  id: string;
  serialCode: string;
  concertId: string;
  concertTitle: string;
  dateLabel: string;
  venueShort: string;
  image: string;
  imageAlt: string;
  tierName: string;
  quantity: number;
  totalPrice: number;
  holderName: string;
  attendees: AttendeeInfo[];
  paymentMethod: PaymentMethodId;
  purchasedAt: number;
  qrPayload: string;
}
