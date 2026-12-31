import type { DailyReportResponse } from '../types';
import {
  formatLocalizedMemberCount,
  formatLocalizedSplit,
  LANG_LOCALE_MAP,
  TRANSLATIONS,
  type AppLanguage,
} from './i18n';

export function formatWorkDuration(days: number): string {
  const rounded = Math.round(days * 10) / 10;
  const label = Number.isInteger(rounded) ? `${rounded}` : rounded.toFixed(1);
  return `${label} ${rounded === 1 ? 'Day' : 'Days'}`;
}

export function formatMemberCount(count: number): string {
  return `${count} ${count === 1 ? 'Member' : 'Members'}`;
}

export function formatAttendanceSplit(fullDayCount: number, halfDayCount: number): string {
  const parts: string[] = [];
  if (fullDayCount > 0) parts.push(`${fullDayCount} Full Day`);
  if (halfDayCount > 0) parts.push(`${halfDayCount} Half Day`);
  return parts.length > 0 ? parts.join(' + ') : '0 Members';
}

export function formatDisplayDate(isoDate: string, lang: AppLanguage = 'en'): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) return isoDate;
  const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  return new Intl.DateTimeFormat(LANG_LOCALE_MAP[lang], {
    timeZone: 'UTC',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(dt);
}

export function formatLongDate(isoDate: string, lang: AppLanguage = 'en'): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) return isoDate;
  const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  return new Intl.DateTimeFormat(LANG_LOCALE_MAP[lang], {
    timeZone: 'UTC',
    weekday: 'short',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(dt);
}

export function formatMonthYearLocalized(isoDate: string, lang: AppLanguage = 'en'): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1));
  return new Intl.DateTimeFormat(LANG_LOCALE_MAP[lang], {
    timeZone: 'UTC',
    month: 'long',
    year: 'numeric',
  }).format(dt);
}

export function formatTimestamp(
  isoTimestamp: string,
  timeZone = 'Asia/Kolkata',
  lang: AppLanguage = 'en'
): string {
  try {
    return new Intl.DateTimeFormat(LANG_LOCALE_MAP[lang], {
      timeZone,
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(isoTimestamp));
  } catch {
    return new Date(isoTimestamp).toLocaleString();
  }
}

export function getLocalTodayIso(): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const y = parts.find((p) => p.type === 'year')?.value ?? '2026';
  const m = parts.find((p) => p.type === 'month')?.value ?? '01';
  const d = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${y}-${m}-${d}`;
}

export function buildDailyReportWhatsAppUrl(
  report: DailyReportResponse,
  lang: AppLanguage = 'en'
): string {
  const t = TRANSLATIONS[lang];
  const formattedDate = formatDisplayDate(report.date, lang);
  const teamLines = report.teams.map((tm) => {
    const split =
      tm.presentToday > 0 ? ` (${formatLocalizedSplit(tm.fullDayToday, tm.halfDayToday, t)})` : '';
    return `• ${tm.teamName}: *${formatLocalizedMemberCount(tm.presentToday, t)}*${split}`;
  });

  const text = [
    `*${report.siteName}*`,
    `${t.dateCol}: ${formattedDate}`,
    ``,
    ...(teamLines.length > 0 ? teamLines : [t.noMarkedTeamsToday]),
    ``,
    t.attendanceUpdatedSuccess,
  ].join('\n');

  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function buildTeamHeadPortalWhatsAppUrl(params: {
  headName: string;
  teamNames: string[];
  url: string;
  lang?: AppLanguage;
}): string {
  const t = TRANSLATIONS[params.lang ?? 'en'];
  const teamsText = params.teamNames.join(', ');
  const text = [
    `*WorkTrack — ${t.navMarkAttendance}*`,
    ``,
    `${t.teamHeadBadge}: *${params.headName}*`,
    `${t.teamCol}: *${teamsText}*`,
    ``,
    params.url,
  ].join('\n');
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try {
      const ok = document.execCommand('copy');
      document.body.removeChild(area);
      return ok;
    } catch {
      document.body.removeChild(area);
      return false;
    }
  }
}

export function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(',');
  const mimeMatch = header?.match(/:(.*?);/);
  const mime = mimeMatch?.[1] ?? 'image/png';
  const binary = atob(base64 ?? '');
  const array = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    array[i] = binary.charCodeAt(i);
  }
  return new Blob([array], { type: mime });
}

export function canSharePngFile(fileName: string): boolean {
  if (typeof navigator === 'undefined' || typeof navigator.canShare !== 'function') {
    return false;
  }
  try {
    const testFile = new File([new Uint8Array([137, 80, 78, 71])], fileName, {
      type: 'image/png',
    });
    return navigator.canShare({ files: [testFile] });
  } catch {
    return false;
  }
}
