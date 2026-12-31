import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { after, before, describe, it } from 'node:test';
import { createApp } from '../app.js';
import { createDatabase, setDbForTesting } from '../db/database.js';
import { hashPassword, signJwt, verifyJwt, verifyPassword } from '../lib/authCrypto.js';
import { isValidIsoDate } from '../lib/dates.js';
import {
  computeTeamDayRows,
  computeTeamSummaries,
  formatWorkDuration,
  normalizeDayValue,
} from '../lib/metrics.js';
import { markAttendanceSchema, updateSessionDurationSchema } from '../lib/validation.js';

describe('Work Duration vs. Person-Days Engine', () => {
  const teams = [
    {
      id: 't1',
      name: 'Vadivelu Electrical',
      departmentId: 'd1',
      departmentName: 'Electrical',
      totalStrength: 5,
      isActive: true,
    },
    {
      id: 't2',
      name: 'Painter Mani',
      departmentId: 'd2',
      departmentName: 'Painting',
      totalStrength: 5,
      isActive: true,
    },
  ];

  it('strictly separates Person-Days from Work Duration across full and half days', () => {
    const entries = [
      {
        id: 'e1',
        teamId: 't1',
        attendanceDate: '2026-12-26',
        workersPresent: 5,
        fullDayCount: 5,
        halfDayCount: 0,
        absentCount: 0,
        dayValue: 1.0,
        note: null,
        markedBy: 'u1',
        markedByName: 'Vadivelu',
        markedByRole: 'team_head',
        markedAt: '2026-12-26T03:00:00Z',
        updatedAt: '2026-12-26T03:00:00Z',
      },
      {
        id: 'e2',
        teamId: 't1',
        attendanceDate: '2026-12-27',
        workersPresent: 5,
        fullDayCount: 5,
        halfDayCount: 0,
        absentCount: 0,
        dayValue: 1.0,
        note: null,
        markedBy: 'u1',
        markedByName: 'Vadivelu',
        markedByRole: 'team_head',
        markedAt: '2026-12-27T03:00:00Z',
        updatedAt: '2026-12-27T03:00:00Z',
      },
      {
        id: 'e3',
        teamId: 't1',
        attendanceDate: '2026-12-28',
        workersPresent: 3,
        fullDayCount: 0,
        halfDayCount: 3,
        absentCount: 2,
        dayValue: 0.5,
        note: null,
        markedBy: 'u1',
        markedByName: 'Vadivelu',
        markedByRole: 'team_head',
        markedAt: '2026-12-28T03:00:00Z',
        updatedAt: '2026-12-28T03:00:00Z',
      },
    ];

    const summaries = computeTeamSummaries(teams, entries, '2026-12-28');
    const vadivelu = summaries.find((s) => s.teamId === 't1')!;
    const mani = summaries.find((s) => s.teamId === 't2')!;

    assert.equal(vadivelu.presentToday, 3);
    assert.equal(vadivelu.todayDayValue, 0.5);
    assert.equal(vadivelu.workDurationDays, 2.5);
    assert.equal(vadivelu.personDays, 13);
    assert.equal(formatWorkDuration(vadivelu.workDurationDays), '2.5 Days');

    assert.equal(mani.presentToday, 0);
    assert.equal(mani.workDurationDays, 0);
    assert.equal(mani.personDays, 0);
  });

  it('produces team-day rows without individual worker fields', () => {
    const teamsById = new Map(teams.map((t) => [t.id, t]));
    const rows = computeTeamDayRows(teamsById, [
      {
        id: 'e1',
        teamId: 't2',
        attendanceDate: '2026-12-28',
        workersPresent: 5,
        fullDayCount: 5,
        halfDayCount: 0,
        absentCount: 0,
        dayValue: 1.0,
        note: null,
        markedBy: 'u2',
        markedByName: 'Mani',
        markedByRole: 'team_head',
        markedAt: '2026-12-28T03:00:00Z',
        updatedAt: '2026-12-28T03:00:00Z',
      },
    ]);

    assert.equal(rows.length, 1);
    assert.equal(rows[0]!.workersPresent, 5);
    assert.equal(rows[0]!.dayValue, 1.0);
    assert.equal(rows[0]!.personDays, 5);
    assert.equal('workerName' in rows[0]!, false);
  });

  it('normalizes day values safely', () => {
    assert.equal(normalizeDayValue('0.5'), 0.5);
    assert.equal(normalizeDayValue(1), 1.0);
  });
});

describe('Security, Auth & Validation Guards', () => {
  it('hashes and verifies passwords and signs/verifies HS256 JWTs', () => {
    const hashed = hashPassword('Strong@123');
    assert.equal(verifyPassword('Strong@123', hashed), true);
    assert.equal(verifyPassword('Wrong@123', hashed), false);

    const token = signJwt({ sub: 'u-1', role: 'team_head' }, 'secret-key-at-least-32-chars-long', 60);
    const claims = verifyJwt(token, 'secret-key-at-least-32-chars-long');
    assert.equal(claims?.sub, 'u-1');
    assert.equal(claims?.role, 'team_head');
  });

  it('validates attendance marking and duration overrides strictly', () => {
    assert.equal(
      markAttendanceSchema.safeParse({
        teamId: '11111111-1111-4111-8111-111111111111',
        workersPresent: 5,
        dayValue: 1,
      }).success,
      true
    );
    assert.equal(
      updateSessionDurationSchema.safeParse({
        teamId: '11111111-1111-4111-8111-111111111111',
        sessionDate: '2026-12-28',
        dayValue: 0.75,
      }).success,
      false
    );
    assert.equal(isValidIsoDate('2026-12-28'), true);
    assert.equal(isValidIsoDate('2026-02-30'), false);
  });
});

describe('Team Head to Admin Portal Sync (End-to-End SQLite)', () => {
  let baseUrl = '';
  let closeServer: () => Promise<void>;

  before(async () => {
    setDbForTesting(createDatabase(':memory:'));
    const app = createApp();
    const server = app.listen(0);
    const addr = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${addr.port}/api`;
    closeServer = () =>
      new Promise<void>((resolve) => {
        server.close(() => {
          setDbForTesting(null);
          resolve();
        });
      });
  });

  after(async () => {
    await closeServer();
  });

  it('lets Vadivelu (Electrical) and Painter Mani mark 5 members each and updates Admin Portal immediately', async () => {
    // Wrong password rejected (401)
    const badLogin = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'wrong', role: 'admin' }),
    });
    assert.equal(badLogin.status, 401);

    // Common simple username + password login for Admin
    const adminEnter = (await (
      await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'admin', password: 'work123', role: 'admin' }),
      })
    ).json()) as { accessToken: string };

    const adminHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminEnter.accessToken}`,
    };

    const dept1 = (await (
      await fetch(`${baseUrl}/admin/departments`, {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ name: 'Electrical' }),
      })
    ).json()) as { id: string };

    const dept2 = (await (
      await fetch(`${baseUrl}/admin/departments`, {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ name: 'Painting' }),
      })
    ).json()) as { id: string };

    const tVadivelu = (await (
      await fetch(`${baseUrl}/admin/teams`, {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ departmentId: dept1.id, name: 'Vadivelu Electrical', totalStrength: 5 }),
      })
    ).json()) as { id: string };

    const tMani = (await (
      await fetch(`${baseUrl}/admin/teams`, {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ departmentId: dept2.id, name: 'Painter Mani', totalStrength: 5 }),
      })
    ).json()) as { id: string };

    // Create 2 separate Team Heads (no email/password required!)
    const hVadivelu = (await (
      await fetch(`${baseUrl}/admin/heads`, {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ fullName: 'Vadivelu', teamIds: [tVadivelu.id] }),
      })
    ).json()) as { id: string };

    const hMani = (await (
      await fetch(`${baseUrl}/admin/heads`, {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ fullName: 'Painter Mani', teamIds: [tMani.id] }),
      })
    ).json()) as { id: string };

    // Vadivelu logs in using the SAME common username + password
    const vadiveluSession = (await (
      await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: 'admin',
          password: 'work123',
          role: 'team_head',
          userId: hVadivelu.id,
        }),
      })
    ).json()) as { accessToken: string };
    const vadiveluHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${vadiveluSession.accessToken}`,
    };

    // Vadivelu CANNOT mark Painter Mani's team (403 strict isolation)
    const crossCheck = await fetch(`${baseUrl}/head/attendance`, {
      method: 'POST',
      headers: vadiveluHeaders,
      body: JSON.stringify({ teamId: tMani.id, workersPresent: 5 }),
    });
    assert.equal(crossCheck.status, 403);

    // Vadivelu marks 5 members present
    const markV = await fetch(`${baseUrl}/head/attendance`, {
      method: 'POST',
      headers: vadiveluHeaders,
      body: JSON.stringify({ teamId: tVadivelu.id, workersPresent: 5, dayValue: 1.0 }),
    });
    assert.equal(markV.status, 201);

    // Painter Mani logs in using the SAME common username + password and marks 3 Full + 1 Half (Absent = 1)
    const maniSession = (await (
      await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: 'admin',
          password: 'work123',
          role: 'team_head',
          userId: hMani.id,
        }),
      })
    ).json()) as { accessToken: string };
    const markM = await fetch(`${baseUrl}/head/attendance`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${maniSession.accessToken}`,
      },
      body: JSON.stringify({ teamId: tMani.id, fullDayCount: 5, halfDayCount: 2 }),
    });
    assert.equal(markM.status, 201);

    // Admin Portal immediately sees BOTH updates = 5 (Vadivelu) + 7 (Mani: 5 Full + 2 Half) = 12 total!
    const dash = (await (
      await fetch(`${baseUrl}/admin/dashboard`, { headers: adminHeaders })
    ).json()) as {
      kpis: { todayWorkersPresent: number; teamsWorkingToday: number };
      teamSummaries: Array<{
        teamName: string;
        presentToday: number;
        todayFullDayCount: number;
        todayHalfDayCount: number;
      }>;
    };
    assert.equal(dash.kpis.todayWorkersPresent, 12);
    assert.equal(dash.kpis.teamsWorkingToday, 2);
    assert.equal(dash.teamSummaries.find((t) => t.teamName === 'Vadivelu Electrical')?.presentToday, 5);
    const maniSum = dash.teamSummaries.find((t) => t.teamName === 'Painter Mani')!;
    assert.equal(maniSum.presentToday, 7);
    assert.equal(maniSum.todayFullDayCount, 5);
    assert.equal(maniSum.todayHalfDayCount, 2);

    // Admin Undo E2E:
    // 1. Admin mistakenly changes Vadivelu Electrical from 5 -> 9
    const editRes = (await (
      await fetch(`${baseUrl}/admin/attendance`, {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({ teamId: tVadivelu.id, fullDayCount: 9, halfDayCount: 0 }),
      })
    ).json()) as { id: string; undoActionId: string };
    assert.ok(editRes.undoActionId);

    // Verify 9 + 7 = 16 was saved
    const afterMistake = (await (
      await fetch(`${baseUrl}/admin/dashboard`, { headers: adminHeaders })
    ).json()) as { kpis: { todayWorkersPresent: number } };
    assert.equal(afterMistake.kpis.todayWorkersPresent, 16);

    // 2. Admin clicks Undo -> restores Vadivelu Electrical back to 5 (total 12)!
    const undoEdit = await fetch(`${baseUrl}/admin/undo`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({}),
    });
    assert.equal(undoEdit.status, 200);

    const afterUndoEdit = (await (
      await fetch(`${baseUrl}/admin/dashboard`, { headers: adminHeaders })
    ).json()) as { kpis: { todayWorkersPresent: number } };
    assert.equal(afterUndoEdit.kpis.todayWorkersPresent, 12);

    // 3. Admin mistakenly deletes an attendance entry -> Undo restores it!
    const delRes = await fetch(`${baseUrl}/admin/records/${editRes.id}`, {
      method: 'DELETE',
      headers: adminHeaders,
    });
    assert.equal(delRes.status, 200);

    const afterDelete = (await (
      await fetch(`${baseUrl}/admin/dashboard`, { headers: adminHeaders })
    ).json()) as { kpis: { todayWorkersPresent: number } };
    assert.equal(afterDelete.kpis.todayWorkersPresent, 7);

    const undoDelete = await fetch(`${baseUrl}/admin/undo`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({}),
    });
    assert.equal(undoDelete.status, 200);

    const afterUndoDelete = (await (
      await fetch(`${baseUrl}/admin/dashboard`, { headers: adminHeaders })
    ).json()) as { kpis: { todayWorkersPresent: number } };
    assert.equal(afterUndoDelete.kpis.todayWorkersPresent, 12);

    // 4. Delete a Team THAT ALREADY HAS ATTENDANCE -> succeeds cleanly, and Undo restores Team + Attendance!
    const delTeam = await fetch(`${baseUrl}/admin/teams/${tMani.id}`, {
      method: 'DELETE',
      headers: adminHeaders,
    });
    assert.equal(delTeam.status, 200);

    const afterTeamDelete = (await (
      await fetch(`${baseUrl}/admin/dashboard`, { headers: adminHeaders })
    ).json()) as { kpis: { todayWorkersPresent: number; activeTeams: number } };
    assert.equal(afterTeamDelete.kpis.activeTeams, 1);
    assert.equal(afterTeamDelete.kpis.todayWorkersPresent, 5);

    const undoTeamDelete = await fetch(`${baseUrl}/admin/undo`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({}),
    });
    assert.equal(undoTeamDelete.status, 200);

    const afterUndoTeamDelete = (await (
      await fetch(`${baseUrl}/admin/dashboard`, { headers: adminHeaders })
    ).json()) as { kpis: { todayWorkersPresent: number; activeTeams: number } };
    assert.equal(afterUndoTeamDelete.kpis.activeTeams, 2);
    assert.equal(afterUndoTeamDelete.kpis.todayWorkersPresent, 12);

    // 5. Delete Team Head completely -> removed from list, and Undo restores account + team assignment!
    const delHead = await fetch(`${baseUrl}/admin/heads/${hMani.id}`, {
      method: 'DELETE',
      headers: adminHeaders,
    });
    assert.equal(delHead.status, 200);

    const headsAfterDel = (await (
      await fetch(`${baseUrl}/admin/heads`, { headers: adminHeaders })
    ).json()) as { heads: Array<{ id: string }> };
    assert.equal(headsAfterDel.heads.length, 1);

    const undoHeadDel = await fetch(`${baseUrl}/admin/undo`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({}),
    });
    assert.equal(undoHeadDel.status, 200);

    const headsAfterUndo = (await (
      await fetch(`${baseUrl}/admin/heads`, { headers: adminHeaders })
    ).json()) as { heads: Array<{ id: string; teams: Array<{ teamId: string }> }> };
    assert.equal(headsAfterUndo.heads.length, 2);
    assert.equal(
      headsAfterUndo.heads.find((h) => h.id === hMani.id)?.teams[0]?.teamId,
      tMani.id
    );

    // 6. Permanent Storage Stats + Export + Full Restore E2E
    const storageBefore = (await (
      await fetch(`${baseUrl}/admin/storage`, { headers: adminHeaders })
    ).json()) as {
      status: string;
      counts: { daysRecorded: number; attendanceEntries: number; teams: number };
    };
    assert.equal(storageBefore.status, 'permanent');
    assert.equal(storageBefore.counts.daysRecorded, 1);
    assert.equal(storageBefore.counts.attendanceEntries, 2);
    assert.equal(storageBefore.counts.teams, 2);

    const exportedBackup = await (
      await fetch(`${baseUrl}/admin/storage/export`, { headers: adminHeaders })
    ).json();

    // Wipe a team, then restore from the permanent JSON backup
    await fetch(`${baseUrl}/admin/teams/${tVadivelu.id}`, {
      method: 'DELETE',
      headers: adminHeaders,
    });
    const afterWipe = (await (
      await fetch(`${baseUrl}/admin/storage`, { headers: adminHeaders })
    ).json()) as { counts: { teams: number; attendanceEntries: number } };
    assert.equal(afterWipe.counts.teams, 1);

    const restoreRes = await fetch(`${baseUrl}/admin/storage/restore`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({ backup: exportedBackup }),
    });
    assert.equal(restoreRes.status, 200);

    const afterRestore = (await (
      await fetch(`${baseUrl}/admin/dashboard`, { headers: adminHeaders })
    ).json()) as { kpis: { todayWorkersPresent: number; activeTeams: number } };
    assert.equal(afterRestore.kpis.activeTeams, 2);
    assert.equal(afterRestore.kpis.todayWorkersPresent, 12);

    // 7. Daily report returns ONLY marked teams with Present & Absent + exact markedAt
    const reportRes = (await (
      await fetch(`${baseUrl}/admin/reports/daily`, { headers: adminHeaders })
    ).json()) as {
      teams: Array<{ teamName: string; presentToday: number; absentToday: number; markedAt: string }>;
    };
    assert.equal(reportRes.teams.length, 2);
    assert.ok(reportRes.teams[0]?.markedAt);
    assert.equal(typeof reportRes.teams[0]?.absentToday, 'number');

    // 8. Admin changes common Username & Password -> old rejected, new accepted for both Admin & Head!
    const credUpdate = await fetch(`${baseUrl}/admin/credentials`, {
      method: 'PATCH',
      headers: adminHeaders,
      body: JSON.stringify({ username: 'sitehead', newPassword: 'site2026' }),
    });
    assert.equal(credUpdate.status, 200);

    const oldCredAttempt = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'work123', role: 'admin' }),
    });
    assert.equal(oldCredAttempt.status, 401);

    const newCredAttempt = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'sitehead', password: 'site2026', role: 'admin' }),
    });
    assert.equal(newCredAttempt.status, 200);

    // 9. Real Excel (.xlsx) Backup Download + Restore from Excel E2E
    const excelRes = await fetch(`${baseUrl}/admin/storage/export-excel`, {
      headers: adminHeaders,
    });
    assert.equal(excelRes.status, 200);
    assert.ok(
      excelRes.headers
        .get('content-type')
        ?.includes('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    );
    const excelBuf = Buffer.from(await excelRes.arrayBuffer());
    // Valid .xlsx (OOXML ZIP) starts with 'PK'
    assert.equal(excelBuf[0], 0x50);
    assert.equal(excelBuf[1], 0x4b);

    // Delete a team, then restore from the downloaded .xlsx Excel file
    await fetch(`${baseUrl}/admin/teams/${tMani.id}`, {
      method: 'DELETE',
      headers: adminHeaders,
    });
    const excelRestore = await fetch(`${baseUrl}/admin/storage/restore`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({ excelBase64: excelBuf.toString('base64') }),
    });
    assert.equal(excelRestore.status, 200);

    const afterExcelRestore = (await (
      await fetch(`${baseUrl}/admin/dashboard`, { headers: adminHeaders })
    ).json()) as { kpis: { todayWorkersPresent: number; activeTeams: number }; date: string };
    assert.equal(afterExcelRestore.kpis.activeTeams, 2);
    assert.equal(afterExcelRestore.kpis.todayWorkersPresent, 12);

    // 10. Next-Day Fresh Reset E2E: Teams stay permanently saved, but next day starts 100% fresh & unmarked
    const [y, m, d] = afterExcelRestore.date.split('-').map(Number);
    const tomorrowIso = new Date(Date.UTC(y!, m! - 1, d! + 1)).toISOString().slice(0, 10);

    const tomorrowDash = (await (
      await fetch(`${baseUrl}/admin/dashboard?date=${tomorrowIso}`, { headers: adminHeaders })
    ).json()) as {
      kpis: { activeTeams: number; todayWorkersPresent: number };
      teamSummaries: Array<{
        teamName: string;
        presentToday: number;
        todayAbsentCount: number;
        todayMarkedAt: string | null;
      }>;
      recentActivity: unknown[];
    };
    assert.equal(tomorrowDash.kpis.activeTeams, 2);
    assert.equal(tomorrowDash.kpis.todayWorkersPresent, 0);
    assert.equal(tomorrowDash.recentActivity.length, 0);
    for (const s of tomorrowDash.teamSummaries) {
      assert.equal(s.presentToday, 0);
      assert.equal(s.todayAbsentCount, 0);
      assert.equal(s.todayMarkedAt, null);
    }

    const tomorrowReport = (await (
      await fetch(`${baseUrl}/admin/reports/daily?date=${tomorrowIso}`, { headers: adminHeaders })
    ).json()) as { teams: unknown[] };
    assert.equal(tomorrowReport.teams.length, 0);

    // Previous day's records are STILL stored permanently in Daily History (with server timezone)
    const allHistory = (await (
      await fetch(`${baseUrl}/admin/records`, { headers: adminHeaders })
    ).json()) as { timezone: string; records: unknown[] };
    assert.equal(allHistory.records.length, 2);
    assert.ok(allHistory.timezone);

    // 11. SSE /api/events rejects unauthenticated connections (401)
    const unauthSse = await fetch(`${baseUrl}/events`);
    assert.equal(unauthSse.status, 401);

    // 12. Security: downloadable Excel (.xlsx) backup MUST NOT embed login credentials or password hashes
    const { parseExcelBackupBuffer } = await import('../lib/excelBackup.js');
    const parsedExcel = (await parseExcelBackupBuffer(excelBuf)) as {
      settings: Record<string, unknown>;
    };
    assert.equal(parsedExcel.settings.portal_username, undefined);
    assert.equal(parsedExcel.settings.portal_password_hash, undefined);

    // 13. Privacy: 0-Present / all-Absent team stays visible in private Admin Dashboard & History,
    //     but is EXCLUDED from public Daily Share Report so absentees are never exposed!
    const markAllAbsent = await fetch(`${baseUrl}/admin/attendance`, {
      method: 'POST',
      headers: adminHeaders,
      body: JSON.stringify({
        teamId: tMani.id,
        fullDayCount: 0,
        halfDayCount: 0,
        absentCount: 5,
      }),
    });
    assert.equal(markAllAbsent.status, 200);

    const publicReport = (await (
      await fetch(`${baseUrl}/admin/reports/daily`, { headers: adminHeaders })
    ).json()) as { teams: Array<{ teamName: string; presentToday: number }> };
    assert.equal(publicReport.teams.length, 1);
    assert.equal(publicReport.teams[0]?.teamName, 'Vadivelu Electrical');

    // 14. Reversed date range (fromDate > toDate) auto-normalizes cleanly instead of returning empty
    const revHistory = (await (
      await fetch(`${baseUrl}/admin/records?fromDate=2099-01-01&toDate=2020-01-01`, {
        headers: adminHeaders,
      })
    ).json()) as { records: unknown[] };
    assert.equal(revHistory.records.length, 2);

    // 15. Clean 400 error for nonexistent departmentId on team PATCH & nonexistent teamId on head PATCH
    const badTeamPatch = await fetch(`${baseUrl}/admin/teams/${tMani.id}`, {
      method: 'PATCH',
      headers: adminHeaders,
      body: JSON.stringify({ departmentId: '22222222-2222-4222-8222-222222222222' }),
    });
    assert.equal(badTeamPatch.status, 400);

    const badHeadPatch = await fetch(`${baseUrl}/admin/heads/${hMani.id}`, {
      method: 'PATCH',
      headers: adminHeaders,
      body: JSON.stringify({ teamIds: ['22222222-2222-4222-8222-222222222222'] }),
    });
    assert.equal(badHeadPatch.status, 400);
  });
});
