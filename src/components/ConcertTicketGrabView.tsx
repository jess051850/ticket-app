import { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Share2,
  Calendar,
  MapPin,
  Minus,
  Plus,
  Building2,
  Ticket,
  CheckCircle2,
  X,
} from 'lucide-react';
import { Concert, TicketTier } from '../types/ticket';
import { VENUE_SEATING_IMAGE } from '../data/concerts';
import { AppImage } from './AppImage';
import { formatNTD } from '../utils/format';

interface ConcertTicketGrabViewProps {
  concert: Concert;
  onBack: () => void;
  onShare: () => void;
  onLockTickets: (tier: TicketTier, quantity: number) => void;
}

export function ConcertTicketGrabView({
  concert,
  onBack,
  onShare,
  onLockTickets,
}: ConcertTicketGrabViewProps) {
  const firstAvailable =
    concert.tiers.find((t) => t.remaining > 0) ?? concert.tiers[0];
  const [selectedTierId, setSelectedTierId] = useState<string>(firstAvailable.id);
  const [quantity, setQuantity] = useState<number>(1);
  const [mapExpandedMobile, setMapExpandedMobile] = useState<boolean>(false);
  const [showHoldSheet, setShowHoldSheet] = useState<boolean>(false);

  const selectedTier =
    concert.tiers.find((t) => t.id === selectedTierId) ?? firstAvailable;
  const maxAllowed = Math.min(4, Math.max(0, selectedTier.remaining));
  const totalPrice = selectedTier.price * quantity;

  useEffect(() => {
    if (quantity > maxAllowed && maxAllowed > 0) {
      setQuantity(maxAllowed);
    }
  }, [maxAllowed, quantity]);

  const handleSelectTier = (tier: TicketTier) => {
    if (tier.remaining <= 0) return;
    setSelectedTierId(tier.id);
    if (quantity > Math.min(4, tier.remaining)) {
      setQuantity(Math.min(4, tier.remaining));
    }
  };

  const handleConfirmSheet = () => {
    setShowHoldSheet(false);
    onLockTickets(selectedTier, quantity);
  };

  return (
    <div className="min-h-screen bg-light-surface flex flex-col pb-28 lg:pb-12">
      {/* Contextual Header */}
      <header className="sticky top-0 z-20 bg-light-surface/95 backdrop-blur-sm border-b border-light-outline-variant">
        <div className="max-w-6xl mx-auto px-5 lg:px-8 h-14 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            aria-label="返回上一頁"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface transition-colors hover:bg-light-surface-container-low focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          </button>

          <span className="font-title text-base font-semibold text-light-on-surface truncate">
            演唱會購票
          </span>

          <button
            type="button"
            onClick={onShare}
            aria-label="分享活動"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface transition-colors hover:bg-light-surface-container-low focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
          >
            <Share2 className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl w-full mx-auto px-5 lg:px-8 pt-5 lg:pt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left Column: Event Summary + Venue Seating Map on desktop */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <section className="flex flex-col gap-3">
            <div className="w-full overflow-hidden rounded-[12px] bg-light-surface-container">
              <AppImage
                src={concert.image}
                alt={concert.imageAlt}
                className="w-full aspect-[16/10] object-cover"
              />
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-light-on-secondary-container">
                  熱賣中
                </span>
                <span className="font-mono font-bold text-light-on-surface-variant tabular-nums">
                  限購 4 張
                </span>
              </div>

              <h1 className="font-display text-2xl lg:text-[26px] font-bold leading-snug text-light-on-surface text-balance">
                {concert.title}
              </h1>

              <div className="flex flex-col gap-1.5 text-sm text-light-on-surface-variant">
                <div className="flex items-center gap-2">
                  <Calendar
                    className="w-4 h-4 text-light-primary shrink-0"
                    aria-hidden="true"
                  />
                  <span className="tabular-nums">{concert.dateFull}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin
                    className="w-4 h-4 text-light-primary shrink-0"
                    aria-hidden="true"
                  />
                  <span>{concert.venue}</span>
                </div>
              </div>
            </div>
          </section>

          {/* Desktop Seating Map (always visible on lg) */}
          <article className="hidden lg:flex w-full rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant p-5 flex-col gap-3">
            <header className="flex items-center gap-2">
              <Building2
                className="w-5 h-5 text-light-primary shrink-0"
                aria-hidden="true"
              />
              <h2 className="font-title text-base font-semibold text-light-on-surface">
                場館座位分區圖
              </h2>
            </header>
            <div className="overflow-hidden rounded-[8px] border border-light-outline-variant bg-light-surface">
              <AppImage
                src={VENUE_SEATING_IMAGE}
                alt="場館座位分區示意圖"
                className="w-full aspect-[16/9] object-cover"
              />
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              {concert.tiers.map((tier) => {
                const isActive = tier.id === selectedTierId;
                const isSoldOut = tier.remaining <= 0;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    disabled={isSoldOut}
                    onClick={() => handleSelectTier(tier)}
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-[8px] text-left text-xs transition-colors ${
                      isActive
                        ? 'bg-light-surface-variant text-light-on-surface font-semibold'
                        : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                    } ${isSoldOut ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <span
                      className="w-3 h-3 rounded-sm shrink-0 border border-black/10"
                      style={{ backgroundColor: tier.zoneColor }}
                      aria-hidden="true"
                    />
                    <span className="truncate">{tier.shortName}</span>
                  </button>
                );
              })}
            </div>
          </article>
        </div>

        {/* Right Column: Ticket Tier Selection + Quantity + Desktop Action */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          {/* Ticket Tiers */}
          <section className="flex flex-col gap-3" aria-labelledby="tier-heading">
            <div className="flex items-baseline justify-between gap-2">
              <h2
                id="tier-heading"
                className="font-headline text-xl font-bold text-light-on-surface"
              >
                選擇票價區域
              </h2>
              <span className="text-xs font-medium text-light-on-surface-variant tabular-nums">
                {formatNTD(concert.minPrice)} – {formatNTD(concert.maxPrice)}
              </span>
            </div>

            <div
              className="grid grid-cols-1 gap-3"
              role="radiogroup"
              aria-label="演唱會票價區域"
            >
              {concert.tiers.map((tier) => {
                const isSoldOut = tier.remaining <= 0;
                const isSelected = tier.id === selectedTierId && !isSoldOut;
                const isLowStock = tier.remaining > 0 && tier.remaining <= 20;

                return (
                  <div
                    key={tier.id}
                    role="radio"
                    aria-checked={isSelected}
                    aria-disabled={isSoldOut}
                    tabIndex={isSoldOut ? -1 : 0}
                    onClick={() => handleSelectTier(tier)}
                    onKeyDown={(e) => {
                      if (!isSoldOut && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        handleSelectTier(tier);
                      }
                    }}
                    className={`w-full rounded-[12px] bg-light-surface-container-lowest px-4 py-4 flex items-center justify-between gap-4 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                      isSoldOut
                        ? 'border border-light-outline-variant cursor-not-allowed opacity-70'
                        : isSelected
                          ? 'border-2 border-light-primary cursor-pointer'
                          : 'border border-light-outline-variant hover:bg-light-surface-container-low cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="w-3 h-3 rounded-sm shrink-0 border border-black/10"
                        style={{ backgroundColor: tier.zoneColor }}
                        aria-hidden="true"
                      />
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <h3
                          className={`font-title text-base font-semibold truncate ${
                            isSoldOut
                              ? 'text-light-on-surface-variant'
                              : 'text-light-on-surface'
                          }`}
                        >
                          {tier.name}
                        </h3>
                        <p
                          className={`text-sm tabular-nums ${
                            isSoldOut
                              ? 'text-light-on-surface-variant'
                              : isLowStock
                                ? 'text-light-primary font-medium'
                                : 'text-light-secondary'
                          }`}
                        >
                          {isSoldOut
                            ? '已售罄'
                            : isLowStock
                              ? `僅剩 ${tier.remaining} 張`
                              : '尚有餘票'}
                        </p>
                      </div>
                    </div>

                    <p
                      className={`font-mono text-lg font-bold tabular-nums whitespace-nowrap shrink-0 ${
                        isSoldOut
                          ? 'text-light-on-surface-variant line-through'
                          : isSelected
                            ? 'text-light-primary'
                            : 'text-light-on-surface'
                      }`}
                    >
                      {formatNTD(tier.price)}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Quantity Selector */}
          <section className="rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant px-4 py-3.5 flex items-center justify-between gap-4">
            <div className="flex flex-col">
              <span className="font-title text-base font-semibold text-light-on-surface">
                購買張數
              </span>
              <span className="text-xs font-medium text-light-on-surface-variant">
                全區實名制入場
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="減少張數"
                disabled={quantity <= 1}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-10 h-10 rounded-[10px] bg-light-surface-container-low border border-light-outline-variant text-light-on-surface flex items-center justify-center transition-colors hover:bg-light-surface-container disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
              >
                <Minus className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>

              <span className="font-mono text-lg font-bold text-light-on-surface w-6 text-center tabular-nums">
                {quantity}
              </span>

              <button
                type="button"
                aria-label="增加張數"
                disabled={quantity >= maxAllowed}
                onClick={() => setQuantity((q) => Math.min(maxAllowed, q + 1))}
                className="w-10 h-10 rounded-[10px] bg-light-surface-container-low border border-light-outline-variant text-light-on-surface flex items-center justify-center transition-colors hover:bg-light-surface-container disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
              >
                <Plus className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
            </div>
          </section>

          {/* Mobile Collapsible Seating Map */}
          <article className="lg:hidden w-full rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col gap-3">
            <header className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Building2
                  className="w-5 h-5 text-light-primary shrink-0"
                  aria-hidden="true"
                />
                <h3 className="font-title text-base font-semibold text-light-on-surface">
                  場館座位分區圖
                </h3>
              </div>

              <button
                type="button"
                aria-expanded={mapExpandedMobile}
                onClick={() => setMapExpandedMobile((prev) => !prev)}
                className="text-xs font-medium text-light-primary hover:underline min-h-[36px] px-2"
              >
                {mapExpandedMobile ? '收合座位圖' : '展開查看'}
              </button>
            </header>

            {mapExpandedMobile && (
              <div className="flex flex-col gap-2 animate-fade-in">
                <AppImage
                  src={VENUE_SEATING_IMAGE}
                  alt="場館座位分區示意圖"
                  className="w-full aspect-[16/9] object-cover rounded-[8px] border border-light-outline-variant"
                />
                <div className="grid grid-cols-2 gap-1.5 text-xs text-light-on-surface-variant">
                  {concert.tiers.map((tier) => (
                    <div key={tier.id} className="flex items-center gap-1.5">
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0 border border-black/10"
                        style={{ backgroundColor: tier.zoneColor }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{tier.shortName}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </article>

          {/* Desktop Action Dock */}
          <div className="hidden lg:flex items-center justify-between gap-4 rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant px-6 py-4">
            <div className="flex flex-col">
              <span className="text-xs font-medium text-light-on-surface-variant tabular-nums">
                {selectedTier.shortName} · {quantity} 張
              </span>
              <span className="font-mono text-2xl font-bold text-light-primary tabular-nums">
                {formatNTD(totalPrice)}
              </span>
            </div>

            <button
              type="button"
              disabled={maxAllowed <= 0}
              onClick={() => setShowHoldSheet(true)}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-[12px] bg-light-primary text-light-on-primary text-[15px] font-semibold transition-colors hover:bg-light-primary-container active:scale-[0.99] disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary whitespace-nowrap"
            >
              <Ticket className="w-5 h-5" aria-hidden="true" />
              <span>確認張數</span>
            </button>
          </div>
        </div>
      </main>

      {/* Mobile Sticky Bottom Grab Dock */}
      <footer className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-light-surface-container-lowest border-t border-light-outline-variant px-5 py-3.5 flex items-center justify-between gap-4">
        <div className="flex flex-col">
          <span className="text-xs font-medium text-light-on-surface-variant tabular-nums">
            {selectedTier.shortName} · {quantity} 張
          </span>
          <span className="font-mono text-lg font-bold text-light-primary tabular-nums">
            {formatNTD(totalPrice)}
          </span>
        </div>

        <button
          type="button"
          disabled={maxAllowed <= 0}
          onClick={() => setShowHoldSheet(true)}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] rounded-[12px] bg-light-primary text-light-on-primary text-[15px] font-semibold transition-colors hover:bg-light-primary-container active:scale-[0.99] disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary whitespace-nowrap"
        >
          <Ticket className="w-5 h-5" aria-hidden="true" />
          <span>確認張數</span>
        </button>
      </footer>

      {/* Ticket Hold Confirmation Sheet */}
      {showHoldSheet && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="hold-sheet-title"
          className="fixed inset-0 z-40 bg-light-on-surface/40 backdrop-blur-[2px] flex items-end md:items-center justify-center p-0 md:p-4 animate-fade-in"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowHoldSheet(false);
          }}
        >
          <div className="w-full max-w-md rounded-t-[20px] md:rounded-[16px] bg-light-surface-container-lowest p-6 flex flex-col gap-4 border border-light-outline-variant animate-sheet-up">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <CheckCircle2
                  className="w-6 h-6 text-light-secondary shrink-0"
                  aria-hidden="true"
                />
                <h2
                  id="hold-sheet-title"
                  className="font-headline text-xl font-bold text-light-on-surface"
                >
                  已為您鎖定票券
                </h2>
              </div>

              <button
                type="button"
                aria-label="關閉視窗"
                onClick={() => setShowHoldSheet(false)}
                className="w-9 h-9 rounded-full bg-light-surface-container-low flex items-center justify-center text-light-on-surface hover:bg-light-surface-container transition-colors"
              >
                <X className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
            </div>

            <p className="text-sm leading-relaxed text-light-on-surface-variant text-pretty tabular-nums">
              已保留「{selectedTier.name}」{quantity} 張（總計{' '}
              {formatNTD(totalPrice)}），請於 10 分鐘內完成實名資料與付款。
            </p>

            <button
              type="button"
              onClick={handleConfirmSheet}
              className="w-full inline-flex items-center justify-center px-6 py-3.5 min-h-[48px] rounded-[12px] bg-light-primary text-light-on-primary text-[15px] font-semibold transition-colors hover:bg-light-primary-container active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              前往填寫資料與付款
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
