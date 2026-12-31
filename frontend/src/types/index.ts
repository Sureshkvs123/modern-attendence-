export type UserRole = 'admin' | 'team_head';

export interface Department {
  id: string;
  name: string;
  teamCount?: number;
  createdAt?: string;
}

export interface Team {
  id: string;
  name: string;
  departmentId: string;
  departmentName: string;
  totalStrength: number;
  isActive: boolean;
  headCount?: number;
}

export interface AuthUserProfile {
  id: string;
  role: UserRole;
  fullName: string;
  assignedTeams: Team[];
}

export interface TeamSummary {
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

export interface RecentActivityItem {
  id: string;
  teamId: string;
  teamName: string;
  departmentName: string;
  attendanceDate: string;
  workersPresent: number;
  fullDayCount: number;
  halfDayCount: number;
  absentCount: number;
  totalStrength: number;
  dayValue: number;
  markedByName: string;
  markedByRole: string;
  markedAt: string;
}

export interface DashboardResponse {
  date: string;
  serverToday: string;
  siteName: string;
  timezone: string;
  kpis: {
    totalTeamCapacity: number;
    todayWorkersPresent: number;
    activeTeams: number;
    teamsWorkingToday: number;
    totalPersonDaysCumulative: number;
  };
  departments: Array<{ id: string; name: string }>;
  teamSummaries: TeamSummary[];
  chartData: Array<{
    teamId: string;
    teamName: string;
    present: number;
    strength: number;
    percent: number;
    workDurationDays: number;
    personDays: number;
  }>;
  recentActivity: RecentActivityItem[];
}

export interface AttendanceRecordRow {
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

export interface AttendanceRecordsResponse {
  timezone?: string;
  records: AttendanceRecordRow[];
  totals: {
    workersPresent: number;
    personDays: number;
    workDurationDays: number;
  };
}

export interface TeamHeadItem {
  id: string;
  fullName: string;
  createdAt: string;
  teams: Array<{
    id: string;
    teamId: string;
    teamName: string;
    departmentName: string;
    assignedAt: string;
  }>;
}

export interface DailyReportResponse {
  siteName: string;
  date: string;
  timezone: string;
  generatedAt: string;
  summary: {
    totalPresent: number;
    totalFullDay: number;
    totalHalfDay: number;
    totalAbsent: number;
    totalStrength: number;
    overallPercent: number;
    activeTeamsWorking: number;
    totalActiveTeams: number;
    totalPersonDaysCumulative: number;
  };
  teams: Array<{
    teamId: string;
    teamName: string;
    departmentName: string;
    presentToday: number;
    fullDayToday: number;
    halfDayToday: number;
    absentToday: number;
    markedAt: string | null;
    totalStrength: number;
    attendancePercent: number;
    todayDayValue: number | null;
    workDurationDays: number;
    workDurationLabel: string;
    personDays: number;
  }>;
}

export interface AppSettings {
  site_name: string;
  default_day_value: 0.5 | 1.0;
  timezone: string;
}

export interface AuditLogItem {
  id: string;
  actorId: string | null;
  actorName: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface HeadDashboardResponse {
  date: string;
  serverToday: string;
  siteName: string;
  timezone: string;
  assignedTeams: Team[];
  selectedTeamId: string | null;
  summaries: TeamSummary[];
}

export interface UndoActionItem {
  id: string;
  actionType: string;
  summary: string;
  createdAt: string;
}

export interface UndoLatestResponse {
  latest: UndoActionItem | null;
  availableCount: number;
}

export interface UndoExecuteResponse extends UndoLatestResponse {
  undone: boolean;
  summary: string;
}

export interface DiskBackupFile {
  fileName: string;
  kind: 'daily' | 'manual' | 'pre-restore';
  createdAt: string;
  sizeBytes: number;
}

export interface StorageOverview {
  status: 'permanent';
  engine: string;
  databasePath: string;
  backupDirectory: string;
  databaseSizeBytes: number;
  counts: {
    daysRecorded: number;
    attendanceEntries: number;
    teams: number;
    departments: number;
    teamHeads: number;
  };
  dateRange: {
    firstDate: string | null;
    lastDate: string | null;
  };
  backups: DiskBackupFile[];
}
