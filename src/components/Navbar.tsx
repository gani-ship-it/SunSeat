import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bus, Check, Clock, Compass, Languages, Moon, Sun, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { LANGUAGES } from '../i18n/translations';
import { getRecentJourneys, serializeJourneyToSearchParams } from '../services/storage';
import { format24hTo12h } from './TimePicker12h';

export function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { lang, setLang, t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const [historyOpen, setHistoryOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);

  const recentJourneys = historyOpen ? getRecentJourneys() : [];
  const activeLang = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];

  return (
    <header className="sticky top-0 z-40 border-b border-pink-200/80 bg-white/92 backdrop-blur-md dark:border-pink-900/50 dark:bg-[#190E1C]/92">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-5 py-3 sm:px-6">
        <Link to="/" className="group flex shrink-0 items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-pink-600 to-rose-500 text-white shadow-sm shadow-pink-500/20 transition-transform group-active:scale-95">
            <Bus className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              Sun<span className="text-pink-600 dark:text-pink-400">Seat</span>
            </span>
          </div>
        </Link>

        <nav className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {location.pathname !== '/plan' && (
            <Link
              to="/plan"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-pink-600 px-3 text-xs font-semibold text-white shadow-sm shadow-pink-600/20 transition hover:bg-pink-500 active:scale-[0.98] sm:h-10 sm:px-4 sm:text-sm"
            >
              <Compass className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <span>{t.planTrip}</span>
            </Link>
          )}

          {/* Language Switcher */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setLangOpen((o) => !o);
                setHistoryOpen(false);
              }}
              className="inline-flex h-9 items-center gap-1 rounded-xl border border-pink-200 bg-white px-2.5 text-xs font-bold text-pink-800 transition hover:bg-pink-50 active:scale-[0.98] sm:h-10 sm:px-3 dark:border-pink-800/70 dark:bg-[#211224] dark:text-pink-200 dark:hover:bg-pink-950"
              aria-label="Select language"
            >
              <Languages className="h-3.5 w-3.5 text-pink-600 dark:text-pink-400" />
              <span>{activeLang.shortCode}</span>
            </button>

            {langOpen && (
              <div className="absolute right-0 z-50 mt-2 w-44 rounded-2xl border border-pink-200 bg-white p-1.5 shadow-2xl dark:border-pink-900/60 dark:bg-[#211224]">
                {LANGUAGES.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => {
                      setLang(opt.code);
                      setLangOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition ${
                      lang === opt.code
                        ? 'bg-pink-50 text-pink-700 dark:bg-pink-950/60 dark:text-pink-200'
                        : 'text-slate-700 hover:bg-pink-50/60 dark:text-pink-100 dark:hover:bg-pink-950/40'
                    }`}
                  >
                    <span>{opt.nativeLabel}</span>
                    {lang === opt.code && <Check className="h-3.5 w-3.5 text-pink-600" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setHistoryOpen((o) => !o);
                setLangOpen(false);
              }}
              className="inline-flex h-9 w-9 items-center justify-center gap-1.5 rounded-xl border border-pink-200 bg-pink-50/70 text-xs font-semibold text-pink-900 transition hover:bg-pink-100 active:scale-[0.98] sm:h-10 sm:w-auto sm:px-3 sm:text-sm dark:border-pink-800/70 dark:bg-pink-950/50 dark:text-pink-100 dark:hover:bg-pink-900/60"
              aria-label={t.saved}
            >
              <Clock className="h-4 w-4 text-pink-600 dark:text-pink-400" />
              <span className="hidden sm:inline">{t.saved}</span>
            </button>

            {historyOpen && (
              <div className="fixed inset-x-4 top-16 z-50 rounded-2xl border border-pink-200 bg-white p-4 shadow-2xl sm:absolute sm:inset-x-auto sm:top-full sm:right-0 sm:mt-2 sm:w-80 dark:border-pink-900/60 dark:bg-[#211224]">
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="text-xs font-bold tracking-wider text-pink-700 uppercase dark:text-pink-300">
                    {t.recentRoutes}
                  </span>
                  <button
                    type="button"
                    onClick={() => setHistoryOpen(false)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-pink-50 hover:text-pink-700 dark:hover:bg-pink-950"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                {recentJourneys.length === 0 ? (
                  <p className="py-5 text-center text-xs text-slate-500 dark:text-pink-200/70">
                    {t.noRecentRoutes}
                  </p>
                ) : (
                  <ul className="space-y-1.5">
                    {recentJourneys.map((item, idx) => (
                      <li key={idx}>
                        <button
                          type="button"
                          onClick={() => {
                            setHistoryOpen(false);
                            navigate(`/analyze?${serializeJourneyToSearchParams(item)}`);
                          }}
                          className="w-full rounded-xl border border-pink-100 bg-pink-50/40 px-3 py-2.5 text-left transition hover:border-pink-400 hover:bg-pink-50 dark:border-pink-900/50 dark:bg-pink-950/30 dark:hover:bg-pink-950/60"
                        >
                          <div className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                            {item.from.shortName || item.from.label.split(',')[0]} →{' '}
                            {item.to.shortName || item.to.label.split(',')[0]}
                          </div>
                          <div className="font-mono-tech mt-0.5 text-[11px] text-slate-500 dark:text-pink-200/70">
                            {item.departureDate} · {format24hTo12h(item.departureTime)} ·{' '}
                            {item.busLayout}
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-pink-200 bg-white text-pink-700 transition hover:bg-pink-50 active:scale-95 sm:h-10 sm:w-10 dark:border-pink-800/70 dark:bg-[#211224] dark:text-pink-300 dark:hover:bg-pink-950"
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
        </nav>
      </div>
    </header>
  );
}
