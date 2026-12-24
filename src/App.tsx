import { useState, useEffect, useCallback } from 'react';
import {
  AppView,
  AttendeeInfo,
  Concert,
  PaymentMethodId,
  PurchasedTicket,
  TicketReservation,
  TicketTier,
} from './types/ticket';
import { DEFAULT_DEMO_TICKET, INITIAL_CONCERTS } from './data/concerts';
import { generateSerialCode, shareContent } from './utils/format';
import { ConcertHomeView } from './components/ConcertHomeView';
import { ConcertOverviewView } from './components/ConcertOverviewView';
import { ConcertTicketGrabView } from './components/ConcertTicketGrabView';
import { TicketCheckoutView } from './components/TicketCheckoutView';
import { ElectronicTicketView } from './components/ElectronicTicketView';
import { Toast } from './components/Toast';

const STORAGE_KEYS = {
  tickets: 'kazepass_tickets_v1',
  inventory: 'kazepass_inventory_v1',
  reminders: 'kazepass_reminders_v1',
};

const HOLD_DURATION_MS = 10 * 60 * 1000;

function loadStoredTickets(): PurchasedTicket[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.tickets);
    if (!raw) return [DEFAULT_DEMO_TICKET];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch {
    // Fallback to default pass
  }
  return [DEFAULT_DEMO_TICKET];
}

function loadStoredConcerts(): Concert[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.inventory);
    if (!raw) return INITIAL_CONCERTS;
    const inv: Record<string, number> = JSON.parse(raw);
    return INITIAL_CONCERTS.map((concert) => ({
      ...concert,
      tiers: concert.tiers.map((tier) =>
        typeof inv[tier.id] === 'number'
          ? { ...tier, remaining: Math.max(0, inv[tier.id]) }
          : tier
      ),
    }));
  } catch {
    return INITIAL_CONCERTS;
  }
}

function loadStoredReminders(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.reminders);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [concerts, setConcerts] = useState<Concert[]>(loadStoredConcerts);
  const [tickets, setTickets] = useState<PurchasedTicket[]>(loadStoredTickets);
  const [reminders, setReminders] = useState<string[]>(loadStoredReminders);

  const [selectedConcertId, setSelectedConcertId] = useState<string>(
    INITIAL_CONCERTS[0].id
  );
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(
    () => loadStoredTickets()[0]?.id ?? null
  );
  const [reservation, setReservation] = useState<TicketReservation | null>(null);
  const [ticketBackView, setTicketBackView] = useState<AppView>('home');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2400);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.tickets, JSON.stringify(tickets));
    } catch {
      // Ignore storage quota errors
    }
  }, [tickets]);

  useEffect(() => {
    try {
      const map: Record<string, number> = {};
      concerts.forEach((c) => {
        c.tiers.forEach((t) => {
          map[t.id] = t.remaining;
        });
      });
      window.localStorage.setItem(STORAGE_KEYS.inventory, JSON.stringify(map));
    } catch {
      // Ignore storage quota errors
    }
  }, [concerts]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.reminders,
        JSON.stringify(reminders)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [reminders]);

  const navigate = (nextView: AppView) => {
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const activeConcert =
    concerts.find((c) => c.id === selectedConcertId) ?? concerts[0];

  const handleSelectConcert = (concertId: string) => {
    setSelectedConcertId(concertId);
    navigate('overview');
  };

  const handleOpenTickets = (from: AppView) => {
    setTicketBackView(from);
    if (!selectedTicketId && tickets.length > 0) {
      setSelectedTicketId(tickets[0].id);
    }
    navigate('ticket');
  };

  const handleShareConcert = async (concert: Concert) => {
    const result = await shareContent({
      title: concert.title,
      text: `${concert.dateFull} · ${concert.venue} · ${concert.priceListText}`,
    });
    if (result === 'copied') showToast('已複製活動資訊');
    if (result === 'shared') showToast('已分享活動資訊');
  };

  const handleShareTicket = async (ticket: PurchasedTicket) => {
    const result = await shareContent({
      title: `${ticket.concertTitle} 電子票券`,
      text: `序號 ${ticket.serialCode} · ${ticket.tierName} · ${ticket.quantity} 張`,
    });
    if (result === 'copied') showToast('已複製票券資訊');
    if (result === 'shared') showToast('已分享票券資訊');
  };

  const handleToggleReminder = (concert: Concert) => {
    setReminders((prev) => {
      const exists = prev.includes(concert.id);
      showToast(
        exists
          ? `已取消「${concert.artist}」開賣提醒`
          : `已開啟「${concert.artist}」開賣提醒`
      );
      return exists ? prev.filter((id) => id !== concert.id) : [...prev, concert.id];
    });
  };

  const handleLockTickets = (tier: TicketTier, quantity: number) => {
    setReservation({
      concertId: activeConcert.id,
      tierId: tier.id,
      tierName: tier.name,
      tierShortName: tier.shortName,
      unitPrice: tier.price,
      quantity,
      totalPrice: tier.price * quantity,
      expiresAt: Date.now() + HOLD_DURATION_MS,
    });
    navigate('checkout');
  };

  const handleCompletePayment = (
    attendees: AttendeeInfo[],
    paymentMethod: PaymentMethodId
  ): PurchasedTicket => {
    const res = reservation!;
    const serialCode = generateSerialCode(activeConcert.dateShort);
    const holderName = attendees[0]?.name || '林語晴';
    const newTicket: PurchasedTicket = {
      id: `ticket-${Date.now()}`,
      serialCode,
      concertId: activeConcert.id,
      concertTitle: activeConcert.title,
      dateLabel: activeConcert.dateFull.replace(' 開演', ''),
      venueShort: activeConcert.venueShort,
      image: activeConcert.image,
      imageAlt: activeConcert.imageAlt,
      tierName: res.tierName,
      quantity: res.quantity,
      totalPrice: res.totalPrice,
      holderName,
      attendees,
      paymentMethod,
      purchasedAt: Date.now(),
      qrPayload: `KAZEPASS|${serialCode}|${activeConcert.id}|QTY:${res.quantity}|${holderName}`,
    };

    setConcerts((prev) =>
      prev.map((c) =>
        c.id !== res.concertId
          ? c
          : {
              ...c,
              tiers: c.tiers.map((t) =>
                t.id !== res.tierId
                  ? t
                  : { ...t, remaining: Math.max(0, t.remaining - res.quantity) }
              ),
            }
      )
    );
    setTickets((prev) => [newTicket, ...prev]);
    setSelectedTicketId(newTicket.id);
    return newTicket;
  };

  return (
    <>
      {view === 'home' && (
        <ConcertHomeView
          concerts={concerts}
          ticketCount={tickets.length}
          reminders={reminders}
          onSelectConcert={handleSelectConcert}
          onOpenTickets={() => handleOpenTickets('home')}
        />
      )}

      {view === 'overview' && (
        <ConcertOverviewView
          concert={activeConcert}
          isReminded={reminders.includes(activeConcert.id)}
          onBack={() => navigate('home')}
          onStartGrab={() => navigate('grab')}
          onToggleReminder={() => handleToggleReminder(activeConcert)}
          onShare={() => handleShareConcert(activeConcert)}
        />
      )}

      {view === 'grab' && (
        <ConcertTicketGrabView
          concert={activeConcert}
          onBack={() => navigate('overview')}
          onShare={() => handleShareConcert(activeConcert)}
          onLockTickets={handleLockTickets}
        />
      )}

      {view === 'checkout' && reservation && (
        <TicketCheckoutView
          concert={activeConcert}
          reservation={reservation}
          onBack={() => navigate('grab')}
          onRestartHold={() =>
            setReservation((prev) =>
              prev ? { ...prev, expiresAt: Date.now() + HOLD_DURATION_MS } : null
            )
          }
          onCompletePayment={handleCompletePayment}
          onViewTicket={(ticketId) => {
            setSelectedTicketId(ticketId);
            setReservation(null);
            setTicketBackView('home');
            navigate('ticket');
          }}
        />
      )}

      {view === 'ticket' && (
        <ElectronicTicketView
          tickets={tickets}
          selectedTicketId={selectedTicketId}
          onSelectTicket={setSelectedTicketId}
          onBack={() => navigate(ticketBackView)}
          onReturnToOverview={(concertId) => {
            setSelectedConcertId(concertId);
            navigate('overview');
          }}
          onShareTicket={handleShareTicket}
          onNotify={showToast}
        />
      )}

      <Toast message={toastMessage} />
    </>
  );
}
