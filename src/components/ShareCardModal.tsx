import { useState } from 'react';
import { Check, Copy, Download, ImageDown, Loader2, Share2, X } from 'lucide-react';
import type { JourneyAnalysis } from '../types/journey';
import type { SavedJourneyQuery } from '../services/storage';
import { generateSeatCardPngBlob } from '../services/shareCardPng';
import { useLanguage } from '../context/LanguageContext';
import { format24hTo12h } from './TimePicker12h';

interface ShareCardModalProps {
  query: SavedJourneyQuery;
  analysis: JourneyAnalysis;
  onClose: () => void;
}

export function ShareCardModal({ query, analysis, onClose }: ShareCardModalProps) {
  const { t } = useLanguage();
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [exportingPng, setExportingPng] = useState(false);
  const [pngStatus, setPngStatus] = useState<string | null>(null);

  const shareUrl = window.location.href;
  const fromName = query.from.shortName || query.from.label.split(',')[0];
  const toName = query.to.shortName || query.to.label.split(',')[0];
  const sideLabel =
    analysis.recommendedSide === 'neutral'
      ? t.balancedTitle
      : t.sideName(analysis.recommendedSide);

  const formattedTime = format24hTo12h(query.departureTime);
  const viaStr =
    query.via && query.via.length > 0
      ? ` (via ${query.via.map((v) => v.shortName || v.label.split(',')[0]).join(', ')})`
      : '';
  const summaryText = `SunSeat Recommendation: ${fromName} → ${toName}${viaStr} (${query.departureDate} at ${formattedTime})\nBest Side: ${sideLabel}\nTop Seats (${query.busLayout}): ${analysis.topRecommendedSeatIds.join(', ')}\nTip: ${analysis.bookingCheatSheet}\nLink: ${shareUrl}`;

  const copyText = async (text: string, type: 'link' | 'summary') => {
    try {
      await navigator.clipboard.writeText(text);
      if (type === 'link') {
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2000);
      } else {
        setCopiedSummary(true);
        setTimeout(() => setCopiedSummary(false), 2000);
      }
    } catch {
      // Fallback ignored
    }
  };

  const handleExportPng = async (preferNativeShare: boolean) => {
    setExportingPng(true);
    setPngStatus(null);
    try {
      const { blob, fileName } = await generateSeatCardPngBlob(query, analysis);
      const file = new File([blob], fileName, { type: 'image/png' });

      if (
        preferNativeShare &&
        typeof navigator.share === 'function' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({
          title: `SunSeat: ${fromName} → ${toName}`,
          text: `${sideLabel} · Top seats: ${analysis.topRecommendedSeatIds.slice(0, 4).join(', ')}`,
          files: [file],
        });
        setPngStatus('Shared PNG card!');
        return;
      }

      // Trigger clean browser download
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      setPngStatus('PNG card downloaded! Ready to share on WhatsApp.');
    } catch (err: any) {
      if (err?.name !== 'AbortError') {
        setPngStatus('Could not generate PNG on this browser.');
      }
    } finally {
      setExportingPng(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="w-full max-w-md overflow-hidden rounded-t-3xl border border-pink-200 bg-white shadow-2xl sm:rounded-3xl dark:border-pink-900/60 dark:bg-[#211224]">
        <div className="flex items-center justify-between border-b border-pink-100 px-5 py-4 dark:border-pink-900/50">
          <div className="flex items-center gap-2">
            <Share2 className="h-4 w-4 text-pink-600 dark:text-pink-400" />
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {t.shareModalTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-pink-50 hover:text-pink-700 dark:hover:bg-pink-950"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3.5 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <div className="rounded-2xl border border-pink-300/40 bg-gradient-to-br from-pink-600 via-rose-600 to-pink-700 p-4 text-white shadow-lg">
            <div className="flex items-center justify-between text-[11px] font-semibold tracking-wider text-pink-100 uppercase">
              <span>SunSeat Pick</span>
              <span>{query.departureDate} · {formattedTime}</span>
            </div>
            <div className="font-display mt-1.5 text-lg font-bold">
              {fromName} → {toName}
            </div>
            {viaStr && <div className="text-xs font-medium text-pink-100">{viaStr.trim()}</div>}
            <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-white/15 p-2.5 text-xs backdrop-blur-xs">
              <div>
                <span className="block text-[10px] text-pink-100 uppercase">Recommended</span>
                <span className="font-bold text-emerald-200">{sideLabel}</span>
              </div>
              <div>
                <span className="block text-[10px] text-pink-100 uppercase">Top Seats</span>
                <span className="font-mono-tech font-bold text-white">
                  {analysis.topRecommendedSeatIds.slice(0, 4).join(', ')}
                </span>
              </div>
            </div>
            <p className="mt-2.5 text-xs text-pink-50">{analysis.bookingCheatSheet}</p>
          </div>

          {/* WhatsApp Image Card Export Buttons */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={exportingPng}
              onClick={() => handleExportPng(true)}
              className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-500 disabled:opacity-50"
            >
              {exportingPng ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ImageDown className="h-4 w-4" />
              )}
              <span>{t.shareWhatsappPng}</span>
            </button>

            <button
              type="button"
              disabled={exportingPng}
              onClick={() => handleExportPng(false)}
              className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-50 px-3 py-2.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 disabled:opacity-50 dark:bg-emerald-950/40 dark:text-emerald-200"
            >
              <Download className="h-4 w-4" />
              <span>{t.savePngCard}</span>
            </button>
          </div>

          {pngStatus && (
            <p className="text-center text-xs font-medium text-emerald-700 dark:text-emerald-300">
              {pngStatus}
            </p>
          )}

          {/* Link & Text Copy Buttons */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => copyText(shareUrl, 'link')}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-pink-200 px-3 py-2.5 text-xs font-semibold text-slate-800 transition hover:bg-pink-50 dark:border-pink-800 dark:text-pink-100 dark:hover:bg-pink-950"
            >
              {copiedLink ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
              {copiedLink ? '✓' : t.copyLink}
            </button>
            <button
              type="button"
              onClick={() => copyText(summaryText, 'summary')}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-pink-600 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-pink-500"
            >
              {copiedSummary ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
              {copiedSummary ? '✓' : t.copyText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
