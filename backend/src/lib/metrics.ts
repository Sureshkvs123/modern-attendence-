/**
 * Pure WorkTrack aggregation & Work Duration vs. Person-Days calculation engine.
 *
 * CRITICAL DOMAIN RULE:
 *   - Person-Days = total workers present accumulated across dates
 *     (e.g., Day 1: 10 + Day 2: 10 + Day 3: 5 = 25 Person-Days).
 *   - Team Work Duration (Days) = sum of team_attendance.day_value (0.5 or 1.0)
 *     across dates the team worked (workers_present > 0)
 *     (e.g., 1.0 + 1.0 + 0.5 = 2.5 Days).
 *   These two metrics MUST NEVER be conflated.
 */

export interface TeamMeta {
  id: string;
  name: string;
  departmentId: string;
  departmentName: string;
  totalStrength: number;
  isActive: boolean;
}

export interface TeamAttendanceEntry {
  id: string;
  teamId: string;
  attendanceDate: string;
  workersPresent: number;
  fullDayCount: number;
  halfDayCount: number;
  absentCount: number;
  dayValue: number;
  note: string | null;
  markedBy: string | null;
  markedByName: string;
  markedByRole: string;
  markedAt: string;
  updatedAt: string;
}

export interface TeamSummaryMetric {
  teamId: string;
  teamName: string;
  departmentId: string;
  departmentName: string;
  totalStrength: number;
  isActive: boolean;
  presentToday: number;
  todayFullDayCount: number;
  todayHalfDayCount: number;
  todayAbsentCount: number;
  attendancePercent: number;
  todayRecordId: string | null;
  todayDayValue: number | null;
  todayNote: string | null;
  todayMarkedBy: string | null;
  todayMarkedAt: string | null;
  workDurationDays: number;
  personDays: number;
  isWorkingToday: boolean;
}

export interface AggregatedTeamDayRow {
  id: string;
  sessionDate: string;
  teamId: string;
  teamName: string;
  departmentId: string;
  departmentName: string;
  totalStrength: number;
  workersPresent: number;
  fullDayCount: number;
  halfDayCount: number;
  absentCount: number;
  attendancePercent: number;
  dayValue: number;
  personDays: number;
  note: string | null;
  markedByName: string;
  markedByRole: string;
  markedAt: string;
}

export function roundToOneDecimal(n: number): number {
  return Math.round(n * 10) / 10;
}

export function computeAttendancePercent(present: number, totalStrength: number): number {
  if (totalStrength <= 0) return 0;
  return Math.round((present / totalStrength) * 100);
}

export function normalizeDayValue(raw: unknown): 0.5 | 1.0 {
  const num = typeof raw === 'string' ? Number.parseFloat(raw) : Number(raw);
  return num === 0.5 ? 0.5 : 1.0;
}

/**
 * Resolves Full Day + Half Day counts cleanly from either:
 *  - explicit `fullDayCount` / `halfDayCount` (supports BOTH Full Day & Half Day workers on the same day!)
 *  - or legacy `workersPresent` + `dayValue`.
 */
export function resolveAttendanceCounts(input: {
  workersPresent?: number;
  fullDayCount?: number;
  halfDayCount?: number;
  dayValue?: 0.5 | 1.0;
  defaultDayValue: 0.5 | 1.0;
}): { workersPresent: number; fullDayCount: number; halfDayCount: number; dayValue: 0.5 | 1.0 } {
  if (input.fullDayCount !== undefined || input.halfDayCount !== undefined) {
    const full = Math.max(0, Math.floor(input.fullDayCount ?? 0));
    const half = Math.max(0, Math.floor(input.halfDayCount ?? 0));
    const total = full + half;
    const dayValue: 0.5 | 1.0 = full === 0 && half > 0 ? 0.5 : 1.0;
    return { workersPresent: total, fullDayCount: full, halfDayCount: half, dayValue };
  }

  const total = Math.max(0, Math.floor(input.workersPresent ?? 0));
  const dayValue: 0.5 | 1.0 = input.dayValue ?? input.defaultDayValue;
  return {
    workersPresent: total,
    fullDayCount: dayValue === 0.5 ? 0 : total,
    halfDayCount: dayValue === 0.5 ? total : 0,
    dayValue,
  };
}

export function computeTeamSummaries(
  teams: TeamMeta[],
  entries: TeamAttendanceEntry[],
  selectedDate: string
): TeamSummaryMetric[] {
  const todayByTeam = new Map<string, TeamAttendanceEntry>();
  const workDurationByTeam = new Map<string, number>();
  const personDaysByTeam = new Map<string, number>();

  for (const row of entries) {
    if (row.attendanceDate > selectedDate) continue;

    personDaysByTeam.set(
      row.teamId,
      (personDaysByTeam.get(row.teamId) ?? 0) + row.workersPresent
    );

    if (row.workersPresent > 0) {
      workDurationByTeam.set(
        row.teamId,
        (workDurationByTeam.get(row.teamId) ?? 0) + normalizeDayValue(row.dayValue)
      );
    }

    if (row.attendanceDate === selectedDate) {
      todayByTeam.set(row.teamId, row);
    }
  }

  return teams.map((team) => {
    const todayRow = todayByTeam.get(team.id);
    const presentToday = todayRow?.workersPresent ?? 0;
    const todayFullDayCount = todayRow?.fullDayCount ?? 0;
    const todayHalfDayCount = todayRow?.halfDayCount ?? 0;
    const todayAbsentCount = todayRow ? todayRow.absentCount : 0;

    return {
      teamId: team.id,
      teamName: team.name,
      departmentId: team.departmentId,
      departmentName: team.departmentName,
      totalStrength: team.totalStrength,
      isActive: team.isActive,
      presentToday,
      todayFullDayCount,
      todayHalfDayCount,
      todayAbsentCount,
      attendancePercent: computeAttendancePercent(presentToday, team.totalStrength),
      todayRecordId: todayRow?.id ?? null,
      todayDayValue: todayRow ? normalizeDayValue(todayRow.dayValue) : null,
      todayNote: todayRow?.note ?? null,
      todayMarkedBy: todayRow?.markedByName ?? null,
      todayMarkedAt: todayRow?.markedAt ?? null,
      workDurationDays: roundToOneDecimal(workDurationByTeam.get(team.id) ?? 0),
      personDays: personDaysByTeam.get(team.id) ?? 0,
      isWorkingToday: presentToday > 0,
    };
  });
}

export function computeTeamDayRows(
  teamsById: Map<string, TeamMeta>,
  entries: TeamAttendanceEntry[]
): AggregatedTeamDayRow[] {
  const rows: AggregatedTeamDayRow[] = [];

  for (const row of entries) {
    const team = teamsById.get(row.teamId);
    if (!team) continue;

    rows.push({
      id: row.id,
      sessionDate: row.attendanceDate,
      teamId: team.id,
      teamName: team.name,
      departmentId: team.departmentId,
      departmentName: team.departmentName,
      totalStrength: team.totalStrength,
      workersPresent: row.workersPresent,
      fullDayCount: row.fullDayCount,
      halfDayCount: row.halfDayCount,
      absentCount: row.absentCount,
      attendancePercent: computeAttendancePercent(row.workersPresent, team.totalStrength),
      dayValue: normalizeDayValue(row.dayValue),
      personDays: row.workersPresent,
      note: row.note,
      markedByName: row.markedByName,
      markedByRole: row.markedByRole,
      markedAt: row.markedAt,
    });
  }

  return rows.sort((a, b) => {
    if (a.sessionDate !== b.sessionDate) return b.sessionDate.localeCompare(a.sessionDate);
    return a.teamName.localeCompare(b.teamName);
  });
}

export function formatWorkDuration(days: number): string {
  const rounded = roundToOneDecimal(days);
  const label = Number.isInteger(rounded) ? `${rounded}` : rounded.toFixed(1);
  return `${label} ${rounded === 1 ? 'Day' : 'Days'}`;
}
