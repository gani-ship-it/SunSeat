import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Bus, Compass, Moon, Route, Sparkles, Sun } from 'lucide-react';
import { HowItWorksAnimated } from '../components/HowItWorksAnimated';

export function WelcomePage() {
  const [previewTime, setPreviewTime] = useState<'morning' | 'afternoon'>('morning');
  const isMorning = previewTime === 'morning';
  const location = useLocation();

  const scrollToHowItWorks = () => {
    const el = document.getElementById('how-it-works');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  useEffect(() => {
    if (location.hash === '#how-it-works') {
      const timer = setTimeout(scrollToHowItWorks, 80);
      return () => clearTimeout(timer);
    }
  }, [location.hash]);

  return (
    <div className="cartographic-grid min-h-[calc(100dvh-61px)]">
      {/* Clean Visual-First Hero with generous mobile breathing room */}
      <section className="mx-auto max-w-7xl px-5 pt-8 pb-14 sm:px-6 sm:pt-16 sm:pb-16 lg:pt-20">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-6 lg:col-span-6">
            <h1 className="font-display text-3xl leading-[1.1] font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl dark:text-white">
              Enjoy the journey.{' '}
              <span className="text-pink-600 dark:text-pink-400">Not the sunlight.</span>
            </h1>

            <p className="max-w-md text-[15px] leading-relaxed font-medium text-slate-600 sm:text-lg dark:text-pink-100/80">
              See which side of your bus—and which exact seats—stay shaded before you book.
            </p>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
              <Link
                to="/plan"
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-2xl bg-pink-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-pink-600/25 transition hover:-translate-y-0.5 hover:bg-pink-500 active:scale-[0.99]"
              >
                <span>Start Your Journey</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <button
                type="button"
                onClick={scrollToHowItWorks}
                className="inline-flex min-h-[48px] items-center justify-center rounded-2xl border border-pink-200 bg-white px-5 py-3 text-sm font-semibold text-pink-900 transition hover:bg-pink-50 active:scale-[0.99] dark:border-pink-800/70 dark:bg-[#211224] dark:text-pink-100 dark:hover:bg-pink-950"
              >
                How It Works
              </button>
            </div>

            {/* Balanced 3-column mobile strip */}
            <div className="grid grid-cols-3 gap-2 pt-2 text-center text-[11px] font-semibold text-pink-900 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5 sm:text-left sm:text-xs dark:text-pink-100">
              <span className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-pink-200/80 bg-white/95 px-2.5 py-2.5 shadow-2xs sm:flex-row sm:gap-1.5 sm:rounded-xl sm:px-3 sm:py-1.5 dark:border-pink-900/50 dark:bg-[#211224]">
                <Route className="h-4 w-4 text-pink-600 dark:text-pink-400" />
                <span>Road Curves</span>
              </span>
              <span className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-pink-200/80 bg-white/95 px-2.5 py-2.5 shadow-2xs sm:flex-row sm:gap-1.5 sm:rounded-xl sm:px-3 sm:py-1.5 dark:border-pink-900/50 dark:bg-[#211224]">
                <Compass className="h-4 w-4 text-amber-500" />
                <span>Sun Angle</span>
              </span>
              <span className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-pink-200/80 bg-white/95 px-2.5 py-2.5 shadow-2xs sm:flex-row sm:gap-1.5 sm:rounded-xl sm:px-3 sm:py-1.5 dark:border-pink-900/50 dark:bg-[#211224]">
                <Sparkles className="h-4 w-4 text-emerald-500" />
                <span>3D Seats</span>
              </span>
            </div>
          </div>

          {/* Interactive Live Demo Coach Card */}
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-pink-200 bg-white p-4 shadow-xl shadow-pink-500/10 sm:p-6 dark:border-pink-900/60 dark:bg-[#211224]">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-pink-700 dark:text-pink-300">
                  <Bus className="h-4 w-4" />
                  Interactive Preview
                </span>

                <div className="inline-flex rounded-xl bg-pink-50 p-1 text-xs font-semibold dark:bg-[#140B16]">
                  <button
                    type="button"
                    onClick={() => setPreviewTime('morning')}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 transition ${
                      isMorning
                        ? 'bg-pink-600 text-white shadow-xs'
                        : 'text-pink-900 hover:text-pink-600 dark:text-pink-200'
                    }`}
                  >
                    <Sun className="h-3 w-3" /> 08:00 AM
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewTime('afternoon')}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 transition ${
                      !isMorning
                        ? 'bg-pink-600 text-white shadow-xs'
                        : 'text-pink-900 hover:text-pink-600 dark:text-pink-200'
                    }`}
                  >
                    <Moon className="h-3 w-3" /> 04:00 PM
                  </button>
                </div>
              </div>

              <div className="relative my-4 rounded-2xl border border-pink-100 bg-pink-50/60 p-4 dark:border-pink-900/50 dark:bg-[#140B16]/80">
                <div className="mb-3 flex items-center justify-between text-[11px] font-bold">
                  <span
                    className={`flex items-center gap-1.5 transition-colors ${
                      isMorning
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        isMorning ? 'bg-emerald-500' : 'bg-rose-500'
                      }`}
                    />
                    {isMorning ? 'Left Shaded' : 'Sun on Left'}
                  </span>

                  <span
                    className={`flex items-center gap-1.5 transition-colors ${
                      isMorning
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-emerald-700 dark:text-emerald-400'
                    }`}
                  >
                    {isMorning ? 'Sun on Right' : 'Right Shaded'}
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        isMorning ? 'bg-rose-500' : 'bg-emerald-500'
                      }`}
                    />
                  </span>
                </div>

                <div className="mx-auto max-w-[270px] rounded-t-3xl rounded-b-2xl border-2 border-pink-300/80 bg-white p-3.5 shadow-sm dark:border-pink-800/70 dark:bg-[#211224]">
                  <div className="mb-2.5 flex items-center justify-between border-b border-pink-100 pb-2 text-[10px] font-bold tracking-wider text-slate-400 uppercase dark:border-pink-900/50">
                    <span>Front</span>
                    <span className="rounded-md bg-pink-50 px-2 py-0.5 text-pink-600 dark:bg-pink-950 dark:text-pink-300">
                      Northbound ↑
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    {[1, 2, 3, 4, 5].map((row) => {
                      const leftClass = isMorning
                        ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300'
                        : 'border-rose-500/60 bg-rose-500/15 text-rose-800 dark:text-rose-200';
                      const leftAisleClass = isMorning
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200'
                        : 'border-amber-500/60 bg-amber-500/15 text-amber-800 dark:text-amber-200';
                      const rightAisleClass = isMorning
                        ? 'border-amber-500/60 bg-amber-500/15 text-amber-800 dark:text-amber-200'
                        : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200';
                      const rightClass = isMorning
                        ? 'border-rose-500/60 bg-rose-500/15 text-rose-800 dark:text-rose-200'
                        : 'border-emerald-500/60 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300';

                      return (
                        <div key={row} className="flex items-center justify-between gap-2">
                          <div className="flex gap-1.5">
                            <div
                              className={`flex h-7 w-10 items-center justify-center rounded-lg border font-mono-tech text-[10px] font-bold transition-colors duration-300 ${leftClass}`}
                            >
                              {row}A
                            </div>
                            <div
                              className={`flex h-7 w-10 items-center justify-center rounded-lg border font-mono-tech text-[10px] font-bold transition-colors duration-300 ${leftAisleClass}`}
                            >
                              {row}B
                            </div>
                          </div>
                          <div className="text-[9px] font-semibold text-pink-400">{row}</div>
                          <div className="flex gap-1.5">
                            <div
                              className={`flex h-7 w-10 items-center justify-center rounded-lg border font-mono-tech text-[10px] font-bold transition-colors duration-300 ${rightAisleClass}`}
                            >
                              {row}C
                            </div>
                            <div
                              className={`flex h-7 w-10 items-center justify-center rounded-lg border font-mono-tech text-[10px] font-bold transition-colors duration-300 ${rightClass}`}
                            >
                              {row}D
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-2xl bg-pink-50 px-4 py-3 text-xs dark:bg-pink-950/50">
                <span className="font-semibold text-pink-900 dark:text-pink-100">
                  {isMorning ? 'Best pick: Left Window (A)' : 'Best pick: Right Window (D)'}
                </span>
                <Link
                  to="/plan"
                  className="shrink-0 rounded-xl bg-pink-600 px-3.5 py-2 font-semibold text-white transition hover:bg-pink-500"
                >
                  Check Route →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <HowItWorksAnimated />
    </div>
  );
}
