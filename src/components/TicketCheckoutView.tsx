import { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Smartphone,
  CreditCard,
  Wallet,
  Lock,
  CheckCircle2,
  X,
  AlertCircle,
} from 'lucide-react';
import {
  AttendeeInfo,
  Concert,
  PaymentMethodId,
  PurchasedTicket,
  TicketReservation,
} from '../types/ticket';
import { PAYMENT_METHODS } from '../data/concerts';
import { formatCountdown, formatNTD } from '../utils/format';

interface TicketCheckoutViewProps {
  concert: Concert;
  reservation: TicketReservation;
  onBack: () => void;
  onRestartHold: () => void;
  onCompletePayment: (
    attendees: AttendeeInfo[],
    paymentMethod: PaymentMethodId
  ) => PurchasedTicket;
  onViewTicket: (ticketId: string) => void;
}

const DEFAULT_FIRST_ATTENDEE: AttendeeInfo = {
  name: '林語晴',
  idNumber: 'A223456789',
  phone: '0912-345-678',
};

export function TicketCheckoutView({
  concert,
  reservation,
  onBack,
  onRestartHold,
  onCompletePayment,
  onViewTicket,
}: TicketCheckoutViewProps) {
  const [secondsLeft, setSecondsLeft] = useState<number>(() =>
    Math.max(0, Math.floor((reservation.expiresAt - Date.now()) / 1000))
  );
  const [attendees, setAttendees] = useState<AttendeeInfo[]>(() =>
    Array.from({ length: reservation.quantity }, (_, i) =>
      i === 0
        ? { ...DEFAULT_FIRST_ATTENDEE }
        : { name: '', idNumber: '', phone: '' }
    )
  );
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethodId>('apple-pay');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [createdTicket, setCreatedTicket] = useState<PurchasedTicket | null>(
    null
  );

  useEffect(() => {
    const tick = () => {
      const remaining = Math.max(
        0,
        Math.floor((reservation.expiresAt - Date.now()) / 1000)
      );
      setSecondsLeft(remaining);
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [reservation.expiresAt]);

  const isExpired = secondsLeft <= 0 && !createdTicket;

  const updateAttendee = (
    index: number,
    field: keyof AttendeeInfo,
    value: string
  ) => {
    setAttendees((prev) =>
      prev.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      )
    );
    if (validationError) setValidationError(null);
  };

  const handleSubmit = () => {
    if (isExpired) {
      setValidationError('保留時間已逾期，請返回重新選票鎖定。');
      return;
    }

    for (let i = 0; i < attendees.length; i += 1) {
      const person = attendees[i];
      if (!person.name.trim()) {
        setValidationError(`請填寫票券 ${i + 1} 的入場人姓名。`);
        return;
      }
      if (person.idNumber.trim().length < 6) {
        setValidationError(`請填寫票券 ${i + 1} 的有效身分證字號或護照號碼。`);
        return;
      }
      if (person.phone.trim().length < 8) {
        setValidationError(`請填寫票券 ${i + 1} 的聯絡手機號碼。`);
        return;
      }
    }

    const sanitized = attendees.map((a) => ({
      name: a.name.trim(),
      idNumber: a.idNumber.trim().toUpperCase(),
      phone: a.phone.trim(),
    }));

    const ticket = onCompletePayment(sanitized, paymentMethod);
    setCreatedTicket(ticket);
  };

  const renderPaymentIcon = (id: PaymentMethodId, selected: boolean) => {
    const cls = `w-5 h-5 shrink-0 ${
      selected ? 'text-light-primary' : 'text-light-on-surface-variant'
    }`;
    if (id === 'apple-pay') return <Smartphone className={cls} aria-hidden="true" />;
    if (id === 'credit-card') return <CreditCard className={cls} aria-hidden="true" />;
    return <Wallet className={cls} aria-hidden="true" />;
  };

  return (
    <div className="min-h-screen bg-light-surface flex flex-col pb-28 lg:pb-14">
      {/* Contextual Header */}
      <header className="sticky top-0 z-20 bg-light-surface/95 backdrop-blur-sm border-b border-light-outline-variant">
        <div className="max-w-5xl mx-auto px-5 lg:px-8 h-14 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            aria-label="返回上一頁"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface transition-colors hover:bg-light-surface-container-low focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          </button>

          <span className="font-title text-base font-semibold text-light-on-surface truncate">
            確認訂單與付款
          </span>

          <span
            aria-label={`保留剩餘時間 ${formatCountdown(secondsLeft)}`}
            className={`font-mono text-xs font-bold tabular-nums px-2.5 py-1 rounded-full whitespace-nowrap shrink-0 ${
              secondsLeft <= 60
                ? 'bg-light-error-container text-light-on-error-container'
                : 'bg-light-surface-variant text-light-on-surface-variant'
            }`}
          >
            {formatCountdown(secondsLeft)}
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl w-full mx-auto px-5 lg:px-8 pt-5 lg:pt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left Column: Forms */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Expired Alert */}
          {isExpired && (
            <div className="rounded-[12px] bg-light-error-container border border-light-error/30 p-4 flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <AlertCircle
                  className="w-5 h-5 text-light-error shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="flex flex-col gap-1">
                  <p className="text-sm font-semibold text-light-on-error-container">
                    保留時限已結束
                  </p>
                  <p className="text-xs text-light-on-error-container/90">
                    請重新鎖定座位保留 10 分鐘後再完成結帳。
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onRestartHold}
                className="shrink-0 px-3 py-1.5 rounded-[8px] bg-light-error text-light-on-error text-xs font-semibold hover:opacity-90"
              >
                重新保留
              </button>
            </div>
          )}

          {/* Mobile Order Summary Card */}
          <article className="lg:hidden w-full rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col gap-3">
            <div className="flex flex-col gap-1">
              <h1 className="font-title text-lg font-semibold text-light-on-surface">
                {concert.title}
              </h1>
              <p className="text-sm text-light-on-surface-variant tabular-nums">
                {concert.dateShort} · {concert.venueShort}
              </p>
            </div>
            <div className="border-t border-light-outline-variant pt-3 flex items-center justify-between gap-3">
              <span className="text-sm text-light-on-surface tabular-nums">
                {reservation.tierName} × {reservation.quantity} 張
              </span>
              <span className="font-mono text-lg font-bold text-light-primary tabular-nums whitespace-nowrap">
                {formatNTD(reservation.totalPrice)}
              </span>
            </div>
          </article>

          {/* Real-Name Attendee Forms */}
          <section
            className="flex flex-col gap-3"
            aria-labelledby="attendee-heading"
          >
            <div className="flex items-baseline justify-between gap-2">
              <h2
                id="attendee-heading"
                className="font-headline text-xl font-bold text-light-on-surface"
              >
                實名制入場資料
              </h2>
              <span className="text-xs font-medium text-light-on-surface-variant tabular-nums">
                共 {attendees.length} 張票券
              </span>
            </div>

            <div className="flex flex-col gap-4">
              {attendees.map((person, index) => (
                <div
                  key={index}
                  className="rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant p-4 lg:p-5 flex flex-col gap-4"
                >
                  {attendees.length > 1 && (
                    <div className="text-xs font-semibold text-light-primary border-b border-light-outline-variant pb-2">
                      票券 {index + 1}
                    </div>
                  )}

                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-medium text-light-on-surface-variant">
                      入場人姓名（需與證件相符）
                    </span>
                    <input
                      type="text"
                      value={person.name}
                      onChange={(e) =>
                        updateAttendee(index, 'name', e.target.value)
                      }
                      placeholder="請輸入真實姓名"
                      className="w-full rounded-[10px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 text-sm text-light-on-surface focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-medium text-light-on-surface-variant">
                      身分證字號 / 護照號碼
                    </span>
                    <input
                      type="text"
                      value={person.idNumber}
                      onChange={(e) =>
                        updateAttendee(index, 'idNumber', e.target.value)
                      }
                      placeholder="例：A123456789"
                      className="w-full rounded-[10px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 font-mono text-sm text-light-on-surface tabular-nums focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-medium text-light-on-surface-variant">
                      聯絡手機
                    </span>
                    <input
                      type="tel"
                      value={person.phone}
                      onChange={(e) =>
                        updateAttendee(index, 'phone', e.target.value)
                      }
                      placeholder="例：0912-345-678"
                      className="w-full rounded-[10px] bg-light-surface-container-low border border-light-outline-variant px-3.5 py-2.5 font-mono text-sm text-light-on-surface tabular-nums focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                    />
                  </label>
                </div>
              ))}
            </div>
          </section>

          {/* Payment Methods */}
          <section
            className="flex flex-col gap-3"
            aria-labelledby="payment-heading"
          >
            <h2
              id="payment-heading"
              className="font-headline text-xl font-bold text-light-on-surface"
            >
              付款方式
            </h2>

            <div
              className="grid grid-cols-1 gap-2.5"
              role="radiogroup"
              aria-label="付款方式"
            >
              {PAYMENT_METHODS.map((method) => {
                const isSelected = paymentMethod === method.id;
                return (
                  <div
                    key={method.id}
                    role="radio"
                    aria-checked={isSelected}
                    tabIndex={0}
                    onClick={() => setPaymentMethod(method.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setPaymentMethod(method.id);
                      }
                    }}
                    className={`w-full rounded-[12px] bg-light-surface-container-lowest px-4 py-4 flex items-center justify-between gap-4 cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                      isSelected
                        ? 'border-2 border-light-primary'
                        : 'border border-light-outline-variant hover:bg-light-surface-container-low'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {renderPaymentIcon(method.id, isSelected)}
                      <span className="font-title text-base font-semibold text-light-on-surface truncate">
                        {method.title}
                      </span>
                    </div>
                    <span
                      className={`text-xs font-medium whitespace-nowrap shrink-0 ${
                        isSelected
                          ? 'text-light-primary'
                          : 'text-light-on-surface-variant'
                      }`}
                    >
                      {method.hint}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {validationError && (
            <div
              role="alert"
              className="rounded-[10px] bg-light-error-container text-light-on-error-container px-4 py-3 text-sm flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{validationError}</span>
            </div>
          )}
        </div>

        {/* Right Column: Desktop Sticky Order Summary */}
        <aside className="hidden lg:flex lg:col-span-5 flex-col gap-4 sticky top-20">
          <article className="w-full rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium text-light-on-surface-variant">
                訂單明細
              </span>
              <h1 className="font-title text-lg font-semibold text-light-on-surface leading-snug">
                {concert.title}
              </h1>
              <p className="text-sm text-light-on-surface-variant tabular-nums">
                {concert.dateFull} · {concert.venueShort}
              </p>
            </div>

            <div className="border-t border-light-outline-variant pt-4 flex flex-col gap-2 text-sm">
              <div className="flex items-center justify-between gap-2 text-light-on-surface-variant">
                <span>票價區域</span>
                <span className="text-light-on-surface font-medium">
                  {reservation.tierName}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 text-light-on-surface-variant">
                <span>單價 × 張數</span>
                <span className="font-mono text-light-on-surface tabular-nums">
                  {formatNTD(reservation.unitPrice)} × {reservation.quantity}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 text-light-on-surface-variant">
                <span>系統手續費</span>
                <span className="font-mono text-light-on-surface tabular-nums">
                  NT$ 0
                </span>
              </div>
            </div>

            <div className="border-t border-light-outline-variant pt-4 flex items-baseline justify-between gap-2">
              <span className="text-sm font-medium text-light-on-surface">
                應付總額
              </span>
              <span className="font-mono text-2xl font-bold text-light-primary tabular-nums">
                {formatNTD(reservation.totalPrice)}
              </span>
            </div>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={isExpired}
              className="w-full mt-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-[12px] bg-light-primary text-light-on-primary text-[15px] font-semibold transition-colors hover:bg-light-primary-container active:scale-[0.99] disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              <Lock className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>確認付款</span>
            </button>
          </article>
        </aside>
      </main>

      {/* Mobile Sticky Bottom Pay Dock */}
      <footer className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-light-surface-container-lowest border-t border-light-outline-variant px-5 py-3.5 flex items-center justify-between gap-4">
        <div className="flex flex-col">
          <span className="text-xs font-medium text-light-on-surface-variant">
            應付總額
          </span>
          <span className="font-mono text-lg font-bold text-light-primary tabular-nums">
            {formatNTD(reservation.totalPrice)}
          </span>
        </div>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={isExpired}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] rounded-[12px] bg-light-primary text-light-on-primary text-[15px] font-semibold transition-colors hover:bg-light-primary-container active:scale-[0.99] disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary whitespace-nowrap"
        >
          <Lock className="w-[18px] h-[18px]" aria-hidden="true" />
          <span>確認付款</span>
        </button>
      </footer>

      {/* Payment Success Sheet */}
      {createdTicket && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="success-sheet-title"
          className="fixed inset-0 z-40 bg-light-on-surface/40 backdrop-blur-[2px] flex items-end md:items-center justify-center p-0 md:p-4 animate-fade-in"
        >
          <div className="w-full max-w-md rounded-t-[20px] md:rounded-[16px] bg-light-surface-container-lowest p-6 flex flex-col gap-4 border border-light-outline-variant animate-sheet-up">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <CheckCircle2
                  className="w-6 h-6 text-light-secondary shrink-0"
                  aria-hidden="true"
                />
                <h2
                  id="success-sheet-title"
                  className="font-headline text-xl font-bold text-light-on-surface"
                >
                  購票成功
                </h2>
              </div>
              <button
                type="button"
                aria-label="關閉視窗"
                onClick={() => onViewTicket(createdTicket.id)}
                className="w-9 h-9 rounded-full bg-light-surface-container-low flex items-center justify-center text-light-on-surface hover:bg-light-surface-container transition-colors"
              >
                <X className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
            </div>

            <p className="text-sm leading-relaxed text-light-on-surface-variant text-pretty tabular-nums">
              已完成「{createdTicket.tierName}」{createdTicket.quantity}{' '}
              張實名制購票，電子票券 QR Code 已保存至您的票券夾（序號{' '}
              <span className="font-mono font-semibold text-light-on-surface">
                {createdTicket.serialCode}
              </span>
              ）。
            </p>

            <button
              type="button"
              onClick={() => onViewTicket(createdTicket.id)}
              className="w-full inline-flex items-center justify-center px-6 py-3.5 min-h-[48px] rounded-[12px] bg-light-primary text-light-on-primary text-[15px] font-semibold transition-colors hover:bg-light-primary-container active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              查看我的電子票券
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
