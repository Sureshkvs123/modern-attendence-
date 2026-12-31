import { forwardRef } from 'react';
import { Calendar, CheckCircle2, Clock, Sun } from 'lucide-react';
import {
  formatLocalizedMemberCount,
  TRANSLATIONS,
  type AppLanguage,
} from '../lib/i18n';
import { formatLongDate, formatTimestamp } from '../lib/format';
import type { DailyReportResponse } from '../types';

interface PngReportCardProps {
  report: DailyReportResponse;
  lang?: AppLanguage;
}

/**
 * Clean, Proper, Elderly-Friendly Daily Attendance Photo Card (600px -> 1200px @ 2x PNG).
 * - Shows ONLY teams that marked attendance on the selected date.
 * - Zero Absent column, zero Total Present clutter, zero Team Head contacts, zero worker names.
 * - Displays Team Name, Full Day (Blue), Half Day (Orange), and Present clearly across all 5 languages.
 */
export const PngReportCard = forwardRef<HTMLDivElement, PngReportCardProps>(
  ({ report, lang = 'en' }, ref) => {
    const t = TRANSLATIONS[lang];
    const formattedDate = formatLongDate(report.date, lang);
    const generatedLabel = formatTimestamp(report.generatedAt, report.timezone, lang);

    return (
      <div
        ref={ref}
        style={{
          width: 600,
          backgroundColor: '#FFFFFF',
          fontFamily:
            "'Plus Jakarta Sans', 'Inter', 'Noto Sans Tamil', 'Noto Sans Devanagari', 'Noto Sans Malayalam', 'Noto Sans Telugu', system-ui, sans-serif",
          color: '#0B192C',
          borderRadius: 24,
          overflow: 'hidden',
          border: '1.5px solid #CBD5E1',
          boxShadow: '0 22px 50px -18px rgba(7, 26, 47, 0.28)',
        }}
      >
        {/* Clean Ocean-Navy Header */}
        <div
          style={{
            position: 'relative',
            background: 'linear-gradient(135deg, #071A2F 0%, #0D3559 58%, #026699 100%)',
            padding: '22px 26px',
            color: '#FFFFFF',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 14,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 13 }}>
              <div
                style={{
                  width: 50,
                  height: 50,
                  borderRadius: 14,
                  backgroundColor: '#FFFFFF',
                  padding: 4,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 8px 20px rgba(0, 0, 0, 0.25)',
                  flexShrink: 0,
                }}
              >
                <img
                  src="/worktrack-logo.png"
                  alt="WorkTrack"
                  crossOrigin="anonymous"
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
              </div>
              <div>
                <div
                  style={{
                    fontSize: 24,
                    fontWeight: 800,
                    letterSpacing: '-0.03em',
                    lineHeight: 1.1,
                  }}
                >
                  Work<span style={{ color: '#FDBA74' }}>Track</span>
                </div>
                {report.siteName.trim().toLowerCase() !== 'worktrack' && (
                  <div
                    style={{
                      fontSize: 11.5,
                      fontWeight: 700,
                      color: '#BAE6FD',
                      textTransform: 'uppercase',
                      letterSpacing: '0.07em',
                      marginTop: 4,
                    }}
                  >
                    {report.siteName}
                  </div>
                )}
              </div>
            </div>

            <div
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.14)',
                border: '1.5px solid rgba(253, 186, 116, 0.55)',
                borderRadius: 999,
                padding: '8px 15px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                fontSize: 13,
                fontWeight: 700,
                color: '#FFFFFF',
                whiteSpace: 'nowrap',
              }}
            >
              <Calendar size={14} color="#FDBA74" />
              <span>{formattedDate}</span>
            </div>
          </div>
        </div>

        {/* Clean Signature Blue-to-Orange Accent Divider */}
        <div
          style={{
            height: 4,
            background: 'linear-gradient(90deg, #0273A8 0%, #38BDF8 48%, #F58220 100%)',
          }}
        />

        {/* Proper Structured Marked-Teams Table: Team | Full Day | Half Day | Present (NO Absent) */}
        <div style={{ padding: '20px 22px 22px', backgroundColor: '#F5F8FC' }}>
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 18,
              border: '1.5px solid #D5E2EE',
              overflow: 'hidden',
              boxShadow: '0 6px 20px -12px rgba(7, 26, 47, 0.14)',
            }}
          >
            {/* Aligned Table Column Headers */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '13px 16px',
                backgroundColor: '#EDF5FC',
                borderBottom: '1.5px solid #D1E3F2',
              }}
            >
              <div
                style={{
                  flex: 1,
                  fontSize: 12,
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: '#0F2942',
                }}
              >
                {t.teamCol}
              </div>

              <div
                style={{
                  width: 92,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 4,
                  fontSize: 11.5,
                  fontWeight: 800,
                  color: '#025B87',
                  textAlign: 'center',
                  flexShrink: 0,
                }}
              >
                <Sun size={13} color="#0273A8" style={{ flexShrink: 0 }} />
                <span>{t.fullDay}</span>
              </div>

              <div
                style={{
                  width: 92,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 4,
                  fontSize: 11.5,
                  fontWeight: 800,
                  color: '#C2590A',
                  textAlign: 'center',
                  flexShrink: 0,
                }}
              >
                <Clock size={13} color="#F58220" style={{ flexShrink: 0 }} />
                <span>{t.halfDay}</span>
              </div>

              <div
                style={{
                  width: 118,
                  textAlign: 'right',
                  fontSize: 12,
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: '#0F2942',
                  flexShrink: 0,
                }}
              >
                {t.presentCol}
              </div>
            </div>

            {report.teams.length === 0 ? (
              <div
                style={{
                  padding: '32px 18px',
                  textAlign: 'center',
                  fontSize: 14,
                  fontWeight: 700,
                  color: '#475569',
                }}
              >
                {t.noMarkedTeamsToday}
              </div>
            ) : (
              <div>
                {report.teams.map((team, idx) => {
                  const isLast = idx === report.teams.length - 1;

                  return (
                    <div
                      key={team.teamId}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: '15px 16px',
                        backgroundColor: idx % 2 === 0 ? '#FFFFFF' : '#F9FCFF',
                        borderBottom: isLast ? 'none' : '1px solid #E5EEF6',
                      }}
                    >
                      {/* Team Index + Large Readable Name + Group */}
                      <div
                        style={{
                          flex: 1,
                          minWidth: 0,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 12,
                        }}
                      >
                        <div
                          style={{
                            width: 30,
                            height: 30,
                            borderRadius: 10,
                            backgroundColor: '#E6F4FC',
                            border: '1.5px solid #9CD2EF',
                            color: '#025B87',
                            fontSize: 13.5,
                            fontWeight: 800,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          {idx + 1}
                        </div>

                        <div style={{ minWidth: 0 }}>
                          <div
                            style={{
                              fontSize: 17.5,
                              fontWeight: 800,
                              color: '#0B192C',
                              lineHeight: 1.2,
                            }}
                          >
                            {team.teamName}
                          </div>
                          <div
                            style={{
                              fontSize: 12.5,
                              fontWeight: 600,
                              color: '#64748B',
                              marginTop: 3,
                            }}
                          >
                            {team.departmentName}
                          </div>
                        </div>
                      </div>

                      {/* Full Day Count Column (Ocean Blue) */}
                      <div
                        style={{
                          width: 92,
                          display: 'flex',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {team.fullDayToday > 0 ? (
                          <span
                            style={{
                              minWidth: 50,
                              textAlign: 'center',
                              backgroundColor: '#E6F4FC',
                              border: '1.5px solid #9CD2EF',
                              color: '#025B87',
                              fontSize: 17,
                              fontWeight: 800,
                              padding: '5px 12px',
                              borderRadius: 12,
                              lineHeight: 1.15,
                            }}
                          >
                            {team.fullDayToday}
                          </span>
                        ) : (
                          <span style={{ fontSize: 16, fontWeight: 700, color: '#B6C4D2' }}>—</span>
                        )}
                      </div>

                      {/* Half Day Count Column (Warm Orange) */}
                      <div
                        style={{
                          width: 92,
                          display: 'flex',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {team.halfDayToday > 0 ? (
                          <span
                            style={{
                              minWidth: 50,
                              textAlign: 'center',
                              backgroundColor: '#FFF3E6',
                              border: '1.5px solid #FBC898',
                              color: '#C2590A',
                              fontSize: 17,
                              fontWeight: 800,
                              padding: '5px 12px',
                              borderRadius: 12,
                              lineHeight: 1.15,
                            }}
                          >
                            {team.halfDayToday}
                          </span>
                        ) : (
                          <span style={{ fontSize: 16, fontWeight: 700, color: '#B6C4D2' }}>—</span>
                        )}
                      </div>

                      {/* Per-Team Present Pill */}
                      <div
                        style={{
                          width: 118,
                          display: 'flex',
                          justifyContent: 'flex-end',
                          flexShrink: 0,
                        }}
                      >
                        <span
                          style={{
                            background: 'linear-gradient(135deg, #0273A8 0%, #0A5382 100%)',
                            color: '#FFFFFF',
                            fontSize: 13.5,
                            fontWeight: 800,
                            padding: '7px 13px',
                            borderRadius: 999,
                            whiteSpace: 'nowrap',
                            boxShadow: '0 5px 12px -5px rgba(2, 115, 168, 0.5)',
                          }}
                        >
                          {formatLocalizedMemberCount(team.presentToday, t)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Crisp Footer Bar */}
        <div
          style={{
            background: 'linear-gradient(135deg, #071A2F 0%, #0E2A47 100%)',
            padding: '15px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            color: '#FFFFFF',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontSize: 13,
              fontWeight: 700,
              color: '#E0F2FE',
            }}
          >
            <CheckCircle2 size={17} color="#34D399" />
            <span>{t.attendanceUpdatedSuccess}</span>
          </div>
          <div style={{ fontSize: 12, color: '#FDBA74', fontWeight: 700 }}>
            {generatedLabel}
          </div>
        </div>
      </div>
    );
  }
);

PngReportCard.displayName = 'PngReportCard';
