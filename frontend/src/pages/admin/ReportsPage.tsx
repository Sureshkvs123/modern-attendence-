import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { toPng } from 'html-to-image';
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  Download,
  FileImage,
  Info,
  Loader2,
  MessageCircle,
  RefreshCw,
  Share2,
  Sun,
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAutoDailyRollover } from '../../hooks/useAutoDailyRollover';
import { useLiveUpdates } from '../../hooks/useLiveUpdates';
import { apiFetch } from '../../lib/api';
import {
  buildDailyReportWhatsAppUrl,
  canSharePngFile,
  dataUrlToBlob,
  formatDisplayDate,
  getLocalTodayIso,
} from '../../lib/format';
import type { DailyReportResponse } from '../../types';
import { AdminLayout } from '../../components/AdminLayout';
import { LanguageSwitcher } from '../../components/LanguageSwitcher';
import { PngReportCard } from '../../components/PngReportCard';
import { ErrorBanner, LoadingState } from '../../components/StatusStates';

export function ReportsPage() {
  const { lang, t } = useLanguage();
  const [date, setDate] = useState(getLocalTodayIso());
  const [report, setReport] = useState<DailyReportResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [generatingPng, setGeneratingPng] = useState(false);
  const [pngDataUrl, setPngDataUrl] = useState<string | null>(null);
  const [shareStatus, setShareStatus] = useState<string | null>(null);

  const [previewScale, setPreviewScale] = useState(1);
  const [cardHeight, setCardHeight] = useState(360);

  const cardRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const scaleWrapperRef = useRef<HTMLDivElement | null>(null);
  const stageContainerRef = useRef<HTMLDivElement | null>(null);

  // Automatically scale the 600px PNG preview card down smoothly on narrow phones
  // and measure real card height so there is zero clipping or excess whitespace!
  useEffect(() => {
    const updateMetrics = () => {
      if (stageContainerRef.current) {
        const available = stageContainerRef.current.clientWidth - 24;
        setPreviewScale(available < 600 ? Math.max(0.48, available / 600) : 1);
      }
      if (cardRef.current) {
        setCardHeight(cardRef.current.offsetHeight || 360);
      }
    };
    updateMetrics();
    window.addEventListener('resize', updateMetrics);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && cardRef.current) {
      ro = new ResizeObserver(updateMetrics);
      ro.observe(cardRef.current);
      if (stageContainerRef.current) ro.observe(stageContainerRef.current);
    }

    return () => {
      window.removeEventListener('resize', updateMetrics);
      ro?.disconnect();
    };
  }, [report, lang]);

  const fileName = `worktrack-attendance-${date}-${lang}.png`;
  const nativeFileShareSupported = canSharePngFile(fileName);

  const loadReport = useCallback(async () => {
    setLoading(true);
    setError(null);
    setPngDataUrl(null);
    setShareStatus(null);
    try {
      const res = await apiFetch<DailyReportResponse>(
        `/admin/reports/daily?date=${encodeURIComponent(date)}`
      );
      setReport(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch daily report data.');
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => {
    void loadReport();
  }, [loadReport]);

  // Reset cached PNG when language changes so download uses newly selected script!
  useEffect(() => {
    setPngDataUrl(null);
  }, [lang]);

  useLiveUpdates(() => {
    void loadReport();
  });

  // Auto-roll to the fresh new day at midnight / next morning
  useAutoDailyRollover((newToday, prevToday) => {
    setDate((current) => (current === prevToday ? newToday : current));
  });

  const handleStageMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!stageRef.current || document.documentElement.classList.contains('wt-reduce-motion')) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    stageRef.current.style.transform = `perspective(1400px) rotateX(${(-ny * 5).toFixed(
      2
    )}deg) rotateY(${(nx * 6).toFixed(2)}deg) translateY(-3px)`;
  };

  const handleStageMouseLeave = () => {
    if (!stageRef.current) return;
    stageRef.current.style.transform = '';
  };

  const generateHighDpiPng = async (): Promise<string> => {
    if (!cardRef.current) {
      throw new Error('Report card preview is not ready yet.');
    }

    // Temporarily reset 3D preview tilt AND mobile scale wrapper while capturing so the PNG is flat & full 1200px HD
    const prevStageTransform = stageRef.current?.style.transform ?? '';
    const prevScaleTransform = scaleWrapperRef.current?.style.transform ?? '';
    if (stageRef.current) stageRef.current.style.transform = 'none';
    if (scaleWrapperRef.current) scaleWrapperRef.current.style.transform = 'none';

    const options = {
      pixelRatio: 2,
      cacheBust: true,
      backgroundColor: '#F5F8FC',
    };

    try {
      try {
        return await toPng(cardRef.current, options);
      } catch {
        return await toPng(cardRef.current, { ...options, skipFonts: true });
      }
    } finally {
      if (stageRef.current) stageRef.current.style.transform = prevStageTransform;
      if (scaleWrapperRef.current) scaleWrapperRef.current.style.transform = prevScaleTransform;
    }
  };

  const handleDownloadPng = async () => {
    setGeneratingPng(true);
    setShareStatus(null);
    setError(null);
    try {
      const dataUrl = pngDataUrl ?? (await generateHighDpiPng());
      setPngDataUrl(dataUrl);

      const link = document.createElement('a');
      link.download = fileName;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setShareStatus(t.pngDownloadedMsg);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate PNG image.');
    } finally {
      setGeneratingPng(false);
    }
  };

  const handleNativeShare = async () => {
    if (!report) return;
    setGeneratingPng(true);
    setShareStatus(null);
    setError(null);
    try {
      const dataUrl = pngDataUrl ?? (await generateHighDpiPng());
      setPngDataUrl(dataUrl);

      const blob = dataUrlToBlob(dataUrl);
      const pngFile = new File([blob], fileName, { type: 'image/png' });

      if (navigator.canShare && navigator.canShare({ files: [pngFile] })) {
        await navigator.share({
          files: [pngFile],
          title: `WorkTrack — ${formatDisplayDate(report.date, lang)}`,
          text: `${report.siteName} · ${formatDisplayDate(report.date, lang)}`,
        });
        setShareStatus(t.attendanceUpdatedSuccess);
      } else {
        setShareStatus(t.reportShareDesktopHint);
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      setError(err instanceof Error ? err.message : 'Unable to share PNG report.');
    } finally {
      setGeneratingPng(false);
    }
  };

  const handleGeneratePreview = async () => {
    setGeneratingPng(true);
    setShareStatus(null);
    setError(null);
    try {
      const dataUrl = await generateHighDpiPng();
      setPngDataUrl(dataUrl);
      setShareStatus(t.pngGeneratedMsg);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate PNG report.');
    } finally {
      setGeneratingPng(false);
    }
  };

  return (
    <AdminLayout title={t.reportPageTitle} subtitle={t.reportPageSubtitle}>
      <div className="space-y-5">
        {/* Controls Toolbar with Language Selector for the Report Card */}
        <div className="wt-card flex flex-col gap-4 p-5 xl:flex-row xl:items-end xl:justify-between">
          <div className="flex flex-wrap items-end gap-3">
            <div className="w-full sm:w-52">
              <label htmlFor="report-date" className="wt-label">
                {t.reportDateLabel}
              </label>
              <div className="relative">
                <CalendarDays className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-[#0273A8]" />
                <input
                  id="report-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value || getLocalTodayIso())}
                  className="wt-input pl-9"
                />
              </div>
            </div>
            <button type="button" onClick={() => void loadReport()} className="wt-btn-secondary py-2.5">
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              {t.refreshLiveData}
            </button>
          </div>

          <LanguageSwitcher variant="bar" />
        </div>

        {error && <ErrorBanner message={error} onRetry={() => void loadReport()} />}

        {loading && !report ? (
          <LoadingState label={t.loadingData} />
        ) : report ? (
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            {/* Share Controls Column */}
            <div className="space-y-4 xl:col-span-5">
              <div className="wt-card space-y-5 p-6">
                <div>
                  <h2 className="text-lg font-extrabold tracking-[-0.02em] text-[#0B192C]">
                    {t.dailySummaryImage}
                  </h2>
                  <p className="mt-1 text-sm font-medium text-[#52657A]">
                    {formatDisplayDate(report.date, lang)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 rounded-[20px] border border-[#CFE3F2] bg-[#F5FAFE] px-4 py-3.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F4FC] px-3 py-1.5 text-xs font-extrabold text-[#025B87] ring-1 ring-[#9CD2EF]">
                    <Sun className="h-3.5 w-3.5 text-[#0273A8]" />
                    {t.fullDay}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF3E6] px-3 py-1.5 text-xs font-extrabold text-[#C2590A] ring-1 ring-[#FBC898]">
                    <Clock className="h-3.5 w-3.5 text-[#F58220]" />
                    {t.halfDay}
                  </span>
                  <span className="rounded-full bg-[#0B192C] px-3 py-1.5 text-xs font-extrabold text-white tabular-nums">
                    {report.teams.length}{' '}
                    {report.teams.length === 1 ? t.teamSingular : t.teamPlural}
                  </span>
                </div>

                <div className="space-y-2.5">
                  <button
                    type="button"
                    disabled={generatingPng}
                    onClick={() => void handleGeneratePreview()}
                    className="wt-btn-lavender w-full py-3"
                  >
                    {generatingPng ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <FileImage className="h-4 w-4" />
                    )}
                    {generatingPng ? t.renderingPngBtn : t.generatePngBtn}
                  </button>

                  {nativeFileShareSupported ? (
                    <button
                      type="button"
                      disabled={generatingPng}
                      onClick={() => void handleNativeShare()}
                      className="wt-btn-whatsapp w-full py-3"
                    >
                      <Share2 className="h-4 w-4" />
                      {t.shareSheetBtn}
                    </button>
                  ) : null}

                  <button
                    type="button"
                    disabled={generatingPng}
                    onClick={() => void handleDownloadPng()}
                    className="wt-btn-primary w-full py-3"
                  >
                    <Download className="h-4 w-4" />
                    {t.downloadPngBtn}
                  </button>

                  <a
                    href={buildDailyReportWhatsAppUrl(report, lang)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="wt-btn-whatsapp w-full py-3"
                  >
                    <MessageCircle className="h-4 w-4" />
                    {t.shareWhatsappBtn}
                  </a>
                </div>

                {shareStatus && (
                  <div className="wt-slide-down flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-800">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{shareStatus}</span>
                  </div>
                )}

                <div className="flex items-start gap-2.5 rounded-2xl border border-[#DCE7F3] bg-[#F7FAFE] p-4 text-xs font-medium text-[#475569]">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0273A8]" />
                  <p>
                    {nativeFileShareSupported
                      ? t.reportShareMobileHint
                      : t.reportShareDesktopHint}
                  </p>
                </div>
              </div>
            </div>

            {/* Interactive 3D Floating Card Preview Stage (scales smoothly on phones, 1200px HD on export) */}
            <div className="xl:col-span-7">
              <div
                ref={stageContainerRef}
                onMouseMove={handleStageMouseMove}
                onMouseLeave={handleStageMouseLeave}
                className="wt-3d-stage wt-card relative overflow-hidden bg-gradient-to-br from-[#E6EFF8] via-[#EEF1F8] to-[#FCEEE2] p-4 sm:p-8"
              >
                <div className="mb-4 flex items-center justify-between text-xs font-bold text-[#334155]">
                  <span>{t.preview3dLabel}</span>
                  {pngDataUrl && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-0.5 text-[11px] font-extrabold text-emerald-800">
                      {t.pngReadyBadge}
                    </span>
                  )}
                </div>

                <div
                  className="flex justify-center overflow-hidden py-2"
                  style={
                    previewScale < 1
                      ? { height: `${Math.ceil(cardHeight * previewScale) + 20}px` }
                      : undefined
                  }
                >
                  <div
                    ref={scaleWrapperRef}
                    style={
                      previewScale < 1
                        ? {
                            transform: `scale(${previewScale})`,
                            transformOrigin: 'top center',
                          }
                        : undefined
                    }
                  >
                    <div
                      ref={stageRef}
                      className="wt-report-3d-float transition-transform duration-300 ease-out"
                    >
                      <PngReportCard ref={cardRef} report={report} lang={lang} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </AdminLayout>
  );
}
