import ExcelJS from 'exceljs';
import { AppError } from './errors.js';
import { buildPermanentBackupPayload } from './storage.js';

const HIDDEN_BACKUP_SHEET = '_WorkTrack_Backup_Data';
const EXCEL_CELL_CHUNK_SIZE = 28000;

/** Neutralizes leading spreadsheet formula characters (=, +, -, @) on user-entered text cells. */
function safeExcelText(value: string): string {
  const trimmed = value ?? '';
  return /^[=+\-@]/.test(trimmed) ? `'${trimmed}` : trimmed;
}

function formatReadableTime(iso: string, timeZone: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone,
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function styleHeaderRow(row: ExcelJS.Row): void {
  row.height = 28;
  row.eachCell((cell) => {
    cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF0B2545' },
    };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
    cell.border = {
      top: { style: 'thin', color: { argb: 'FF0B2545' } },
      bottom: { style: 'medium', color: { argb: 'FF0273A8' } },
      left: { style: 'thin', color: { argb: 'FF1E3A5F' } },
      right: { style: 'thin', color: { argb: 'FF1E3A5F' } },
    };
  });
}

function styleDataRow(row: ExcelJS.Row, rowIndex: number): void {
  row.height = 23;
  const fillArgb = rowIndex % 2 === 0 ? 'FFFFFFFF' : 'FFF5FAFE';
  row.eachCell((cell) => {
    cell.font = { name: 'Calibri', size: 11, color: { argb: 'FF0B192C' } };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: fillArgb },
    };
    cell.alignment = { vertical: 'middle' };
    cell.border = {
      top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
      bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
      left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
      right: { style: 'thin', color: { argb: 'FFE2E8F0' } },
    };
  });
}

/**
 * Generates a cleanly formatted, human-readable Excel (.xlsx) backup workbook:
 *   1. Daily Attendance (Date, Marked Time, Team Name, Group, Full Day, Half Day, Present, Absent)
 *   2. Teams & Groups
 *   3. Team Heads (Name & Assigned Teams only — zero contact/email)
 * Plus a hidden lossless snapshot sheet so this exact .xlsx file can also be restored cleanly.
 */
export async function buildExcelBackupBuffer(): Promise<Buffer> {
  // Never embed login credentials or password hashes inside downloadable Excel files
  const payload = buildPermanentBackupPayload({ includeCredentials: false });
  const tz = payload.settings.timezone || 'Asia/Kolkata';

  const deptById = new Map(payload.departments.map((d) => [d.id, d.name]));
  const teamById = new Map(payload.teams.map((t) => [t.id, t]));
  const teamsByHeadId = new Map<string, string[]>();
  for (const a of payload.teamHeadAssignments) {
    const tName = teamById.get(a.team_id)?.name;
    if (!tName) continue;
    const list = teamsByHeadId.get(a.user_id) ?? [];
    list.push(tName);
    teamsByHeadId.set(a.user_id, list);
  }

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'WorkTrack';
  workbook.created = new Date();
  workbook.modified = new Date();

  // ---------------------------------------------------------------------------
  // SHEET 1: Daily Attendance (Marked Records Only)
  // ---------------------------------------------------------------------------
  const attSheet = workbook.addWorksheet('Daily Attendance', {
    views: [{ state: 'frozen', ySplit: 1 }],
  });
  attSheet.columns = [
    { header: 'Date', key: 'date', width: 15 },
    { header: 'Marked Time', key: 'time', width: 24 },
    { header: 'Team Name', key: 'team', width: 24 },
    { header: 'Group', key: 'group', width: 22 },
    { header: 'Full Day', key: 'fullDay', width: 13 },
    { header: 'Half Day', key: 'halfDay', width: 13 },
    { header: 'Present', key: 'present', width: 13 },
    { header: 'Absent', key: 'absent', width: 13 },
  ];
  styleHeaderRow(attSheet.getRow(1));

  payload.attendance.forEach((rec, idx) => {
    const team = teamById.get(rec.team_id);
    const groupName = team ? deptById.get(team.department_id) ?? '' : '';
    const fullDay =
      rec.full_day_count !== undefined
        ? rec.full_day_count
        : rec.day_value === 0.5
          ? 0
          : rec.workers_present;
    const halfDay =
      rec.half_day_count !== undefined
        ? rec.half_day_count
        : rec.day_value === 0.5
          ? rec.workers_present
          : 0;
    const absent =
      rec.absent_count !== undefined
        ? rec.absent_count
        : Math.max(0, (team?.total_strength ?? 0) - rec.workers_present);

    const row = attSheet.addRow({
      date: rec.attendance_date,
      time: formatReadableTime(rec.updated_at || rec.marked_at, tz),
      team: safeExcelText(team?.name ?? 'Team'),
      group: safeExcelText(groupName),
      fullDay,
      halfDay,
      present: rec.workers_present,
      absent,
    });
    styleDataRow(row, idx);
    row.getCell('date').alignment = { vertical: 'middle', horizontal: 'center' };
    row.getCell('team').font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FF0B192C' } };
    row.getCell('fullDay').alignment = { vertical: 'middle', horizontal: 'center' };
    row.getCell('fullDay').font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FF025B87' } };
    row.getCell('halfDay').alignment = { vertical: 'middle', horizontal: 'center' };
    row.getCell('halfDay').font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFC2590A' } };
    row.getCell('present').alignment = { vertical: 'middle', horizontal: 'center' };
    row.getCell('present').font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FF065F46' } };
    row.getCell('absent').alignment = { vertical: 'middle', horizontal: 'center' };
    row.getCell('absent').font = {
      name: 'Calibri',
      size: 11,
      bold: true,
      color: { argb: absent > 0 ? 'FFBE123C' : 'FF64748B' },
    };
  });

  if (payload.attendance.length > 0) {
    attSheet.autoFilter = 'A1:H1';
  }

  // ---------------------------------------------------------------------------
  // SHEET 2: Teams & Groups
  // ---------------------------------------------------------------------------
  const teamsSheet = workbook.addWorksheet('Teams & Groups', {
    views: [{ state: 'frozen', ySplit: 1 }],
  });
  teamsSheet.columns = [
    { header: 'Team Name', key: 'team', width: 26 },
    { header: 'Group', key: 'group', width: 24 },
    { header: 'Team Size', key: 'size', width: 14 },
    { header: 'Status', key: 'status', width: 14 },
    { header: 'Created', key: 'created', width: 24 },
  ];
  styleHeaderRow(teamsSheet.getRow(1));

  payload.teams.forEach((tm, idx) => {
    const row = teamsSheet.addRow({
      team: safeExcelText(tm.name),
      group: safeExcelText(deptById.get(tm.department_id) ?? ''),
      size: tm.total_strength,
      status: tm.is_active === 1 ? 'Active' : 'Inactive',
      created: formatReadableTime(tm.created_at, tz),
    });
    styleDataRow(row, idx);
    row.getCell('team').font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FF0B192C' } };
    row.getCell('size').alignment = { vertical: 'middle', horizontal: 'center' };
    row.getCell('status').alignment = { vertical: 'middle', horizontal: 'center' };
  });

  if (payload.teams.length > 0) {
    teamsSheet.autoFilter = 'A1:E1';
  }

  // ---------------------------------------------------------------------------
  // SHEET 3: Team Heads (Name & Assigned Teams only)
  // ---------------------------------------------------------------------------
  const headsSheet = workbook.addWorksheet('Team Heads', {
    views: [{ state: 'frozen', ySplit: 1 }],
  });
  headsSheet.columns = [
    { header: 'Team Head Name', key: 'name', width: 26 },
    { header: 'Assigned Team(s)', key: 'teams', width: 38 },
    { header: 'Created', key: 'created', width: 24 },
  ];
  styleHeaderRow(headsSheet.getRow(1));

  payload.teamHeads.forEach((h, idx) => {
    const row = headsSheet.addRow({
      name: safeExcelText(h.full_name),
      teams: safeExcelText((teamsByHeadId.get(h.id) ?? []).join(', ')),
      created: formatReadableTime(h.created_at, tz),
    });
    styleDataRow(row, idx);
    row.getCell('name').font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FF0B192C' } };
  });

  // ---------------------------------------------------------------------------
  // HIDDEN SHEET: Lossless Snapshot for 1-Click Restore from this Excel file
  // ---------------------------------------------------------------------------
  const hiddenSheet = workbook.addWorksheet(HIDDEN_BACKUP_SHEET, {
    state: 'veryHidden',
  });
  const serialized = JSON.stringify(payload);
  for (let offset = 0; offset < serialized.length; offset += EXCEL_CELL_CHUNK_SIZE) {
    hiddenSheet.addRow([serialized.slice(offset, offset + EXCEL_CELL_CHUNK_SIZE)]);
  }

  const out = await workbook.xlsx.writeBuffer();
  return Buffer.from(out);
}

/**
 * Extracts the embedded WorkTrack backup payload from an uploaded .xlsx Excel backup file.
 */
export async function parseExcelBackupBuffer(buffer: Buffer): Promise<unknown> {
  const workbook = new ExcelJS.Workbook();
  try {
    await workbook.xlsx.load(buffer as unknown as Parameters<ExcelJS.Xlsx['load']>[0]);
  } catch {
    throw new AppError(400, 'INVALID_BACKUP_FILE', 'Could not read the selected Excel (.xlsx) file.');
  }

  const hiddenSheet = workbook.getWorksheet(HIDDEN_BACKUP_SHEET);
  if (!hiddenSheet) {
    throw new AppError(
      400,
      'INVALID_BACKUP_FILE',
      'This Excel file is not a WorkTrack backup file. Please upload an Excel backup downloaded from WorkTrack.'
    );
  }

  const chunks: string[] = [];
  hiddenSheet.eachRow((row) => {
    const val = row.getCell(1).value;
    if (typeof val === 'string') {
      chunks.push(val);
    }
  });

  const rawJson = chunks.join('');
  if (!rawJson) {
    throw new AppError(400, 'INVALID_BACKUP_FILE', 'Backup data inside the Excel file is empty.');
  }

  try {
    return JSON.parse(rawJson);
  } catch {
    throw new AppError(400, 'INVALID_BACKUP_FILE', 'Backup data inside the Excel file is corrupted.');
  }
}
