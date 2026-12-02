import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bus } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export function Footer() {
  const year = new Date().getFullYear();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const isPlanPage = pathname === '/plan';

  const handleHowItWorks = () => {
    if (pathname === '/') {
      document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      navigate('/#how-it-works');
    }
  };

  return (
    <footer
      className={`border-t border-pink-200/80 bg-white/95 dark:border-pink-900/50 dark:bg-[#190E1C] ${
        isPlanPage ? 'pb-20 sm:pb-0' : ''
      }`}
    >
      <div className="mx-auto max-w-7xl px-5 py-6 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Link to="/" className="inline-flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-pink-600 to-rose-500 text-white">
              <Bus className="h-4 w-4" />
            </div>
            <span className="font-display text-sm font-bold text-slate-900 dark:text-white">
              Sun<span className="text-pink-600 dark:text-pink-400">Seat</span>
            </span>
          </Link>

          <nav className="flex flex-wrap items-center gap-5 text-xs font-semibold text-slate-600 dark:text-pink-200/80">
            <Link to="/" className="transition hover:text-pink-600 dark:hover:text-pink-300">
              {t.home}
            </Link>
            <Link to="/plan" className="transition hover:text-pink-600 dark:hover:text-pink-300">
              {t.planTrip}
            </Link>
            <button
              type="button"
              onClick={handleHowItWorks}
              className="transition hover:text-pink-600 dark:hover:text-pink-300"
            >
              {t.howItWorks}
            </button>
          </nav>
        </div>

        <div className="mt-4 flex flex-col gap-1 border-t border-pink-100 pt-4 text-[11px] text-slate-500 sm:flex-row sm:items-center sm:justify-between dark:border-pink-900/40 dark:text-pink-200/60">
          <span>© {year} SunSeat · SunCalc & OpenStreetMap</span>
          <span>{t.footerEstimateNote}</span>
        </div>
      </div>
    </footer>
  );
}
