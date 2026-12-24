import { useRef, useState } from 'react';
import { ArrowLeft, Share2, Download, Check, Users } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { PurchasedTicket } from '../types/ticket';
import { AppImage } from './AppImage';
import { downloadTicketPassPng, formatNTD } from '../utils/format';

interface ElectronicTicketViewProps {
  tickets: PurchasedTicket[];
  selectedTicketId: string | null;
  onSelectTicket: (ticketId: string) => void;
  onBack: () => void;
  onReturnToOverview: (concertId: string) => void;
  onShareTicket: (ticket: PurchasedTicket) => void;
  onNotify: (message: string) => void;
}

export function ElectronicTicketView({
  tickets,
  selectedTicketId,
  onSelectTicket,
  onBack,
  onReturnToOverview,
  onShareTicket,
  onNotify,
}: ElectronicTicketViewProps) {
  const qrWrapperRef = useRef<HTMLDivElement | null>(null);
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);

  const activeTicket =
    tickets.find((t) => t.id === selectedTicketId) ?? tickets[0];

  if (!activeTicket) {
    return (
      <div className="min-h-screen bg-light-surface flex flex-col">
        <header className="sticky top-0 z-20 bg-light-surface border-b border-light-outline-variant">
          <div className="max-w-4xl mx-auto px-5 h-14 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={onBack}
              aria-label="返回上一頁"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <span className="font-title text-base font-semibold">我的電子票券</span>
            <span className="w-10" />
          </div>
        </header>
        <main className="flex-1 flex flex-col items-center justify-center px-6 text-center gap-4">
          <p className="text-lg font-semibold text-light-on-surface">
            尚無電子票券
          </p>
          <p className="text-sm text-light-on-surface-variant">
            完成購票後，您的實名制 QR Code 電子票券將會顯示在這裡。
          </p>
          <button
            type="button"
            onClick={onBack}
            className="px-6 py-3 rounded-[12px] bg-light-primary text-light-on-primary text-sm font-semibold"
          >
            探索熱門演唱會
          </button>
        </main>
      </div>
    );
  }

  const isSaved = Boolean(savedIds[activeTicket.id]);

  const handleSavePass = async () => {
    if (saving) return;
    setSaving(true);
    const svgEl = qrWrapperRef.current?.querySelector('svg') ?? null;
    const ok = await downloadTicketPassPng(activeTicket, svgEl);
    setSaving(false);
    setSavedIds((prev) => ({ ...prev, [activeTicket.id]: true }));
    onNotify(ok ? '電子票券已下載儲存' : '已儲存至我的票券夾');
  };

  return (
    <div className="min-h-screen bg-light-surface flex flex-col pb-28 lg:pb-14">
      {/* Contextual Header */}
      <header className="sticky top-0 z-20 bg-light-surface/95 backdrop-blur-sm border-b border-light-outline-variant">
        <div className="max-w-4xl mx-auto px-5 lg:px-8 h-14 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            aria-label="返回上一頁"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface transition-colors hover:bg-light-surface-container-low focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          </button>

          <span className="font-title text-base font-semibold text-light-on-surface truncate">
            我的電子票券
          </span>

          <button
            type="button"
            onClick={() => onShareTicket(activeTicket)}
            aria-label="分享票券資訊"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface transition-colors hover:bg-light-surface-container-low focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
          >
            <Share2 className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl w-full mx-auto px-5 lg:px-8 pt-5 lg:pt-8 flex flex-col gap-5 items-center">
        {/* Ticket Wallet Selector when user has multiple tickets */}
        {tickets.length > 1 && (
          <div
            className="w-full max-w-[440px] lg:max-w-[760px] flex items-center gap-2 overflow-x-auto pb-1"
            role="tablist"
            aria-label="選擇票券"
          >
            {tickets.map((ticket, index) => {
              const selected = ticket.id === activeTicket.id;
              return (
                <button
                  key={ticket.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => onSelectTicket(ticket.id)}
                  className={`shrink-0 whitespace-nowrap px-3.5 py-2 rounded-full text-xs font-medium transition-colors ${
                    selected
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low'
                  }`}
                >
                  {index + 1}. {ticket.venueShort} · {ticket.serialCode.slice(-4)}
                </button>
              );
            })}
          </div>
        )}

        {/* Perforated Electronic Pass Card */}
        <article className="w-full max-w-[440px] lg:max-w-[760px] rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left / Top: Concert Visual + Info */}
          <div className="lg:col-span-7 flex flex-col">
            <AppImage
              src={activeTicket.image}
              alt={activeTicket.imageAlt}
              className="w-full aspect-[16/9] object-cover"
            />

            <div className="p-5 flex flex-col gap-4 flex-1">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-light-on-secondary-container">
                  有效電子票券
                </span>
                <span className="font-mono font-bold text-light-on-surface-variant">
                  實名制入場
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <h1 className="font-display text-xl lg:text-2xl font-bold leading-snug text-light-on-surface text-balance">
                  {activeTicket.concertTitle}
                </h1>
                <p className="text-sm text-light-on-surface-variant tabular-nums">
                  {activeTicket.dateLabel} · {activeTicket.venueShort}
                </p>
              </div>

              {/* 2x2 Seat & Order Grid */}
              <div className="grid grid-cols-2 gap-4 pt-3 border-t border-light-outline-variant">
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-light-on-surface-variant">
                    票價區域
                  </span>
                  <span className="font-title text-sm lg:text-base font-semibold text-light-on-surface">
                    {activeTicket.tierName}
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-light-on-surface-variant">
                    入場張數
                  </span>
                  <span className="font-mono text-sm lg:text-base font-semibold text-light-on-surface tabular-nums">
                    {activeTicket.quantity} 張
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-light-on-surface-variant">
                    持票人姓名
                  </span>
                  <span className="font-title text-sm lg:text-base font-semibold text-light-on-surface">
                    {activeTicket.holderName}
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-xs font-medium text-light-on-surface-variant">
                    實付金額
                  </span>
                  <span className="font-mono text-sm lg:text-base font-bold text-light-primary tabular-nums">
                    {formatNTD(activeTicket.totalPrice)}
                  </span>
                </div>
              </div>

              {/* Extra Attendees when qty > 1 */}
              {activeTicket.attendees.length > 1 && (
                <div className="pt-3 border-t border-light-outline-variant flex flex-col gap-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-light-on-surface-variant">
                    <Users className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>同行實名制名單</span>
                  </div>
                  <p className="text-xs text-light-on-surface tabular-nums">
                    {activeTicket.attendees.map((a) => a.name).join(' · ')}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Perforated Divider (horizontal on mobile, vertical on desktop) */}
          <div className="relative lg:hidden flex items-center">
            <span
              className="w-5 h-5 rounded-full bg-light-surface border border-light-outline-variant -ml-2.5 shrink-0"
              aria-hidden="true"
            />
            <div className="flex-1 border-t border-dashed border-light-outline-variant" />
            <span
              className="w-5 h-5 rounded-full bg-light-surface border border-light-outline-variant -mr-2.5 shrink-0"
              aria-hidden="true"
            />
          </div>

          {/* Right / Bottom: QR Code Section */}
          <div className="lg:col-span-5 lg:border-l lg:border-dashed lg:border-light-outline-variant p-6 flex flex-col items-center justify-center gap-4 bg-light-surface-container-lowest">
            <div
              ref={qrWrapperRef}
              className="p-4 rounded-[12px] bg-white border border-light-outline-variant"
            >
              <QRCodeSVG
                value={activeTicket.qrPayload}
                size={168}
                level="M"
                bgColor="#FFFFFF"
                fgColor="#1A1C1A"
                title={`${activeTicket.concertTitle} 電子票券 QR Code`}
              />
            </div>

            <span className="font-mono text-xs font-bold tracking-wider text-light-on-surface tabular-nums">
              {activeTicket.serialCode}
            </span>

            <p className="text-sm text-light-on-surface-variant text-center text-pretty leading-relaxed max-w-[240px]">
              請於開演前 60 分鐘出示本 QR Code 與身分證件驗票入場
            </p>
          </div>
        </article>

        {/* Desktop Action Bar */}
        <div className="hidden lg:flex w-full max-w-[760px] items-center justify-between gap-4 pt-1">
          <button
            type="button"
            onClick={() => onReturnToOverview(activeTicket.concertId)}
            className="inline-flex items-center justify-center px-6 py-3 rounded-[12px] bg-light-surface-container-low border border-light-outline-variant text-light-on-surface text-[15px] font-semibold transition-colors hover:bg-light-surface-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
          >
            返回活動介紹
          </button>

          <button
            type="button"
            onClick={handleSavePass}
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-[12px] bg-light-primary text-light-on-primary text-[15px] font-semibold transition-colors hover:bg-light-primary-container active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
          >
            {isSaved ? (
              <Check className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Download className="w-5 h-5" aria-hidden="true" />
            )}
            <span>{isSaved ? '已儲存至相簿' : '儲存票券'}</span>
          </button>
        </div>
      </main>

      {/* Mobile Sticky Bottom Dock */}
      <footer className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-light-surface-container-lowest border-t border-light-outline-variant px-5 py-3.5 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onReturnToOverview(activeTicket.concertId)}
          className="inline-flex items-center justify-center px-4 py-3 min-h-[48px] rounded-[12px] bg-light-surface-container-low border border-light-outline-variant text-light-on-surface text-sm font-semibold whitespace-nowrap transition-colors hover:bg-light-surface-container"
        >
          返回活動介紹
        </button>

        <button
          type="button"
          onClick={handleSavePass}
          disabled={saving}
          className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[48px] rounded-[12px] bg-light-primary text-light-on-primary text-[15px] font-semibold whitespace-nowrap transition-colors hover:bg-light-primary-container active:scale-[0.99]"
        >
          {isSaved ? (
            <Check className="w-5 h-5" aria-hidden="true" />
          ) : (
            <Download className="w-5 h-5" aria-hidden="true" />
          )}
          <span>{isSaved ? '已儲存至相簿' : '儲存票券'}</span>
        </button>
      </footer>
    </div>
  );
}
