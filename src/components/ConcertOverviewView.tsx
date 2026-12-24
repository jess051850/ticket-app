import {
  ArrowLeft,
  Share2,
  Calendar,
  MapPin,
  Tag,
  Music,
  ShieldCheck,
  Check,
  Ticket,
  Bell,
  BellRing,
} from 'lucide-react';
import { Concert } from '../types/ticket';
import { AppImage } from './AppImage';
import { formatNTD } from '../utils/format';

interface ConcertOverviewViewProps {
  concert: Concert;
  isReminded: boolean;
  onBack: () => void;
  onStartGrab: () => void;
  onToggleReminder: () => void;
  onShare: () => void;
}

export function ConcertOverviewView({
  concert,
  isReminded,
  onBack,
  onStartGrab,
  onToggleReminder,
  onShare,
}: ConcertOverviewViewProps) {
  const isOnSale = concert.status === 'on-sale';

  return (
    <div className="min-h-screen bg-light-surface flex flex-col pb-28 lg:pb-14">
      {/* Contextual Header */}
      <header className="sticky top-0 z-20 bg-light-surface/95 backdrop-blur-sm border-b border-light-outline-variant">
        <div className="max-w-6xl mx-auto px-5 lg:px-8 h-14 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            aria-label="返回首頁"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface transition-colors hover:bg-light-surface-container-low focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          </button>

          <span className="font-title text-base font-semibold text-light-on-surface truncate">
            演唱會介紹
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
      <main className="max-w-6xl w-full mx-auto px-5 lg:px-8 pt-5 lg:pt-8 flex flex-col gap-6 lg:gap-8">
        {/* Hero Split */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          <div className="lg:col-span-7 overflow-hidden rounded-[12px] bg-light-surface-container">
            <AppImage
              src={concert.image}
              alt={concert.imageAlt}
              className="w-full aspect-[16/10] lg:h-full object-cover"
            />
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between gap-5">
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span
                  className={`font-semibold ${
                    isOnSale
                      ? 'text-light-on-secondary-container'
                      : 'text-light-on-surface-variant'
                  }`}
                >
                  {isOnSale ? '熱賣中' : '即將開賣'}
                </span>
                <span className="font-mono font-bold text-light-on-surface-variant tabular-nums">
                  {concert.tourLabel}
                </span>
              </div>

              <h1 className="font-display text-[28px] leading-[34px] lg:text-[36px] lg:leading-[44px] font-bold tracking-tight text-light-on-surface text-balance">
                {concert.title}
              </h1>

              <div className="flex flex-col gap-2.5 pt-2">
                <div className="flex items-start gap-2.5 text-light-on-surface-variant">
                  <Calendar
                    className="w-[18px] h-[18px] text-light-primary shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span className="text-sm lg:text-base tabular-nums">
                    {concert.dateFull}（{concert.doorsInfo}）
                  </span>
                </div>

                <div className="flex items-start gap-2.5 text-light-on-surface-variant">
                  <MapPin
                    className="w-[18px] h-[18px] text-light-primary shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span className="text-sm lg:text-base">{concert.venue}</span>
                </div>

                <div className="flex items-start gap-2.5 text-light-on-surface-variant">
                  <Tag
                    className="w-[18px] h-[18px] text-light-primary shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span className="text-sm lg:text-base tabular-nums">
                    票價 {concert.priceListText}
                  </span>
                </div>
              </div>

              {!isOnSale && concert.saleStartNote && (
                <p className="mt-1 pt-3 border-t border-light-outline-variant text-sm text-light-primary font-medium tabular-nums">
                  啟售時間：{concert.saleStartNote}
                </p>
              )}
            </div>

            {/* Desktop Primary CTA Box */}
            <div className="hidden lg:flex items-center justify-between gap-4 pt-5 border-t border-light-outline-variant">
              <div className="flex flex-col">
                <span className="text-xs font-medium text-light-on-surface-variant">
                  票價區間
                </span>
                <span className="font-mono text-2xl font-bold text-light-primary tabular-nums">
                  {formatNTD(concert.minPrice)} 起
                </span>
              </div>

              {isOnSale ? (
                <button
                  type="button"
                  onClick={onStartGrab}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-[12px] bg-light-primary text-light-on-primary text-[15px] font-semibold transition-colors hover:bg-light-primary-container active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary whitespace-nowrap"
                >
                  <Ticket className="w-5 h-5" aria-hidden="true" />
                  <span>立即搶票</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onToggleReminder}
                  className={`inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-[12px] text-[15px] font-semibold transition-colors active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary whitespace-nowrap ${
                    isReminded
                      ? 'bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
                      : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                  }`}
                >
                  {isReminded ? (
                    <>
                      <BellRing className="w-5 h-5 text-light-primary" aria-hidden="true" />
                      <span>已開啟開賣提醒</span>
                    </>
                  ) : (
                    <>
                      <Bell className="w-5 h-5" aria-hidden="true" />
                      <span>設定開賣提醒</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Details Cards */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-6">
          <article className="w-full rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant p-5 lg:p-6 flex flex-col gap-3">
            <header className="flex items-center gap-2.5">
              <Music
                className="w-5 h-5 text-light-primary shrink-0"
                aria-hidden="true"
              />
              <h2 className="font-title text-base lg:text-lg font-semibold text-light-on-surface">
                演出介紹
              </h2>
            </header>
            <div className="flex flex-col gap-3">
              {concert.about.map((para, i) => (
                <p
                  key={i}
                  className="text-sm lg:text-[15px] leading-relaxed text-light-on-surface-variant text-pretty"
                >
                  {para}
                </p>
              ))}
            </div>
          </article>

          <article className="w-full rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant p-5 lg:p-6 flex flex-col gap-3">
            <header className="flex items-center gap-2.5">
              <ShieldCheck
                className="w-5 h-5 text-light-primary shrink-0"
                aria-hidden="true"
              />
              <h2 className="font-title text-base lg:text-lg font-semibold text-light-on-surface">
                購票與入場須知
              </h2>
            </header>
            <ul className="flex flex-col gap-2.5 text-sm lg:text-[15px] leading-relaxed text-light-on-surface-variant">
              {concert.rules.map((rule, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <Check
                    className="w-4 h-4 text-light-secondary shrink-0 mt-1"
                    aria-hidden="true"
                  />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </article>
        </section>
      </main>

      {/* Mobile Sticky Bottom Grab Dock */}
      <footer className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-light-surface-container-lowest border-t border-light-outline-variant px-5 py-3.5 flex items-center justify-between gap-4">
        <div className="flex flex-col">
          <span className="text-xs font-medium text-light-on-surface-variant">
            票價區間
          </span>
          <span className="font-mono text-lg font-bold text-light-primary tabular-nums">
            {formatNTD(concert.minPrice)} 起
          </span>
        </div>

        {isOnSale ? (
          <button
            type="button"
            onClick={onStartGrab}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] rounded-[12px] bg-light-primary text-light-on-primary text-[15px] font-semibold transition-colors hover:bg-light-primary-container active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary whitespace-nowrap"
          >
            <Ticket className="w-5 h-5" aria-hidden="true" />
            <span>立即搶票</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleReminder}
            className={`inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[48px] rounded-[12px] text-[15px] font-semibold transition-colors active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary whitespace-nowrap ${
              isReminded
                ? 'bg-light-surface-container-low border border-light-outline-variant text-light-on-surface'
                : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
            }`}
          >
            {isReminded ? (
              <>
                <BellRing className="w-4 h-4 text-light-primary" aria-hidden="true" />
                <span>已設提醒</span>
              </>
            ) : (
              <>
                <Bell className="w-4 h-4" aria-hidden="true" />
                <span>開賣提醒</span>
              </>
            )}
          </button>
        )}
      </footer>
    </div>
  );
}
