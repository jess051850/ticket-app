import { useState, useMemo } from 'react';
import {
  Ticket,
  Search,
  QrCode,
  Compass,
  X,
  BellRing,
} from 'lucide-react';
import { Concert } from '../types/ticket';
import { AppImage } from './AppImage';
import { formatNTD } from '../utils/format';

type FilterKey = 'all' | 'on-sale' | 'upcoming';

interface ConcertHomeViewProps {
  concerts: Concert[];
  ticketCount: number;
  reminders: string[];
  onSelectConcert: (concertId: string) => void;
  onOpenTickets: () => void;
}

const FILTER_TABS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'on-sale', label: '熱賣中' },
  { key: 'upcoming', label: '即將開賣' },
];

export function ConcertHomeView({
  concerts,
  ticketCount,
  reminders,
  onSelectConcert,
  onOpenTickets,
}: ConcertHomeViewProps) {
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all');
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  const filteredConcerts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return concerts.filter((concert) => {
      const matchesStatus =
        activeFilter === 'all' || concert.status === activeFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        concert.title.toLowerCase().includes(q) ||
        concert.artist.toLowerCase().includes(q) ||
        concert.venue.toLowerCase().includes(q)
      );
    });
  }, [concerts, activeFilter, query]);

  return (
    <div className="min-h-screen bg-light-surface flex flex-col pb-24 lg:pb-12">
      {/* Sticky Top App Bar */}
      <header className="sticky top-0 z-20 bg-light-surface/95 backdrop-blur-sm border-b border-light-outline-variant">
        <div className="max-w-6xl mx-auto px-5 lg:px-8 h-14 flex items-center justify-between gap-6">
          {/* Brand Zone */}
          <button
            type="button"
            onClick={() => {
              setActiveFilter('all');
              setQuery('');
              setSearchOpen(false);
            }}
            className="flex items-center gap-2.5 shrink-0 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary rounded-md"
          >
            <span className="w-8 h-8 rounded-[10px] bg-light-primary text-light-on-primary flex items-center justify-center">
              <Ticket className="w-[18px] h-[18px]" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-light-on-surface">
              KazePass
            </span>
          </button>

          {/* Desktop Navigation */}
          <nav
            aria-label="主導覽列"
            className="hidden md:flex items-center gap-8 text-sm font-medium text-light-on-surface-variant"
          >
            <button
              type="button"
              onClick={() => setActiveFilter('all')}
              className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                activeFilter === 'all'
                  ? 'border-light-primary text-light-on-surface font-semibold'
                  : 'border-transparent hover:text-light-on-surface'
              }`}
            >
              探索演出
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter('on-sale')}
              className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                activeFilter === 'on-sale'
                  ? 'border-light-primary text-light-on-surface font-semibold'
                  : 'border-transparent hover:text-light-on-surface'
              }`}
            >
              熱賣場次
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter('upcoming')}
              className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                activeFilter === 'upcoming'
                  ? 'border-light-primary text-light-on-surface font-semibold'
                  : 'border-transparent hover:text-light-on-surface'
              }`}
            >
              即將開賣
            </button>
          </nav>

          {/* Actions Zone */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label={searchOpen ? '關閉搜尋' : '搜尋演唱會'}
              aria-expanded={searchOpen}
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface transition-colors hover:bg-light-surface-container-low focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              {searchOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Search className="w-5 h-5" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenTickets}
              aria-label="我的電子票券"
              className="relative inline-flex items-center justify-center gap-2 h-10 px-2.5 md:px-4 rounded-full md:rounded-[10px] bg-light-surface-container-lowest md:bg-light-primary border border-light-outline-variant md:border-light-primary text-light-on-surface md:text-light-on-primary transition-colors hover:bg-light-surface-container-low md:hover:bg-light-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary whitespace-nowrap shrink-0"
            >
              <QrCode className="w-5 h-5 md:w-4 md:h-4" aria-hidden="true" />
              <span className="hidden md:inline text-sm font-semibold">
                我的票券
              </span>
              {ticketCount > 0 && (
                <span className="font-mono text-[11px] font-bold tabular-nums md:bg-white/20 md:px-1.5 md:py-0.5 md:rounded absolute -top-1 -right-1 md:static bg-light-primary text-light-on-primary w-5 h-5 md:w-auto md:h-auto rounded-full flex items-center justify-center">
                  {ticketCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="max-w-6xl mx-auto px-5 lg:px-8 pb-3 animate-fade-in">
            <div className="relative flex items-center">
              <Search
                className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜尋藝人、演唱會名稱或場館..."
                aria-label="搜尋藝人、演唱會名稱或場館"
                className="w-full rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant pl-10 pr-10 py-2.5 text-sm text-light-on-surface placeholder:text-light-on-surface-variant/65 focus:outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="清除搜尋字詞"
                  className="absolute right-2.5 p-1 text-light-on-surface-variant hover:text-light-on-surface"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="max-w-6xl w-full mx-auto px-5 lg:px-8 pt-6 lg:pt-10 flex flex-col gap-6 lg:gap-8">
        {/* Heading & Filter Tabs */}
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-2xl lg:text-4xl font-bold tracking-tight text-light-on-surface text-balance">
              熱門演唱會
            </h1>
            <p className="text-sm lg:text-base text-light-on-surface-variant">
              近期開賣與焦點現場演出
            </p>
          </div>

          <div
            className="flex items-center gap-2 overflow-x-auto pb-0.5"
            role="tablist"
            aria-label="篩選演出狀態"
          >
            {FILTER_TABS.map((tab) => {
              const isSelected = activeFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveFilter(tab.key)}
                  className={`shrink-0 whitespace-nowrap px-4 py-2 min-h-[38px] rounded-full text-xs lg:text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                    isSelected
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Concert Cards Grid */}
        {filteredConcerts.length === 0 ? (
          <section className="rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant p-10 text-center flex flex-col items-center gap-3">
            <Search
              className="w-8 h-8 text-light-on-surface-variant/60"
              aria-hidden="true"
            />
            <p className="text-base font-semibold text-light-on-surface">
              找不到符合條件的演出
            </p>
            <p className="text-sm text-light-on-surface-variant">
              試試其他關鍵字，或切換回「全部」查看所有場次。
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveFilter('all');
              }}
              className="mt-2 px-5 py-2.5 rounded-[10px] bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container transition-colors"
            >
              顯示全部演出
            </button>
          </section>
        ) : (
          <section
            aria-label="熱門演唱會列表"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6 items-stretch"
          >
            {filteredConcerts.map((concert, idx) => {
              const isOnSale = concert.status === 'on-sale';
              const isReminded = reminders.includes(concert.id);

              return (
                <article
                  key={concert.id}
                  className="w-full rounded-[12px] bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden flex flex-col transition-colors duration-150 hover:border-light-outline"
                >
                  <button
                    type="button"
                    onClick={() => onSelectConcert(concert.id)}
                    className="block w-full overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-light-primary"
                    aria-label={`查看 ${concert.title} 詳情`}
                  >
                    <AppImage
                      src={concert.image}
                      alt={concert.imageAlt}
                      className="w-full aspect-[16/10] object-cover transition-transform duration-300 hover:scale-[1.03]"
                    />
                  </button>

                  <div className="p-4 lg:p-5 flex flex-col flex-1 gap-4">
                    <header className="flex flex-col gap-1.5 flex-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span
                          className={`font-semibold ${
                            isOnSale
                              ? 'text-light-on-secondary-container'
                              : 'text-light-on-surface-variant'
                          }`}
                        >
                          {isOnSale ? '熱賣中' : '即將開賣'}
                          {isReminded && !isOnSale ? ' · 已設提醒' : ''}
                        </span>
                        <span className="font-mono font-bold text-light-on-surface-variant tabular-nums">
                          {concert.dateShort}
                        </span>
                      </div>

                      <h2 className="font-display text-lg font-semibold leading-snug text-light-on-surface text-balance">
                        <button
                          type="button"
                          onClick={() => onSelectConcert(concert.id)}
                          className="text-left hover:text-light-primary transition-colors"
                        >
                          {concert.title}
                        </button>
                      </h2>

                      <p className="text-sm text-light-on-surface-variant flex items-center gap-1.5">
                        <span>{concert.venueShort}</span>
                        {!isOnSale && isReminded && (
                          <BellRing
                            className="w-3.5 h-3.5 text-light-primary shrink-0"
                            aria-hidden="true"
                          />
                        )}
                      </p>
                    </header>

                    <footer className="flex items-center justify-between gap-3 pt-3 border-t border-light-outline-variant">
                      <span
                        className={`font-mono text-lg font-bold tabular-nums ${
                          idx === 0 && isOnSale
                            ? 'text-light-primary'
                            : 'text-light-on-surface'
                        }`}
                      >
                        {formatNTD(concert.minPrice)} 起
                      </span>

                      <button
                        type="button"
                        onClick={() => onSelectConcert(concert.id)}
                        className={`inline-flex items-center justify-center px-4 py-2 min-h-[40px] rounded-[10px] text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary ${
                          isOnSale
                            ? 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                            : 'bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
                        }`}
                      >
                        {isOnSale ? '立即搶票' : '查看詳情'}
                      </button>
                    </footer>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="行動版主導覽列"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-light-surface-container-lowest/95 backdrop-blur-sm border-t border-light-outline-variant px-5 py-2 grid grid-cols-2 gap-4"
      >
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-current="page"
          className="flex flex-col items-center justify-center gap-1 min-h-[44px] text-light-primary"
        >
          <Compass className="w-[22px] h-[22px]" aria-hidden="true" />
          <span className="text-xs font-medium">探索演出</span>
        </button>

        <button
          type="button"
          onClick={onOpenTickets}
          className="relative flex flex-col items-center justify-center gap-1 min-h-[44px] text-light-on-surface-variant hover:text-light-on-surface transition-colors"
        >
          <Ticket className="w-[22px] h-[22px]" aria-hidden="true" />
          <span className="text-xs font-medium">
            我的票券{ticketCount > 0 ? ` (${ticketCount})` : ''}
          </span>
        </button>
      </nav>
    </div>
  );
}
