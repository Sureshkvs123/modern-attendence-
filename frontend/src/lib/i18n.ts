export type AppLanguage = 'en' | 'ta' | 'hi' | 'ml' | 'te';

export const LANG_LOCALE_MAP: Record<AppLanguage, string> = {
  en: 'en-IN',
  ta: 'ta-IN',
  hi: 'hi-IN',
  ml: 'ml-IN',
  te: 'te-IN',
};

export interface LanguageOption {
  code: AppLanguage;
  nativeLabel: string;
  shortLabel: string;
  englishName: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'en', nativeLabel: 'English', shortLabel: 'EN', englishName: 'English' },
  { code: 'ta', nativeLabel: 'தமிழ்', shortLabel: 'தமிழ்', englishName: 'Tamil' },
  { code: 'hi', nativeLabel: 'हिन्दी', shortLabel: 'हिन्दी', englishName: 'Hindi' },
  { code: 'ml', nativeLabel: 'മലയാളം', shortLabel: 'മലയാളം', englishName: 'Malayalam' },
  { code: 'te', nativeLabel: 'తెలుగు', shortLabel: 'తెలుగు', englishName: 'Telugu' },
];

export interface TranslationStrings {
  // Common
  loadingData: string;
  tryAgain: string;
  adminRoleLabel: string;
  teamSingular: string;
  teamPlural: string;
  fromLabel: string;
  toLabel: string;
  weekdaysShort: [string, string, string, string, string, string, string];

  // Navigation
  navOverview: string;
  navMarkAttendance: string;
  navDailyHistory: string;
  navTeamsGroups: string;
  navTeamHeads: string;
  navShareReport: string;
  navSettings: string;
  adminAccount: string;
  administratorFallback: string;
  switchPortal: string;
  logout: string;
  menu: string;
  textSize: string;
  animations: string;
  language: string;
  on: string;
  off: string;
  normal: string;
  largeText: string;

  // Overview Hero & Teams
  liveSyncReady: string;
  overviewTitle: string;
  overviewEmptySubtitle: string;
  markedPresentSoFar: string;
  addFirstTeam: string;
  markAttendanceBtn: string;
  teamHeadsBtn: string;
  shareReportBtn: string;
  teamsHeading: string;
  clickAnyTeamHint: string;
  addTeamBtn: string;
  searchTeamPlaceholder: string;
  allGroups: string;
  markedBadge: string;
  notMarkedBadge: string;
  updatedBy: string;
  waitingForUpdate: string;
  editBtn: string;
  deleteBtn: string;
  todayBtn: string;
  prevDay: string;
  nextDay: string;
  jumpToDate: string;
  recentUpdates: string;
  liveBadge: string;
  noUpdatesYet: string;
  noUpdatesDesc: string;
  noTeamsFound: string;
  noTeamsDesc: string;

  // Steps when empty
  step1: string;
  step2: string;
  step3: string;
  step1Title: string;
  step1Desc: string;
  step1Cta: string;
  step2Title: string;
  step2Desc: string;
  step2Cta: string;
  step3Title: string;
  step3Desc: string;
  step3Cta: string;

  // Attendance Marking & Dual Picker
  markPageSubtitle: string;
  selectTeam: string;
  noTeamsInGroup: string;
  noTeamsInGroupDesc: string;
  selectTeamPromptDesc: string;
  fullDayMembers: string;
  fullDayHint: string;
  halfDayMembers: string;
  halfDayHint: string;
  fullDay: string;
  halfDay: string;
  fullShort: string;
  halfShort: string;
  memberSingular: string;
  memberPlural: string;
  totalLabel: string;
  saveBtn: string;
  updateBtn: string;
  savingBtn: string;
  updatedExclaim: string;
  savedExclaim: string;
  deleteEntry: string;
  deletingBtn: string;
  undoBtn: string;
  undoingBtn: string;
  doneBtn: string;
  lastChange: string;
  undonePrefix: string;
  backToToday: string;

  // Daily History
  historyTitle: string;
  historySubtitle: string;
  allDates: string;
  singleDate: string;
  dateRange: string;
  dateCol: string;
  teamCol: string;
  markedByCol: string;
  totalCol: string;
  actionsCol: string;
  refreshBtn: string;
  allTeams: string;
  groupLabel: string;
  noAttendanceSavedYet: string;
  noAttendanceSavedDesc: string;

  // Teams & Groups Page
  teamsPageSubtitle: string;
  addGroupTitle: string;
  editGroupTitle: string;
  groupPlaceholder: string;
  createGroupBtn: string;
  updateGroupBtn: string;
  groupsHeading: string;
  noGroupsYet: string;
  noGroupsDesc: string;
  addTeamTitle: string;
  editTeamTitle: string;
  selectGroupPlaceholder: string;
  teamNameLabel: string;
  teamNamePlaceholder: string;
  teamSizeLabel: string;
  teamActiveCheckbox: string;
  createTeamBtn: string;
  updateTeamBtn: string;
  sizeCol: string;
  headsCol: string;
  statusCol: string;
  activeBadge: string;
  inactiveBadge: string;
  noTeamsConfiguredTitle: string;
  noTeamsConfiguredDesc: string;

  // Team Heads Page
  headsPageSubtitle: string;
  addHeadTitle: string;
  editHeadTitle: string;
  headNameLabel: string;
  headNamePlaceholder: string;
  phoneOptionalLabel: string;
  assignTeamsLabel: string;
  createTeamsFirstHint: string;
  createHeadBtn: string;
  saveChangesBtn: string;
  headIsolationNote: string;
  registeredHeadsTitle: string;
  registeredHeadsSubtitle: string;
  noHeadsYetTitle: string;
  noHeadsYetDesc: string;
  phonePrefix: string;
  unassignedBadge: string;
  openHeadScreenBtn: string;
  copyPersonalLinkBtn: string;
  linkCopiedBtn: string;
  sendOnWhatsappBtn: string;
  assignOneTeamError: string;

  // Reports & PNG Card
  reportPageTitle: string;
  reportPageSubtitle: string;
  reportDateLabel: string;
  refreshLiveData: string;
  dailySummaryImage: string;
  totalPresent: string;
  generatePngBtn: string;
  renderingPngBtn: string;
  downloadPngBtn: string;
  shareWhatsappBtn: string;
  shareSheetBtn: string;
  presentCol: string;
  attendanceUpdatedSuccess: string;
  noTeamsRecorded: string;
  preview3dLabel: string;
  pngReadyBadge: string;
  reportShareMobileHint: string;
  reportShareDesktopHint: string;
  pngGeneratedMsg: string;
  pngDownloadedMsg: string;

  // Settings Page
  settingsSubtitle: string;
  siteDefaultsTitle: string;
  siteDefaultsDesc: string;
  siteNameLabel: string;
  serverTimezoneLabel: string;
  defaultDayTypeLabel: string;
  fullDayDefaultOption: string;
  saveSettingsBtn: string;
  savingSettingsBtn: string;
  settingsSavedMsg: string;
  adminPasswordTitle: string;
  adminPasswordDesc: string;
  newPasswordLabel: string;
  newPasswordPlaceholder: string;
  savePasswordBtn: string;
  updatingBtn: string;
  passwordSavedMsg: string;
  activityHistoryTitle: string;
  activityHistoryDesc: string;
  allActivityOption: string;
  attendanceOption: string;
  undoActionsOption: string;
  clearBtn: string;
  noActivityTitle: string;
  noActivityDesc: string;
  timestampCol: string;
  actorCol: string;
  actionCol: string;
  entityCol: string;
  detailsCol: string;
  historyClearedMsg: string;

  // Permanent Data Storage
  storageTitle: string;
  storageActiveBadge: string;
  storageSubtitle: string;
  storageDaysSaved: string;
  storageEntriesSaved: string;
  storageTeamsGroups: string;
  storageDiskSize: string;
  storageLocationLabel: string;
  storageSaveBackupBtn: string;
  storageSavingBackupBtn: string;
  storageDownloadBackupBtn: string;
  storageRestoreFileBtn: string;
  storageRestoringBtn: string;
  storageRecentBackupsTitle: string;
  storageAutoDailyBadge: string;
  storageManualBadge: string;
  storageSafetyBadge: string;
  storageRestoreBtn: string;
  storageBackupCreatedMsg: string;
  storageBackupDownloadedMsg: string;
  storageRestoredMsg: string;
  storageRestoreConfirm: string;
  storageNoBackupsYet: string;
  storagePermanentPill: string;
  storageResetBtn: string;
  storageResettingBtn: string;
  storageResetConfirm: string;
  storageResetDoneMsg: string;
  storageResetHeadsBtn: string;
  storageResetHeadsConfirm: string;
  storageResetHeadsDoneMsg: string;
  storageResetKeepBackupBtn: string;
  storageResetKeepBackupConfirm: string;
  storageResetKeepBackupDoneMsg: string;
  storageResetSectionTitle: string;

  // Present / Absent / Date-Time & Common Login
  presentLabel: string;
  absentLabel: string;
  dateTimeCol: string;
  usernameLabel: string;
  usernamePlaceholder: string;
  portalAccessOnly: string;
  selectHeadToLogin: string;
  loginCredentialsTitle: string;
  loginCredentialsDesc: string;
  newPasswordOptionalLabel: string;
  saveCredentialsBtn: string;
  credentialsSavedMsg: string;
  noMarkedTeamsToday: string;
  enterCountBeforeSave: string;

  // Login / Switch Portal Page
  loginHeroHeadline: string;
  loginHeroDesc: string;
  loginFeature1Title: string;
  loginFeature1Desc: string;
  loginFeature2Title: string;
  loginFeature2Desc: string;
  loginBrandFooter: string;
  noPasswordNeededBadge: string;
  choosePortalTitle: string;
  choosePortalDesc: string;
  openAdminPortalBtn: string;
  teamHeadPortalsHeading: string;
  noHeadsPortalHint: string;
  noTeamAssignedLabel: string;
  signInTitle: string;
  signInDesc: string;
  loginEmailLabel: string;
  passwordLabel: string;
  passwordPlaceholder: string;
  showBtn: string;
  hideBtn: string;
  signInBtn: string;
  signingInBtn: string;
  securityReadyTitle: string;
  securityReadyDesc: string;

  // Team Head Portal
  teamHeadBadge: string;
  savedToday: string;
  recentDays: string;
  sentToAdminNote: string;
  noTeamAssignedTitle: string;
  noTeamAssignedDesc: string;
  tapAboveToSaveDesc: string;
}

export const TRANSLATIONS: Record<AppLanguage, TranslationStrings> = {
  en: {
    loadingData: 'Loading...',
    tryAgain: 'Try Again',
    adminRoleLabel: 'Admin',
    teamSingular: 'Team',
    teamPlural: 'Teams',
    fromLabel: 'From',
    toLabel: 'To',
    weekdaysShort: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],

    navOverview: 'Overview',
    navMarkAttendance: 'Mark Attendance',
    navDailyHistory: 'Daily History',
    navTeamsGroups: 'Teams & Groups',
    navTeamHeads: 'Team Heads',
    navShareReport: 'Share Report',
    navSettings: 'Settings',
    adminAccount: 'Admin Account',
    administratorFallback: 'Administrator',
    switchPortal: 'Switch Portal',
    logout: 'Logout',
    menu: 'Menu',
    textSize: 'Text Size',
    animations: '3D Motion',
    language: 'Language',
    on: 'On',
    off: 'Off',
    normal: 'Normal',
    largeText: 'Large A+',

    liveSyncReady: 'Live Sync Ready',
    overviewTitle: 'WorkTrack Overview',
    overviewEmptySubtitle:
      'Start by adding your teams and Team Heads below. Every update will show up here automatically.',
    markedPresentSoFar: 'marked present so far across your teams.',
    addFirstTeam: 'Add Your First Team',
    markAttendanceBtn: 'Mark Attendance',
    teamHeadsBtn: 'Team Heads',
    shareReportBtn: 'Share Report',
    teamsHeading: 'Teams',
    clickAnyTeamHint: "Click any team to mark or update today's count",
    addTeamBtn: 'Add Team',
    searchTeamPlaceholder: 'Search team name...',
    allGroups: 'All Groups',
    markedBadge: 'Marked',
    notMarkedBadge: 'Not Marked',
    updatedBy: 'Updated by',
    waitingForUpdate: 'Waiting for update',
    editBtn: 'Edit',
    deleteBtn: 'Delete',
    todayBtn: 'Today',
    prevDay: 'Prev Day',
    nextDay: 'Next Day',
    jumpToDate: 'Jump to Date',
    recentUpdates: 'Recent Updates',
    liveBadge: 'Live',
    noUpdatesYet: 'No updates yet',
    noUpdatesDesc: 'Recent attendance updates appear right here automatically.',
    noTeamsFound: 'No teams found',
    noTeamsDesc: 'Add a team using the button above to start tracking daily attendance.',

    step1: 'Step 1',
    step2: 'Step 2',
    step3: 'Step 3',
    step1Title: 'Add Teams',
    step1Desc: 'Create your groups and teams such as Vadivelu Electrical or Painter Mani.',
    step1Cta: 'Go to Teams',
    step2Title: 'Add Team Heads',
    step2Desc: 'Assign each Team Head so they can get their own simple link whenever ready.',
    step2Cta: 'Go to Team Heads',
    step3Title: 'Mark Daily Attendance',
    step3Desc: 'Tap a team, pick Full Day & Half Day counts, and press Save with 1-click Undo.',
    step3Cta: 'Open Mark Attendance',

    markPageSubtitle: 'Pick a team, tap Full Day & Half Day counts separately, and press Save',
    selectTeam: 'Select Team',
    noTeamsInGroup: 'No teams in this group',
    noTeamsInGroupDesc: "Choose 'All Groups' above to see all active teams.",
    selectTeamPromptDesc: 'Choose a team on the left to record Full Day & Half Day attendance.',
    fullDayMembers: 'Full Day Members',
    fullDayHint: 'Tap how many workers did Full Day',
    halfDayMembers: 'Half Day Members',
    halfDayHint: 'Tap how many workers did Half Day (keep 0 if none)',
    fullDay: 'Full Day',
    halfDay: 'Half Day',
    fullShort: 'Full',
    halfShort: 'Half',
    memberSingular: 'Member',
    memberPlural: 'Members',
    totalLabel: 'Total',
    saveBtn: 'Save',
    updateBtn: 'Update',
    savingBtn: 'Saving...',
    updatedExclaim: 'Updated!',
    savedExclaim: 'Saved!',
    deleteEntry: 'Delete Entry',
    deletingBtn: 'Deleting...',
    undoBtn: 'Undo',
    undoingBtn: 'Undoing...',
    doneBtn: 'Done',
    lastChange: 'Last change:',
    undonePrefix: 'Undone:',
    backToToday: 'Back to Today',

    historyTitle: 'Daily History',
    historySubtitle: 'See Full Day & Half Day counts by date, edit, or delete with 1-click Undo',
    allDates: 'All Dates',
    singleDate: 'Single Date',
    dateRange: 'Date Range',
    dateCol: 'Date',
    teamCol: 'Team',
    markedByCol: 'Marked By',
    totalCol: 'Total',
    actionsCol: 'Actions',
    refreshBtn: 'Refresh',
    allTeams: 'All Teams',
    groupLabel: 'Group',
    noAttendanceSavedYet: 'No attendance saved yet',
    noAttendanceSavedDesc: "Once attendance is marked, every team's daily count will appear here.",

    teamsPageSubtitle: 'Add your work groups, teams, and normal team size',
    addGroupTitle: 'Add Group',
    editGroupTitle: 'Edit Group',
    groupPlaceholder: 'e.g., Electrical, Painting, Civil...',
    createGroupBtn: 'Create Group',
    updateGroupBtn: 'Update Group',
    groupsHeading: 'Groups',
    noGroupsYet: 'No groups yet',
    noGroupsDesc: 'Create your first group above.',
    addTeamTitle: 'Add Team',
    editTeamTitle: 'Edit Team',
    selectGroupPlaceholder: 'Select group...',
    teamNameLabel: 'Team Name',
    teamNamePlaceholder: 'e.g., Electrical Team',
    teamSizeLabel: 'Team Size',
    teamActiveCheckbox: 'Team is active for daily attendance',
    createTeamBtn: 'Create Team',
    updateTeamBtn: 'Update Team',
    sizeCol: 'Size',
    headsCol: 'Heads',
    statusCol: 'Status',
    activeBadge: 'Active',
    inactiveBadge: 'Inactive',
    noTeamsConfiguredTitle: 'No teams configured yet',
    noTeamsConfiguredDesc: 'Create a group first, then add your teams and team sizes.',

    headsPageSubtitle: 'Register each Team Head here, then open or share their personal Worker Attendance page',
    addHeadTitle: 'Add Team Head',
    editHeadTitle: 'Edit Team Head',
    headNameLabel: 'Team Head Name',
    headNamePlaceholder: 'e.g., Team Head Name',
    phoneOptionalLabel: 'Phone (Optional, 10 Digits)',
    assignTeamsLabel: 'Assign Team(s)',
    createTeamsFirstHint: 'Create teams under Teams & Groups first.',
    createHeadBtn: 'Create Team Head',
    saveChangesBtn: 'Save Changes',
    headIsolationNote:
      'Each Team Head sees ONLY their own team. When they update attendance, your Admin Portal updates live automatically.',
    registeredHeadsTitle: 'Registered Team Heads & Personal Links',
    registeredHeadsSubtitle: 'Open their screen in a new tab or send their personal link on WhatsApp.',
    noHeadsYetTitle: 'No Team Heads added yet',
    noHeadsYetDesc: 'Add each Team Head on the left and share their 1-tap attendance link.',
    phonePrefix: 'Phone:',
    unassignedBadge: 'Unassigned',
    openHeadScreenBtn: 'Open Head Screen',
    copyPersonalLinkBtn: 'Copy Personal Link',
    linkCopiedBtn: 'Link Copied!',
    sendOnWhatsappBtn: 'Send on WhatsApp',
    assignOneTeamError: 'Please assign at least one team to this Team Head.',

    reportPageTitle: 'Share Report',
    reportPageSubtitle: 'Download a crisp daily attendance image or share it straight to WhatsApp',
    reportDateLabel: 'Report Date',
    refreshLiveData: 'Refresh Live Data',
    dailySummaryImage: 'Daily Summary Image',
    totalPresent: 'Total Present',
    generatePngBtn: 'Generate PNG Report',
    renderingPngBtn: 'Rendering High-DPI PNG...',
    downloadPngBtn: 'Download PNG',
    shareWhatsappBtn: 'Open WhatsApp Summary',
    shareSheetBtn: 'Share PNG via WhatsApp',
    presentCol: 'Present',
    attendanceUpdatedSuccess: 'Attendance Updated Successfully!',
    noTeamsRecorded: 'No teams recorded yet.',
    preview3dLabel: '3D Interactive Preview (1080px PNG @ 2x)',
    pngReadyBadge: 'PNG Ready',
    reportShareMobileHint: 'Tap Share PNG via WhatsApp to send the image directly.',
    reportShareDesktopHint: 'Click Download PNG, then click Open WhatsApp Summary to attach the saved image.',
    pngGeneratedMsg: 'High-resolution 2x PNG generated and ready to share or download.',
    pngDownloadedMsg: 'Downloaded High-DPI 2x PNG report.',

    settingsSubtitle: 'Permanent storage, Excel backup, common login, and site defaults',
    siteDefaultsTitle: 'Site Defaults',
    siteDefaultsDesc: 'Applied to Team Head submissions, dates, and Daily PNG reports.',
    siteNameLabel: 'Site Name (Printed on Daily PNG Reports)',
    serverTimezoneLabel: 'Timezone',
    defaultDayTypeLabel: 'Default Day Type',
    fullDayDefaultOption: 'Full Day (Default)',
    saveSettingsBtn: 'Save Settings',
    savingSettingsBtn: 'Saving...',
    settingsSavedMsg: 'Settings saved successfully.',
    adminPasswordTitle: 'Admin Password (Ready for Deployment)',
    adminPasswordDesc: 'Right now no password is required locally. Set or change your password anytime before deploying live.',
    newPasswordLabel: 'Set / Change Admin Password (Min 6 characters)',
    newPasswordPlaceholder: 'Enter new password',
    savePasswordBtn: 'Save Password',
    updatingBtn: 'Updating...',
    passwordSavedMsg: 'Admin password saved! Active whenever AUTH_REQUIRED=true.',
    activityHistoryTitle: 'Activity History',
    activityHistoryDesc: 'Attendance updates, undo actions, and team changes',
    allActivityOption: 'All Activity',
    attendanceOption: 'Attendance',
    undoActionsOption: 'Undo Actions',
    clearBtn: 'Clear',
    noActivityTitle: 'No activity yet',
    noActivityDesc: 'Actions by Admins and Team Heads will be recorded here automatically.',
    timestampCol: 'Time',
    actorCol: 'By',
    actionCol: 'Action',
    entityCol: 'Type',
    detailsCol: 'Details',
    historyClearedMsg: 'Activity history cleared.',

    storageTitle: 'Permanent Data Storage',
    storageActiveBadge: 'Saved Permanently',
    storageSubtitle:
      'Every daily attendance update is stored permanently on disk and automatically backed up every day — closing the browser or restarting the computer never erases your data.',
    storageDaysSaved: 'Days Stored',
    storageEntriesSaved: 'Attendance Entries',
    storageTeamsGroups: 'Teams & Groups',
    storageDiskSize: 'Database Size',
    storageLocationLabel: 'Permanent Database File',
    storageSaveBackupBtn: 'Save Backup Now',
    storageSavingBackupBtn: 'Saving Backup...',
    storageDownloadBackupBtn: 'Download Excel Backup (.xlsx)',
    storageRestoreFileBtn: 'Restore from File',
    storageRestoringBtn: 'Restoring...',
    storageRecentBackupsTitle: 'Automatic Daily Backups on Disk',
    storageAutoDailyBadge: 'Auto Daily',
    storageManualBadge: 'Manual',
    storageSafetyBadge: 'Safety Copy',
    storageRestoreBtn: 'Restore',
    storageBackupCreatedMsg: 'Permanent backup saved to disk!',
    storageBackupDownloadedMsg: 'Excel backup file (.xlsx) downloaded to your device.',
    storageRestoredMsg: 'Backup restored successfully! All daily records are back.',
    storageRestoreConfirm:
      'Restore this backup? A safety copy of your current data will be saved automatically first.',
    storageNoBackupsYet: 'Your first automatic daily backup will appear here after saving.',
    storagePermanentPill: 'Data Saved Permanently',
    storageResetBtn: 'Fresh Start (Clear All Data)',
    storageResettingBtn: 'Clearing...',
    storageResetConfirm:
      'Clear all teams, groups, team heads, attendance records, and test backups to start with a completely fresh dashboard? (Your login username & password will stay the same.)',
    storageResetDoneMsg: 'All test data cleared! Your dashboard is now completely fresh.',
    storageResetHeadsBtn: 'Clear Team Heads Only',
    storageResetHeadsConfirm:
      'Remove all Team Heads so you can add new ones from scratch? (All Teams, Groups, and saved Attendance records stay 100% safe!)',
    storageResetHeadsDoneMsg: 'All Team Heads cleared! Your Teams and Attendance data are still 100% safe.',
    storageResetKeepBackupBtn: 'Reset Teams & Heads (Keep Backup)',
    storageResetKeepBackupConfirm:
      'Save a permanent safety backup of your current data first, then reset Teams, Groups, and Team Heads fresh from scratch?',
    storageResetKeepBackupDoneMsg:
      'Backup saved safely on disk, and Teams & Team Heads reset fresh! You can restore anytime below.',
    storageResetSectionTitle: 'Reset & Cleanup Options',

    presentLabel: 'Present',
    absentLabel: 'Absent',
    dateTimeCol: 'Date & Time',
    usernameLabel: 'Username',
    usernamePlaceholder: 'Enter username',
    portalAccessOnly: 'Admin & Team Head Only',
    selectHeadToLogin: 'Select Team Head',
    loginCredentialsTitle: 'Portal Login (Common Username & Password)',
    loginCredentialsDesc:
      'Only Admin and Team Heads can access this portal using this simple username and password. You can change both anytime.',
    newPasswordOptionalLabel: 'New Password (leave empty to keep current)',
    saveCredentialsBtn: 'Save Username & Password',
    credentialsSavedMsg: 'Common username & password updated permanently!',
    noMarkedTeamsToday: 'No teams marked attendance on this date.',
    enterCountBeforeSave: 'Please tap at least one Full Day, Half Day, or Absent count before saving.',

    loginHeroHeadline: 'Simple 1-tap attendance for every Team Head.',
    loginHeroDesc:
      'Each Team Head opens their own simple screen, taps how many members came, and presses Update — Admin refreshes live automatically.',
    loginFeature1Title: 'Easy Number Tap',
    loginFeature1Desc: 'Big number buttons made for everyone — no photos or typing needed.',
    loginFeature2Title: 'Live Admin Sync',
    loginFeature2Desc: 'Every Team Head update appears immediately in the Admin Portal & Report.',
    loginBrandFooter: 'WorkTrack · Admin & Team Head Portal',
    noPasswordNeededBadge: 'No Password Needed',
    choosePortalTitle: 'Choose Portal',
    choosePortalDesc: 'Tap a portal below to open immediately.',
    openAdminPortalBtn: 'Open Admin Portal',
    teamHeadPortalsHeading: 'Team Head Portals',
    noHeadsPortalHint: 'No Team Heads created yet. Open Admin Portal -> Team Heads to add your first Team Head.',
    noTeamAssignedLabel: 'No team assigned',
    signInTitle: 'Sign in to WorkTrack',
    signInDesc: 'Enter your Admin or Team Head login below.',
    loginEmailLabel: 'Email, Username, or Phone',
    passwordLabel: 'Password',
    passwordPlaceholder: 'Enter your password',
    showBtn: 'Show',
    hideBtn: 'Hide',
    signInBtn: 'Sign In',
    signingInBtn: 'Signing in...',
    securityReadyTitle: 'Ready for Future Deployment Security',
    securityReadyDesc: 'Password protection can be turned on anytime when deploying, with password setup in Settings.',

    teamHeadBadge: 'Team Head',
    savedToday: 'Saved Today',
    recentDays: 'Recent Days',
    sentToAdminNote: 'Admin Portal updated automatically.',
    noTeamAssignedTitle: 'No team assigned yet',
    noTeamAssignedDesc: 'Ask Admin to assign your name to a team under Team Heads.',
    tapAboveToSaveDesc: 'Tap Full Day & Half Day counts above and press Update.',
  },

  ta: {
    loadingData: 'தரவு ஏற்றப்படுகிறது...',
    tryAgain: 'மீண்டும் முயற்சி',
    adminRoleLabel: 'அட்மின்',
    teamSingular: 'டீம்',
    teamPlural: 'டீம்கள்',
    fromLabel: 'முதல் தேதி',
    toLabel: 'வரை தேதி',
    weekdaysShort: ['திங்', 'செவ்', 'புத', 'வியா', 'வெள்', 'சனி', 'ஞாயி'],

    navOverview: 'முகப்பு',
    navMarkAttendance: 'வருகை பதிவு',
    navDailyHistory: 'தினசரி வரலாறு',
    navTeamsGroups: 'குழுக்கள் & டீம்',
    navTeamHeads: 'டீம் ஹெட்',
    navShareReport: 'ரிப்போர்ட் பகிர்வு',
    navSettings: 'அமைப்புகள்',
    adminAccount: 'அட்மின் கணக்கு',
    administratorFallback: 'அட்மின்',
    switchPortal: 'போர்டல் மாற்று',
    logout: 'வெளியேறு',
    menu: 'பட்டியல்',
    textSize: 'எழுத்து அளவு',
    animations: '3D அனிமேஷன்',
    language: 'மொழி',
    on: 'ஆன்',
    off: 'ஆஃப்',
    normal: 'சாதாரணம்',
    largeText: 'பெரியது A+',

    liveSyncReady: 'லைவ் அப்டேட் தயார்',
    overviewTitle: 'வொர்க்டிராக் முகப்பு',
    overviewEmptySubtitle:
      'முதலில் உங்கள் டீம் மற்றும் டீம் ஹெட்களைச் சேர்க்கவும். எல்லா அப்டேட்களும் இங்கே தானாகத் தெரியும்.',
    markedPresentSoFar: 'இன்று வருகை பதிவு செய்யப்பட்டுள்ளது.',
    addFirstTeam: 'முதல் டீமைச் சேர்',
    markAttendanceBtn: 'வருகை பதிவு செய்',
    teamHeadsBtn: 'டீம் ஹெட்',
    shareReportBtn: 'ரிப்போர்ட் பகிர்',
    teamsHeading: 'டீம்கள்',
    clickAnyTeamHint: 'இன்றைய எண்ணிக்கையைப் பதிவு செய்ய எந்த டீமையும் கிளிக் செய்யவும்',
    addTeamBtn: 'டீம் சேர்',
    searchTeamPlaceholder: 'டீம் பெயர் தேடு...',
    allGroups: 'எல்லா குழுக்கள்',
    markedBadge: 'பதிவானது',
    notMarkedBadge: 'பதிவாகவில்லை',
    updatedBy: 'அப்டேட் செய்தவர்',
    waitingForUpdate: 'அப்டேட்டுக்காக காத்திருக்கிறது',
    editBtn: 'திருத்து',
    deleteBtn: 'நீக்கு',
    todayBtn: 'இன்று',
    prevDay: 'முந்தைய நாள்',
    nextDay: 'அடுத்த நாள்',
    jumpToDate: 'தேதி தேர்வு',
    recentUpdates: 'சமீபத்திய அப்டேட்கள்',
    liveBadge: 'லைவ்',
    noUpdatesYet: 'அப்டேட்கள் இல்லை',
    noUpdatesDesc: 'வருகை பதிவு செய்தவுடன் இங்கே உடனே தெரியும்.',
    noTeamsFound: 'டீம்கள் இல்லை',
    noTeamsDesc: 'மேலே உள்ள பட்டனை அழுத்தி உங்கள் டீம்களைச் சேர்க்கவும்.',

    step1: 'படி 1',
    step2: 'படி 2',
    step3: 'படி 3',
    step1Title: 'டீம்களைச் சேர்',
    step1Desc: 'வடிவேலு எலக்ட்ரிக்கல், பெயிண்டர் மணி போன்ற டீம்களை உருவாக்கவும்.',
    step1Cta: 'டீம் பக்கம் செல்',
    step2Title: 'டீம் ஹெட் சேர்',
    step2Desc: 'ஒவ்வொரு டீம் ஹெட்டிற்கும் தனி இணைப்பைப் பெற இங்கே சேர்க்கவும்.',
    step2Cta: 'டீம் ஹெட் பக்கம்',
    step3Title: 'தினசரி வருகை பதிவு',
    step3Desc: 'முழு நாள் மற்றும் அரை நாள் எண்ணிக்கையைத் தட்டி சேமிக்கவும்.',
    step3Cta: 'வருகை பதிவு திற',

    markPageSubtitle: 'டீமைத் தேர்ந்து, முழு நாள் & அரை நாள் எண்ணிக்கையைத் தட்டி சேமிக்கவும்',
    selectTeam: 'டீம் தேர்வு',
    noTeamsInGroup: 'இந்தக் குழுவில் டீம்கள் இல்லை',
    noTeamsInGroupDesc: 'எல்லா டீம்களையும் பார்க்க மேலே "எல்லா குழுக்கள்" என்பதைத் தேர்ந்தெடுக்கவும்.',
    selectTeamPromptDesc: 'முழு நாள் & அரை நாள் வருகையைப் பதிவு செய்ய இடது பக்கம் உள்ள டீமைத் தேர்ந்தெடுக்கவும்.',
    fullDayMembers: 'முழு நாள் பணியாளர்கள்',
    fullDayHint: 'முழு நாள் வந்தவர்கள் எத்தனை பேர் எனத் தட்டவும்',
    halfDayMembers: 'அரை நாள் பணியாளர்கள்',
    halfDayHint: 'அரை நாள் வந்தவர்கள் எத்தனை பேர் (இல்லை என்றால் 0)',
    fullDay: 'முழு நாள்',
    halfDay: 'அரை நாள்',
    fullShort: 'முழு',
    halfShort: 'அரை',
    memberSingular: 'நபர்',
    memberPlural: 'பேர்',
    totalLabel: 'மொத்தம்',
    saveBtn: 'சேமி',
    updateBtn: 'அப்டேட்',
    savingBtn: 'சேமிக்கிறது...',
    updatedExclaim: 'அப்டேட் ஆனது!',
    savedExclaim: 'சேமிக்கப்பட்டது!',
    deleteEntry: 'பதிவை நீக்கு',
    deletingBtn: 'நீக்குகிறது...',
    undoBtn: 'திரும்பப் பெறு',
    undoingBtn: 'மாற்றுகிறது...',
    doneBtn: 'முடிந்தது',
    lastChange: 'கடைசி மாற்றம்:',
    undonePrefix: 'திரும்பப் பெறப்பட்டது:',
    backToToday: 'இன்றைய தேதி',

    historyTitle: 'தினசரி வரலாறு',
    historySubtitle: 'தேதி வாரியாக முழு நாள் & அரை நாள் வருகை விவரங்களைப் பார்க்கவும் அல்லது நீக்கவும்',
    allDates: 'எல்லா தேதிகள்',
    singleDate: 'ஒரு தேதி',
    dateRange: 'தேதி வரம்பு',
    dateCol: 'தேதி',
    teamCol: 'டீம்',
    markedByCol: 'பதிவு செய்தவர்',
    totalCol: 'மொத்தம்',
    actionsCol: 'செயல்கள்',
    refreshBtn: 'புதுப்பி',
    allTeams: 'எல்லா டீம்கள்',
    groupLabel: 'குழு',
    noAttendanceSavedYet: 'வருகை பதிவுகள் இன்னும் இல்லை',
    noAttendanceSavedDesc: 'வருகை பதிவு செய்ததும் ஒவ்வொரு டீமின் விவரமும் இங்கே தெரியும்.',

    teamsPageSubtitle: 'உங்கள் வேலைக் குழுக்கள், டீம்கள் மற்றும் பணியாளர் எண்ணிக்கையைச் சேர்க்கவும்',
    addGroupTitle: 'குழு சேர்',
    editGroupTitle: 'குழுவைத் திருத்து',
    groupPlaceholder: 'எ.கா: எலக்ட்ரிக்கல், பெயிண்டிங், சிவில்...',
    createGroupBtn: 'குழு உருவாக்கு',
    updateGroupBtn: 'குழுவை அப்டேட் செய்',
    groupsHeading: 'குழுக்கள்',
    noGroupsYet: 'குழுக்கள் இன்னும் இல்லை',
    noGroupsDesc: 'மேலே உங்கள் முதல் குழுவை உருவாக்கவும்.',
    addTeamTitle: 'டீம் சேர்',
    editTeamTitle: 'டீமைத் திருத்து',
    selectGroupPlaceholder: 'குழுவைத் தேர்ந்தெடு...',
    teamNameLabel: 'டீம் பெயர்',
    teamNamePlaceholder: 'எ.கா: எலக்ட்ரிக்கல் டீம்',
    teamSizeLabel: 'டீம் அளவு',
    teamActiveCheckbox: 'தினசரி வருகைக்கு இந்த டீம் செயல்பாட்டில் உள்ளது',
    createTeamBtn: 'டீம் உருவாக்கு',
    updateTeamBtn: 'டீமை அப்டேட் செய்',
    sizeCol: 'அளவு',
    headsCol: 'தலைவர்கள்',
    statusCol: 'நிலை',
    activeBadge: 'செயலில்',
    inactiveBadge: 'நிறுத்தப்பட்டது',
    noTeamsConfiguredTitle: 'டீம்கள் இன்னும் சேர்க்கப்படவில்லை',
    noTeamsConfiguredDesc: 'முதலில் ஒரு குழுவை உருவாக்கி, பின்னர் டீம்களைச் சேர்க்கவும்.',

    headsPageSubtitle: 'டீம் ஹெட்களை இங்கே சேர்த்து, அவர்களுக்கான தனி வருகை பதிவு இணைப்பைப் பகிரவும்',
    addHeadTitle: 'டீம் ஹெட் சேர்',
    editHeadTitle: 'டீம் ஹெட் திருத்து',
    headNameLabel: 'டீம் ஹெட் பெயர்',
    headNamePlaceholder: 'எ.கா: டீம் ஹெட் பெயர்',
    phoneOptionalLabel: 'தொலைபேசி எண் (விருப்பம், 10 இலக்கம்)',
    assignTeamsLabel: 'டீம் ஒதுக்குக',
    createTeamsFirstHint: 'முதலில் "குழுக்கள் & டீம்" பக்கத்தில் டீம்களை உருவாக்கவும்.',
    createHeadBtn: 'டீம் ஹெட் உருவாக்கு',
    saveChangesBtn: 'மாற்றங்களைச் சேமி',
    headIsolationNote:
      'ஒவ்வொரு டீம் ஹெட்டிற்கும் அவர்களுடைய டீம் மட்டுமே தெரியும். அவர்கள் வருகையை அப்டேட் செய்தவுடன் அட்மின் போர்டலிலும் உடனே மாறிவிடும்.',
    registeredHeadsTitle: 'பதிவு செய்யப்பட்ட டீம் ஹெட்கள் & இணைப்புகள்',
    registeredHeadsSubtitle: 'புதிய டேபில் திறக்கலாம் அல்லது வாட்ஸ்அப்பில் தனி இணைப்பை அனுப்பலாம்.',
    noHeadsYetTitle: 'டீம் ஹெட்கள் இன்னும் இல்லை',
    noHeadsYetDesc: 'இடது பக்கம் ஒவ்வொரு டீம் ஹெட்டையும் சேர்த்து அவர்களின் இணைப்பைப் பகிரவும்.',
    phonePrefix: 'தொலைபேசி:',
    unassignedBadge: 'ஒதுக்கப்படவில்லை',
    openHeadScreenBtn: 'ஹெட் திரை திற',
    copyPersonalLinkBtn: 'இணைப்பை நகலெடு',
    linkCopiedBtn: 'நகலெடுக்கப்பட்டது!',
    sendOnWhatsappBtn: 'வாட்ஸ்அப்பில் அனுப்பு',
    assignOneTeamError: 'குறைந்தபட்சம் ஒரு டீமையாவது தேர்ந்தெடுக்கவும்.',

    reportPageTitle: 'ரிப்போர்ட் பகிர்வு',
    reportPageSubtitle: 'தினசரி வருகை படத்தைப் பதிவிறக்கவும் அல்லது வாட்ஸ்அப்பில் பகிரவும்',
    reportDateLabel: 'ரிப்போர்ட் தேதி',
    refreshLiveData: 'தரவைப் புதுப்பி',
    dailySummaryImage: 'தினசரி வருகை சுருக்கம்',
    totalPresent: 'மொத்த வருகை',
    generatePngBtn: 'படம் உருவாக்கு',
    renderingPngBtn: 'படம் உருவாகிறது...',
    downloadPngBtn: 'படம் பதிவிறக்கு',
    shareWhatsappBtn: 'வாட்ஸ்அப்பில் அனுப்பு',
    shareSheetBtn: 'படத்தை வாட்ஸ்அப்பில் பகிர்',
    presentCol: 'வந்தவர்கள்',
    attendanceUpdatedSuccess: 'வருகை வெற்றிகரமாக அப்டேட் செய்யப்பட்டது!',
    noTeamsRecorded: 'டீம்கள் பதிவு செய்யப்படவில்லை.',
    preview3dLabel: '3D லைவ் முன்னோட்டம் (உயர் தரம்)',
    pngReadyBadge: 'படம் தயார்',
    reportShareMobileHint: 'படத்தை நேரடியாக அனுப்ப வாட்ஸ்அப் பகிர் பட்டனை அழுத்தவும்.',
    reportShareDesktopHint: 'முதலில் படம் பதிவிறக்கு அழுத்தி, பின்னர் வாட்ஸ்அப்பில் அனுப்பி படத்தை இணைக்கவும்.',
    pngGeneratedMsg: 'உயர் தர வருகை படம் தயாராகிவிட்டது.',
    pngDownloadedMsg: 'உயர் தர வருகை படம் பதிவிறக்கப்பட்டது.',

    settingsSubtitle: 'நிரந்தர தரவு சேமிப்பு, எக்செல் பேக்கப், உள்நுழைவு மற்றும் அடிப்படை அமைப்புகள்',
    siteDefaultsTitle: 'அடிப்படை அமைப்புகள்',
    siteDefaultsDesc: 'டீம் ஹெட் பதிவுகள், தேதி மற்றும் தினசரி ரிப்போர்ட்டுகளுக்குப் பயன்படும்.',
    siteNameLabel: 'தளப் பெயர் (தினசரி ரிப்போர்ட்டில் வரும்)',
    serverTimezoneLabel: 'நேர மண்டலம்',
    defaultDayTypeLabel: 'இயல்பு நாள் வகை',
    fullDayDefaultOption: 'முழு நாள் (இயல்பு)',
    saveSettingsBtn: 'அமைப்புகளைச் சேமி',
    savingSettingsBtn: 'சேமிக்கிறது...',
    settingsSavedMsg: 'அமைப்புகள் வெற்றிகரமாகச் சேமிக்கப்பட்டன.',
    adminPasswordTitle: 'அட்மின் கடவுச்சொல் (வெளியீட்டிற்குத் தயார்)',
    adminPasswordDesc: 'இப்போது கடவுச்சொல் தேவையில்லை. வெளியிடும்போது எப்போது வேண்டுமானாலும் மாற்றலாம்.',
    newPasswordLabel: 'புதிய கடவுச்சொல் (குறைந்தது 6 எழுத்துகள்)',
    newPasswordPlaceholder: 'புதிய கடவுச்சொல்லை உள்ளிடவும்',
    savePasswordBtn: 'கடவுச்சொல் சேமி',
    updatingBtn: 'மாற்றுகிறது...',
    passwordSavedMsg: 'அட்மின் கடவுச்சொல் சேமிக்கப்பட்டது!',
    activityHistoryTitle: 'செயல்பாட்டு வரலாறு',
    activityHistoryDesc: 'வருகை அப்டேட்கள், திரும்பப் பெற்றவை மற்றும் டீம் மாற்றங்கள்',
    allActivityOption: 'எல்லா செயல்பாடுகள்',
    attendanceOption: 'வருகை பதிவு',
    undoActionsOption: 'திரும்பப் பெற்றவை',
    clearBtn: 'அழி',
    noActivityTitle: 'செயல்பாடுகள் இன்னும் இல்லை',
    noActivityDesc: 'அட்மின் மற்றும் டீம் ஹெட் செயல்கள் இங்கே தானாகப் பதிவாகும்.',
    timestampCol: 'நேரம்',
    actorCol: 'செய்தவர்',
    actionCol: 'செயல்',
    entityCol: 'வகை',
    detailsCol: 'விவரம்',
    historyClearedMsg: 'செயல்பாட்டு வரலாறு அழிக்கப்பட்டது.',

    storageTitle: 'நிரந்தர தரவு சேமிப்பு',
    storageActiveBadge: 'நிரந்தரமாகச் சேமிக்கப்படுகிறது',
    storageSubtitle:
      'ஒவ்வொரு நாளின் வருகைப் பதிவும் நிரந்தரமாகச் சேமிக்கப்பட்டு தினமும் தானாக பேக்கப் எடுக்கப்படுகிறது — பிரவுசர் அல்லது கணினியை மூடினாலும் தரவு அழியாது.',
    storageDaysSaved: 'சேமிக்கப்பட்ட நாட்கள்',
    storageEntriesSaved: 'வருகைப் பதிவுகள்',
    storageTeamsGroups: 'டீம்கள் & குழுக்கள்',
    storageDiskSize: 'தரவு அளவு',
    storageLocationLabel: 'நிரந்தர தரவுக் கோப்பு',
    storageSaveBackupBtn: 'இப்போது பேக்கப் சேமி',
    storageSavingBackupBtn: 'பேக்கப் சேமிக்கிறது...',
    storageDownloadBackupBtn: 'எக்செல் பேக்கப் பதிவிறக்கு (.xlsx)',
    storageRestoreFileBtn: 'கோப்பிலிருந்து மீட்டெடு',
    storageRestoringBtn: 'மீட்டெடுக்கிறது...',
    storageRecentBackupsTitle: 'தானியங்கி தினசரி பேக்கப் கோப்புகள்',
    storageAutoDailyBadge: 'தினசரி பேக்கப்',
    storageManualBadge: 'கையேடு',
    storageSafetyBadge: 'பாதுகாப்பு நகல்',
    storageRestoreBtn: 'மீட்டெடு',
    storageBackupCreatedMsg: 'நிரந்தர பேக்கப் வெற்றிகரமாகச் சேமிக்கப்பட்டது!',
    storageBackupDownloadedMsg: 'எக்செல் பேக்கப் கோப்பு (.xlsx) உங்கள் சாதனத்தில் பதிவிறக்கப்பட்டது.',
    storageRestoredMsg: 'பேக்கப் வெற்றிகரமாக மீட்டெடுக்கப்பட்டது! எல்லா தினசரி பதிவுகளும் திரும்ப வந்தன.',
    storageRestoreConfirm:
      'இந்த பேக்கப்பை மீட்டெடுக்கவா? அதற்கு முன் தற்போதைய தரவின் பாதுகாப்பு நகல் தானாகச் சேமிக்கப்படும்.',
    storageNoBackupsYet: 'முதல் தினசரி பேக்கப் இங்கே தானாகத் தோன்றும்.',
    storagePermanentPill: 'தரவு நிரந்தரமாகச் சேமிக்கப்பட்டது',
    storageResetBtn: 'புதிய தொடக்கம் (அனைத்தையும் அழி)',
    storageResettingBtn: 'அழிக்கிறது...',
    storageResetConfirm:
      'எல்லா டீம்கள், குழுக்கள், டீம் ஹெட்கள் மற்றும் வருகைப் பதிவுகளை அழித்து புதிதாகத் தொடங்கவா? (உங்கள் உள்நுழைவு பயனர் பெயர் & கடவுச்சொல் மாறாது.)',
    storageResetDoneMsg: 'எல்லா சோதனைத் தரவுகளும் அழிக்கப்பட்டன! இப்போது உங்கள் தளம் புதிதாக உள்ளது.',
    storageResetHeadsBtn: 'டீம் ஹெட்களை மட்டும் அழி',
    storageResetHeadsConfirm:
      'எல்லா டீம் ஹெட்களையும் மட்டும் நீக்கிவிட்டு புதிதாகச் சேர்க்கவா? (உங்கள் டீம்கள் மற்றும் வருகைப் பதிவுகள் எதுவும் அழியாது!)',
    storageResetHeadsDoneMsg:
      'டீம் ஹெட்கள் மட்டும் நீக்கப்பட்டன! உங்கள் டீம்கள் & வருகைப் பதிவுகள் பாதுகாப்பாக உள்ளன.',
    storageResetKeepBackupBtn: 'பேக்கப் சேமித்துவிட்டு டீம்களை ரீசெட் செய்',
    storageResetKeepBackupConfirm:
      'முதலில் தற்போதைய தரவை பாதுகாப்பாக பேக்கப் சேமித்துவிட்டு, டீம்கள் & டீம் ஹெட்களை மட்டும் புதிதாகத் தொடங்கவா?',
    storageResetKeepBackupDoneMsg:
      'பழைய தரவு பேக்கப்பில் பாதுகாப்பாக சேமிக்கப்பட்டது! இப்போது புதிய டீம்கள் & டீம் ஹெட்களைச் சேர்க்கலாம்.',
    storageResetSectionTitle: 'ரீசெட் & கிளியர் விருப்பங்கள்',

    presentLabel: 'வந்தவர்கள்',
    absentLabel: 'வராதவர்கள்',
    dateTimeCol: 'தேதி & நேரம்',
    usernameLabel: 'பயனர் பெயர்',
    usernamePlaceholder: 'பயனர் பெயரை உள்ளிடவும்',
    portalAccessOnly: 'அட்மின் & டீம் ஹெட் மட்டும்',
    selectHeadToLogin: 'டீம் ஹெட் பெயரைத் தேர்ந்தெடுக்கவும்',
    loginCredentialsTitle: 'போர்ட்டல் உள்நுழைவு (பொது பயனர் பெயர் & கடவுச்சொல்)',
    loginCredentialsDesc:
      'அட்மின் மற்றும் டீம் ஹெட் மட்டும் இந்த எளிய பயனர் பெயர் மற்றும் கடவுச்சொல்லைப் பயன்படுத்தி உள்ளே வர முடியும். இரண்டையும் எப்போது வேண்டுமானாலும் மாற்றலாம்.',
    newPasswordOptionalLabel: 'புதிய கடவுச்சொல் (மாற்ற வேண்டாம் என்றால் காலியாக விடவும்)',
    saveCredentialsBtn: 'பயனர் பெயர் & கடவுச்சொல் சேமி',
    credentialsSavedMsg: 'பொது பயனர் பெயர் & கடவுச்சொல் நிரந்தரமாக மாற்றப்பட்டது!',
    noMarkedTeamsToday: 'இந்தத் தேதியில் எந்த டீமும் வருகை பதிவு செய்யவில்லை.',
    enterCountBeforeSave: 'சேமிப்பதற்கு முன் குறைந்தது முழு நாள், அரை நாள் அல்லது வராதவர்கள் எண்ணிக்கையைத் தேர்ந்தெடுக்கவும்.',

    loginHeroHeadline: 'ஒவ்வொரு டீம் ஹெட்டிற்கும் எளிய 1-தட்டல் வருகை பதிவு.',
    loginHeroDesc:
      'ஒவ்வொரு டீம் ஹெட்டும் தங்கள் திரையைத் திறந்து எத்தனை பேர் வந்தார்கள் என்று தட்டி அப்டேட் செய்தால், அட்மின் போர்டலில் உடனே மாறிவிடும்.',
    loginFeature1Title: 'எளிய நம்பர் தட்டல்',
    loginFeature1Desc: 'அனைவரும் எளிதாகப் பயன்படுத்த பெரிய நம்பர் பட்டன்கள்.',
    loginFeature2Title: 'நேரடி அட்மின் சிங்க்',
    loginFeature2Desc: 'டீம் ஹெட் அப்டேட் உடனடியாக அட்மின் போர்டல் & ரிப்போர்ட்டில் தெரியும்.',
    loginBrandFooter: 'வொர்க்டிராக் · அட்மின் & டீம் ஹெட் போர்டல்',
    noPasswordNeededBadge: 'கடவுச்சொல் தேவையில்லை',
    choosePortalTitle: 'போர்டல் தேர்வு',
    choosePortalDesc: 'உடனே திறக்க கீழே உள்ள போர்டலைத் தட்டவும்.',
    openAdminPortalBtn: 'அட்மின் போர்டல் திற',
    teamHeadPortalsHeading: 'டீம் ஹெட் போர்டல்கள்',
    noHeadsPortalHint: 'டீம் ஹெட்கள் இன்னும் இல்லை. அட்மின் போர்டல் → டீம் ஹெட் சென்று முதலில் சேர்க்கவும்.',
    noTeamAssignedLabel: 'டீம் ஒதுக்கப்படவில்லை',
    signInTitle: 'வொர்க்டிராக் உள்நுழைவு',
    signInDesc: 'உங்கள் அட்மின் அல்லது டீம் ஹெட் விவரங்களை உள்ளிடவும்.',
    loginEmailLabel: 'மின்னஞ்சல், பயனர் பெயர் அல்லது எண்',
    passwordLabel: 'கடவுச்சொல்',
    passwordPlaceholder: 'கடவுச்சொல்லை உள்ளிடவும்',
    showBtn: 'காட்டு',
    hideBtn: 'மறை',
    signInBtn: 'உள்நுழை',
    signingInBtn: 'உள்நுழைகிறது...',
    securityReadyTitle: 'பாதுகாப்பு வசதி தயார்',
    securityReadyDesc: 'வெளியிடும்போது கடவுச்சொல் பாதுகாப்பை அமைப்புகள் பக்கத்தில் இயக்கலாம்.',

    teamHeadBadge: 'டீம் ஹெட்',
    savedToday: 'இன்று பதிவானது',
    recentDays: 'சமீபத்திய நாட்கள்',
    sentToAdminNote: 'அட்மின் போர்டலில் தானாக அப்டேட் ஆனது.',
    noTeamAssignedTitle: 'டீம் ஒதுக்கப்படவில்லை',
    noTeamAssignedDesc: 'டீம் ஹெட் பக்கத்தில் உங்கள் பெயருக்கு டீம் ஒதுக்க அட்மினிடம் கேட்கவும்.',
    tapAboveToSaveDesc: 'மேலே முழு நாள் & அரை நாள் எண்ணிக்கையைத் தட்டி அப்டேட் அழுத்தவும்.',
  },

  hi: {
    loadingData: 'लोड हो रहा है...',
    tryAgain: 'फिर कोशिश करें',
    adminRoleLabel: 'एडमिन',
    teamSingular: 'टीम',
    teamPlural: 'टीमें',
    fromLabel: 'से',
    toLabel: 'तक',
    weekdaysShort: ['सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि', 'रवि'],

    navOverview: 'मुख्य पृष्ठ',
    navMarkAttendance: 'हाज़िरी लगाएं',
    navDailyHistory: 'दैनिक इतिहास',
    navTeamsGroups: 'टीम और ग्रुप',
    navTeamHeads: 'टीम हेड',
    navShareReport: 'रिपोर्ट शेयर',
    navSettings: 'सेटिंग्स',
    adminAccount: 'एडमिन खाता',
    administratorFallback: 'एडमिन',
    switchPortal: 'पोर्टल बदलें',
    logout: 'लॉगआउट',
    menu: 'मेनू',
    textSize: 'अक्षर आकार',
    animations: '3D एनीमेशन',
    language: 'भाषा',
    on: 'ऑन',
    off: 'ऑफ़',
    normal: 'सामान्य',
    largeText: 'बड़ा A+',

    liveSyncReady: 'लाइव सिंक चालू',
    overviewTitle: 'वर्कट्रैक मुख्य पृष्ठ',
    overviewEmptySubtitle:
      'पहले अपनी टीमें और टीम हेड जोड़ें। हर अपडेट यहां अपने आप दिखाई देगा।',
    markedPresentSoFar: 'आज अब तक उपस्थित दर्ज हुए हैं।',
    addFirstTeam: 'पहली टीम जोड़ें',
    markAttendanceBtn: 'हाज़िरी लगाएं',
    teamHeadsBtn: 'टीम हेड',
    shareReportBtn: 'रिपोर्ट शेयर करें',
    teamsHeading: 'टीमें',
    clickAnyTeamHint: 'आज की संख्या दर्ज करने के लिए किसी भी टीम पर क्लिक करें',
    addTeamBtn: 'टीम जोड़ें',
    searchTeamPlaceholder: 'टीम का नाम खोजें...',
    allGroups: 'सभी ग्रुप',
    markedBadge: 'दर्ज हुआ',
    notMarkedBadge: 'बाकी है',
    updatedBy: 'अपडेट किया',
    waitingForUpdate: 'अपडेट का इंतज़ार है',
    editBtn: 'बदलें',
    deleteBtn: 'हटाएं',
    todayBtn: 'आज',
    prevDay: 'पिछला दिन',
    nextDay: 'अगला दिन',
    jumpToDate: 'तारीख चुनें',
    recentUpdates: 'ताज़ा अपडेट',
    liveBadge: 'लाइव',
    noUpdatesYet: 'अभी कोई अपडेट नहीं',
    noUpdatesDesc: 'हाज़िरी दर्ज होते ही यहां तुरंत दिखाई देगी।',
    noTeamsFound: 'कोई टीम नहीं मिली',
    noTeamsDesc: 'ऊपर दिए बटन से अपनी टीम जोड़ें।',

    step1: 'चरण 1',
    step2: 'चरण 2',
    step3: 'चरण 3',
    step1Title: 'टीमें जोड़ें',
    step1Desc: 'इलेक्ट्रिकल, पेंटर, मेसन जैसी अपनी टीमें बनाएं।',
    step1Cta: 'टीम पेज खोलें',
    step2Title: 'टीम हेड जोड़ें',
    step2Desc: 'हर टीम हेड को उनकी टीम दें ताकि वे अपना लिंक उपयोग कर सकें।',
    step2Cta: 'टीम हेड खोलें',
    step3Title: 'दैनिक हाज़िरी लगाएं',
    step3Desc: 'पूरा दिन और आधा दिन की गिनती चुनकर सेव करें — 1-क्लिक अनडू के साथ।',
    step3Cta: 'हाज़िरी पेज खोलें',

    markPageSubtitle: 'टीम चुनें, पूरा दिन और आधा दिन के सदस्य चुनें और सेव करें',
    selectTeam: 'टीम चुनें',
    noTeamsInGroup: 'इस ग्रुप में कोई टीम नहीं',
    noTeamsInGroupDesc: 'सभी टीमें देखने के लिए ऊपर "सभी ग्रुप" चुनें।',
    selectTeamPromptDesc: 'हाज़िरी दर्ज करने के लिए बाईं ओर से एक टीम चुनें।',
    fullDayMembers: 'पूरा दिन सदस्य',
    fullDayHint: 'पूरा दिन आने वाले कर्मचारियों की संख्या चुनें',
    halfDayMembers: 'आधा दिन सदस्य',
    halfDayHint: 'आधा दिन आने वालों की संख्या चुनें (कोई न हो तो 0)',
    fullDay: 'पूरा दिन',
    halfDay: 'आधा दिन',
    fullShort: 'पूरा',
    halfShort: 'आधा',
    memberSingular: 'सदस्य',
    memberPlural: 'सदस्य',
    totalLabel: 'कुल',
    saveBtn: 'सेव करें',
    updateBtn: 'अपडेट करें',
    savingBtn: 'सेव हो रहा है...',
    updatedExclaim: 'अपडेट हो गया!',
    savedExclaim: 'सेव हो गया!',
    deleteEntry: 'एंट्री हटाएं',
    deletingBtn: 'हटाया जा रहा है...',
    undoBtn: 'वापस करें',
    undoingBtn: 'वापस हो रहा है...',
    doneBtn: 'ठीक है',
    lastChange: 'पिछला बदलाव:',
    undonePrefix: 'वापस लिया गया:',
    backToToday: 'आज पर जाएं',

    historyTitle: 'दैनिक इतिहास',
    historySubtitle: 'तारीख के अनुसार पूरा दिन और आधा दिन की हाज़िरी देखें या बदलें',
    allDates: 'सभी तारीखें',
    singleDate: 'एक तारीख',
    dateRange: 'तारीख सीमा',
    dateCol: 'तारीख',
    teamCol: 'टीम',
    markedByCol: 'दर्ज किया',
    totalCol: 'कुल',
    actionsCol: 'विकल्प',
    refreshBtn: 'रिफ्रेश',
    allTeams: 'सभी टीमें',
    groupLabel: 'ग्रुप',
    noAttendanceSavedYet: 'अभी कोई हाज़िरी दर्ज नहीं है',
    noAttendanceSavedDesc: 'हाज़िरी लगाते ही हर टीम की दैनिक गिनती यहां दिखेगी।',

    teamsPageSubtitle: 'अपने कार्य ग्रुप, टीमें और टीम का आकार जोड़ें',
    addGroupTitle: 'ग्रुप जोड़ें',
    editGroupTitle: 'ग्रुप बदलें',
    groupPlaceholder: 'जैसे: इलेक्ट्रिकल, पेंटिंग, सिविल...',
    createGroupBtn: 'ग्रुप बनाएं',
    updateGroupBtn: 'ग्रुप अपडेट करें',
    groupsHeading: 'ग्रुप',
    noGroupsYet: 'अभी कोई ग्रुप नहीं',
    noGroupsDesc: 'ऊपर अपना पहला ग्रुप बनाएं।',
    addTeamTitle: 'टीम जोड़ें',
    editTeamTitle: 'टीम बदलें',
    selectGroupPlaceholder: 'ग्रुप चुनें...',
    teamNameLabel: 'टीम का नाम',
    teamNamePlaceholder: 'जैसे: इलेक्ट्रिकल टीम',
    teamSizeLabel: 'टीम आकार',
    teamActiveCheckbox: 'दैनिक हाज़िरी के लिए टीम सक्रिय है',
    createTeamBtn: 'टीम बनाएं',
    updateTeamBtn: 'टीम अपडेट करें',
    sizeCol: 'आकार',
    headsCol: 'हेड',
    statusCol: 'स्थिति',
    activeBadge: 'सक्रिय',
    inactiveBadge: 'निष्क्रिय',
    noTeamsConfiguredTitle: 'अभी कोई टीम नहीं जोड़ी गई',
    noTeamsConfiguredDesc: 'पहले एक ग्रुप बनाएं, फिर अपनी टीमें जोड़ें।',

    headsPageSubtitle: 'यहां टीम हेड जोड़ें और उनका व्यक्तिगत हाज़िरी लिंक शेयर करें',
    addHeadTitle: 'टीम हेड जोड़ें',
    editHeadTitle: 'टीम हेड बदलें',
    headNameLabel: 'टीम हेड का नाम',
    headNamePlaceholder: 'जैसे: टीम हेड का नाम',
    phoneOptionalLabel: 'फ़ोन नंबर (वैकल्पिक, 10 अंक)',
    assignTeamsLabel: 'टीम चुनें',
    createTeamsFirstHint: 'पहले "टीम और ग्रुप" में टीमें बनाएं।',
    createHeadBtn: 'टीम हेड बनाएं',
    saveChangesBtn: 'बदलाव सेव करें',
    headIsolationNote:
      'हर टीम हेड को केवल अपनी टीम दिखती है। उनके अपडेट करते ही एडमिन पोर्टल अपने आप अपडेट हो जाता है।',
    registeredHeadsTitle: 'पंजीकृत टीम हेड और लिंक',
    registeredHeadsSubtitle: 'नए टैब में खोलें या व्हाट्सएप पर व्यक्तिगत लिंक भेजें।',
    noHeadsYetTitle: 'अभी कोई टीम हेड नहीं',
    noHeadsYetDesc: 'बाईं ओर टीम हेड जोड़ें और उनका 1-टैप लिंक शेयर करें।',
    phonePrefix: 'फ़ोन:',
    unassignedBadge: 'टीम नहीं दी गई',
    openHeadScreenBtn: 'हेड स्क्रीन खोलें',
    copyPersonalLinkBtn: 'लिंक कॉपी करें',
    linkCopiedBtn: 'लिंक कॉपी हुआ!',
    sendOnWhatsappBtn: 'व्हाट्सएप पर भेजें',
    assignOneTeamError: 'कम से कम एक टीम चुनें।',

    reportPageTitle: 'रिपोर्ट शेयर',
    reportPageSubtitle: 'दैनिक हाज़िरी कार्ड डाउनलोड करें या व्हाट्सएप पर शेयर करें',
    reportDateLabel: 'रिपोर्ट तारीख',
    refreshLiveData: 'डेटा रिफ्रेश करें',
    dailySummaryImage: 'दैनिक हाज़िरी कार्ड',
    totalPresent: 'कुल उपस्थिति',
    generatePngBtn: 'PNG कार्ड बनाएं',
    renderingPngBtn: 'PNG बन रहा है...',
    downloadPngBtn: 'PNG डाउनलोड करें',
    shareWhatsappBtn: 'व्हाट्सएप पर भेजें',
    shareSheetBtn: 'PNG व्हाट्सएप शेयर करें',
    presentCol: 'उपस्थित',
    attendanceUpdatedSuccess: 'हाज़िरी सफलतापूर्वक अपडेट हुई!',
    noTeamsRecorded: 'अभी कोई टीम दर्ज नहीं है।',
    preview3dLabel: '3D लाइव प्रीव्यू (हाई-क्वालिटी PNG)',
    pngReadyBadge: 'PNG तैयार',
    reportShareMobileHint: 'सीधे इमेज भेजने के लिए शेयर बटन दबाएं।',
    reportShareDesktopHint: 'पहले PNG डाउनलोड करें, फिर व्हाट्सएप में अटैच करें।',
    pngGeneratedMsg: 'हाई-क्वालिटी PNG तैयार है।',
    pngDownloadedMsg: 'PNG रिपोर्ट डाउनलोड हो गई।',

    settingsSubtitle: 'स्थायी डेटा संग्रहण, एक्सेल बैकअप, लॉगिन और साइट सेटिंग्स',
    siteDefaultsTitle: 'बुनियादी सेटिंग्स',
    siteDefaultsDesc: 'टीम हेड अपडेट, तारीख और दैनिक रिपोर्ट पर लागू होती हैं।',
    siteNameLabel: 'साइट का नाम (रिपोर्ट पर छपेगा)',
    serverTimezoneLabel: 'समय क्षेत्र',
    defaultDayTypeLabel: 'डिफ़ॉल्ट दिन प्रकार',
    fullDayDefaultOption: 'पूरा दिन (डिफ़ॉल्ट)',
    saveSettingsBtn: 'सेटिंग्स सेव करें',
    savingSettingsBtn: 'सेव हो रहा है...',
    settingsSavedMsg: 'सेटिंग्स सेव हो गईं।',
    adminPasswordTitle: 'एडमिन पासवर्ड',
    adminPasswordDesc: 'अभी स्थानीय उपयोग के लिए पासवर्ड की आवश्यकता नहीं है। लाइव करते समय बदल सकते हैं।',
    newPasswordLabel: 'नया पासवर्ड (कम से कम 6 अक्षर)',
    newPasswordPlaceholder: 'नया पासवर्ड लिखें',
    savePasswordBtn: 'पासवर्ड सेव करें',
    updatingBtn: 'अपडेट हो रहा है...',
    passwordSavedMsg: 'एडमिन पासवर्ड सेव हो गया!',
    activityHistoryTitle: 'गतिविधि इतिहास',
    activityHistoryDesc: 'हाज़िरी अपडेट, वापस लिए बदलाव और टीम परिवर्तन',
    allActivityOption: 'सभी गतिविधियां',
    attendanceOption: 'हाज़िरी',
    undoActionsOption: 'वापस किए बदलाव',
    clearBtn: 'साफ़ करें',
    noActivityTitle: 'अभी कोई गतिविधि नहीं',
    noActivityDesc: 'एडमिन और टीम हेड के कार्य यहां अपने आप दर्ज होंगे।',
    timestampCol: 'समय',
    actorCol: 'द्वारा',
    actionCol: 'कार्य',
    entityCol: 'प्रकार',
    detailsCol: 'विवरण',
    historyClearedMsg: 'इतिहास साफ़ कर दिया गया।',

    storageTitle: 'स्थायी डेटा संग्रहण',
    storageActiveBadge: 'स्थायी रूप से सुरक्षित',
    storageSubtitle:
      'हर दिन की हाज़िरी डिस्क पर स्थायी रूप से सेव होती है और रोज़ाना ऑटो बैकअप बनता है — ब्राउज़र या कंप्यूटर बंद करने पर डेटा नहीं मिटेगा।',
    storageDaysSaved: 'सेव किए गए दिन',
    storageEntriesSaved: 'हाज़िरी प्रविष्टियाँ',
    storageTeamsGroups: 'टीम व ग्रुप',
    storageDiskSize: 'डेटाबेस आकार',
    storageLocationLabel: 'स्थायी डेटाबेस फ़ाइल',
    storageSaveBackupBtn: 'अभी बैकअप सेव करें',
    storageSavingBackupBtn: 'बैकअप सेव हो रहा है...',
    storageDownloadBackupBtn: 'एक्सेल बैकअप डाउनलोड करें (.xlsx)',
    storageRestoreFileBtn: 'फ़ाइल से रिस्टोर करें',
    storageRestoringBtn: 'रिस्टोर हो रहा है...',
    storageRecentBackupsTitle: 'स्वचालित दैनिक बैकअप फ़ाइलें',
    storageAutoDailyBadge: 'दैनिक बैकअप',
    storageManualBadge: 'मैनुअल',
    storageSafetyBadge: 'सुरक्षा कॉपी',
    storageRestoreBtn: 'रिस्टोर',
    storageBackupCreatedMsg: 'स्थायी बैकअप सफलतापूर्वक सेव हो गया!',
    storageBackupDownloadedMsg: 'एक्सेल बैकअप फ़ाइल (.xlsx) आपके डिवाइस में डाउनलोड हो गई।',
    storageRestoredMsg: 'बैकअप सफलतापूर्वक रिस्टोर हो गया! सभी दैनिक रिकॉर्ड वापस आ गए हैं।',
    storageRestoreConfirm:
      'क्या यह बैकअप रिस्टोर करें? पहले आपके मौजूदा डेटा की एक सुरक्षा कॉपी अपने आप सेव होगी।',
    storageNoBackupsYet: 'पहला दैनिक बैकअप यहाँ अपने आप दिखाई देगा।',
    storagePermanentPill: 'डेटा स्थायी रूप से सुरक्षित',
    storageResetBtn: 'नया प्रारंभ (सभी डेटा हटाएँ)',
    storageResettingBtn: 'साफ़ हो रहा है...',
    storageResetConfirm:
      'क्या सभी टीम, ग्रुप, टीम हेड और हाज़िरी रिकॉर्ड हटाकर बिल्कुल नया डैशबोर्ड शुरू करें? (आपका लॉगिन यूज़रनेम और पासवर्ड सुरक्षित रहेगा।)',
    storageResetDoneMsg: 'सभी टेस्ट डेटा हटा दिए गए! आपका डैशबोर्ड अब बिल्कुल नया है।',
    storageResetHeadsBtn: 'केवल टीम हेड हटाएँ',
    storageResetHeadsConfirm:
      'क्या केवल सभी टीम हेड हटाकर नए सिरे से जोड़ें? (आपकी सभी टीमें और हाज़िरी रिकॉर्ड 100% सुरक्षित रहेंगे!)',
    storageResetHeadsDoneMsg: 'सभी टीम हेड हटा दिए गए! आपकी टीमें और हाज़िरी सुरक्षित हैं।',
    storageResetKeepBackupBtn: 'बैकअप रखकर टीम व हेड रीसेट करें',
    storageResetKeepBackupConfirm:
      'पहले मौजूदा डेटा का सुरक्षित बैकअप सेव करके फिर नई टीम व टीम हेड के लिए रीसेट करें?',
    storageResetKeepBackupDoneMsg: 'पुराना डेटा बैकअप में सुरक्षित है और टीम व हेड नए सिरे से रीसेट हो गए!',
    storageResetSectionTitle: 'रीसेट और क्लीनअप विकल्प',

    presentLabel: 'उपस्थित',
    absentLabel: 'अनुपस्थित',
    dateTimeCol: 'तारीख़ व समय',
    usernameLabel: 'यूज़रनेम',
    usernamePlaceholder: 'यूज़रनेम लिखें',
    portalAccessOnly: 'केवल एडमिन और टीम हेड',
    selectHeadToLogin: 'टीम हेड चुनें',
    loginCredentialsTitle: 'पोर्टल लॉगिन (सामान्य यूज़रनेम व पासवर्ड)',
    loginCredentialsDesc:
      'केवल एडमिन और टीम हेड इस आसान यूज़रनेम और पासवर्ड से अंदर आ सकते हैं। दोनों को कभी भी बदल सकते हैं।',
    newPasswordOptionalLabel: 'नया पासवर्ड (न बदलना हो तो खाली छोड़ें)',
    saveCredentialsBtn: 'यूज़रनेम व पासवर्ड सेव करें',
    credentialsSavedMsg: 'सामान्य यूज़रनेम व पासवर्ड स्थायी रूप से अपडेट हो गए!',
    noMarkedTeamsToday: 'इस तारीख़ पर किसी टीम ने हाज़िरी दर्ज नहीं की।',
    enterCountBeforeSave: 'सेव करने से पहले कृपया फुल डे, हाफ़ डे या अनुपस्थित संख्या चुनें।',

    loginHeroHeadline: 'हर टीम हेड के लिए आसान 1-टैप हाज़िरी।',
    loginHeroDesc:
      'हर टीम हेड अपनी स्क्रीन खोलकर संख्या चुनता है और अपडेट दबाता है — एडमिन पोर्टल तुरंत अपडेट हो जाता है।',
    loginFeature1Title: 'आसान नंबर टैप',
    loginFeature1Desc: 'सभी के लिए बड़े नंबर बटन — कोई टाइपिंग नहीं।',
    loginFeature2Title: 'लाइव एडमिन सिंक',
    loginFeature2Desc: 'हर अपडेट तुरंत एडमिन पोर्टल और रिपोर्ट में दिखता है।',
    loginBrandFooter: 'वर्कट्रैक · एडमिन और टीम हेड पोर्टल',
    noPasswordNeededBadge: 'पासवर्ड ज़रूरी नहीं',
    choosePortalTitle: 'पोर्टल चुनें',
    choosePortalDesc: 'तुरंत खोलने के लिए नीचे किसी पोर्टल पर टैप करें।',
    openAdminPortalBtn: 'एडमिन पोर्टल खोलें',
    teamHeadPortalsHeading: 'टीम हेड पोर्टल',
    noHeadsPortalHint: 'अभी कोई टीम हेड नहीं है। एडमिन पोर्टल → टीम हेड में जाकर जोड़ें।',
    noTeamAssignedLabel: 'टीम नहीं दी गई',
    signInTitle: 'वर्कट्रैक लॉगिन',
    signInDesc: 'अपना एडमिन या टीम हेड लॉगिन दर्ज करें।',
    loginEmailLabel: 'ईमेल, यूज़रनेम या फ़ोन',
    passwordLabel: 'पासवर्ड',
    passwordPlaceholder: 'पासवर्ड दर्ज करें',
    showBtn: 'दिखाएं',
    hideBtn: 'छिपाएं',
    signInBtn: 'लॉगिन करें',
    signingInBtn: 'लॉगिन हो रहा है...',
    securityReadyTitle: 'सुरक्षा सेटअप तैयार',
    securityReadyDesc: 'डिप्लॉय करते समय सेटिंग्स से पासवर्ड सुरक्षा चालू की जा सकती है।',

    teamHeadBadge: 'टीम हेड',
    savedToday: 'आज दर्ज हुआ',
    recentDays: 'हाल के दिन',
    sentToAdminNote: 'एडमिन पोर्टल अपने आप अपडेट हो गया।',
    noTeamAssignedTitle: 'कोई टीम नहीं दी गई',
    noTeamAssignedDesc: 'एडमिन से टीम हेड पेज में अपनी टीम जोड़ने को कहें।',
    tapAboveToSaveDesc: 'ऊपर पूरा दिन और आधा दिन की गिनती चुनकर अपडेट दबाएं।',
  },

  ml: {
    loadingData: 'ലോഡ് ചെയ്യുന്നു...',
    tryAgain: 'വീണ്ടും ശ്രമിക്കുക',
    adminRoleLabel: 'അഡ്മിൻ',
    teamSingular: 'ടീം',
    teamPlural: 'ടീമുകൾ',
    fromLabel: 'മുതൽ',
    toLabel: 'വരെ',
    weekdaysShort: ['തിങ്ക', 'ചൊവ്വ', 'ബുധ', 'വ്യാഴ', 'വെള്ളി', 'ശനി', 'ഞായ'],

    navOverview: 'പ്രധാന പേജ്',
    navMarkAttendance: 'ഹാജർ രേഖപ്പെടുത്തുക',
    navDailyHistory: 'ദൈനംദിന ചരിത്രം',
    navTeamsGroups: 'ടീമുകളും ഗ്രൂപ്പുകളും',
    navTeamHeads: 'ടീം ഹെഡുകൾ',
    navShareReport: 'റിപ്പോർട്ട് ഷെയർ',
    navSettings: 'ക്രമീകരണങ്ങൾ',
    adminAccount: 'അഡ്മിൻ അക്കൗണ്ട്',
    administratorFallback: 'അഡ്മിൻ',
    switchPortal: 'പോർട്ടൽ മാറ്റുക',
    logout: 'ലോഗൗട്ട്',
    menu: 'മെനു',
    textSize: 'അക്ഷര വലുപ്പം',
    animations: '3D ആനിമേഷൻ',
    language: 'ഭാഷ',
    on: 'ഓൺ',
    off: 'ഓഫ്',
    normal: 'സാധാരണം',
    largeText: 'വലുത് A+',

    liveSyncReady: 'ലൈവ് സിങ്ക് തയ്യാർ',
    overviewTitle: 'വർക്ക്ട്രാക്ക് പ്രധാന പേജ്',
    overviewEmptySubtitle:
      'ആദ്യം നിങ്ങളുടെ ടീമുകളും ടീം ഹെഡുകളും ചേർക്കുക. എല്ലാ അപ്ഡേറ്റുകളും ഇവിടെ തൽക്ഷണം കാണാം.',
    markedPresentSoFar: 'ഇന്ന് ഇതുവരെ ഹാജർ രേഖപ്പെടുത്തിയിട്ടുണ്ട്.',
    addFirstTeam: 'ആദ്യ ടീം ചേർക്കുക',
    markAttendanceBtn: 'ഹാജർ രേഖപ്പെടുത്തുക',
    teamHeadsBtn: 'ടീം ഹെഡുകൾ',
    shareReportBtn: 'റിപ്പോർട്ട് ഷെയർ',
    teamsHeading: 'ടീമുകൾ',
    clickAnyTeamHint: 'ഇന്നത്തെ എണ്ണം രേഖപ്പെടുത്താൻ ഏതെങ്കിലും ടീമിൽ ക്ലിക്ക് ചെയ്യുക',
    addTeamBtn: 'ടീം ചേർക്കുക',
    searchTeamPlaceholder: 'ടീം തിരയുക...',
    allGroups: 'എല്ലാ ഗ്രൂപ്പുകളും',
    markedBadge: 'രേഖപ്പെടുത്തി',
    notMarkedBadge: 'രേഖപ്പെടുത്തിയില്ല',
    updatedBy: 'അപ്ഡേറ്റ് ചെയ്തത്',
    waitingForUpdate: 'അപ്ഡേറ്റിനായി കാത്തിരിക്കുന്നു',
    editBtn: 'തിരുത്തുക',
    deleteBtn: 'നീക്കം ചെയ്യുക',
    todayBtn: 'ഇന്ന്',
    prevDay: 'മുൻ ദിവസം',
    nextDay: 'അടുത്ത ദിവസം',
    jumpToDate: 'തീയതി തിരഞ്ഞെടുക്കുക',
    recentUpdates: 'സമീപകാല അപ്ഡേറ്റുകൾ',
    liveBadge: 'ലൈവ്',
    noUpdatesYet: 'അപ്ഡേറ്റുകൾ ഇല്ല',
    noUpdatesDesc: 'ഹാജർ രേഖപ്പെടുത്തിയാലുടൻ ഇവിടെ കാണാം.',
    noTeamsFound: 'ടീമുകൾ കണ്ടെത്തിയില്ല',
    noTeamsDesc: 'മുകളിലുള്ള ബട്ടൺ വഴി ടീം ചേർക്കുക.',

    step1: 'ഘട്ടം 1',
    step2: 'ഘട്ടം 2',
    step3: 'ഘട്ടം 3',
    step1Title: 'ടീമുകൾ ചേർക്കുക',
    step1Desc: 'ഇലക്ട്രിക്കൽ, പെയിന്റർ പോലുള്ള ടീമുകൾ നിർമ്മിക്കുക.',
    step1Cta: 'ടീമുകൾ തുറക്കുക',
    step2Title: 'ടീം ഹെഡുകൾ ചേർക്കുക',
    step2Desc: 'ഓരോ ടീം ഹെഡിനും അവരുടെ ടീം നൽകുക.',
    step2Cta: 'ടീം ഹെഡുകൾ തുറക്കുക',
    step3Title: 'ദൈനംദിന ഹാജർ',
    step3Desc: 'ഫുൾ ഡേ, ഹാഫ് ഡേ എണ്ണം തിരഞ്ഞെടുത്ത് സേവ് ചെയ്യുക.',
    step3Cta: 'ഹാജർ തുറക്കുക',

    markPageSubtitle: 'ടീം തിരഞ്ഞെടുത്ത് ഫുൾ ഡേ & ഹാഫ് ഡേ എണ്ണം ടാപ്പ് ചെയ്ത് സേവ് ചെയ്യുക',
    selectTeam: 'ടീം തിരഞ്ഞെടുക്കുക',
    noTeamsInGroup: 'ഈ ഗ്രൂപ്പിൽ ടീമുകൾ ഇല്ല',
    noTeamsInGroupDesc: 'എല്ലാ ടീമുകളും കാണാൻ മുകളിൽ "എല്ലാ ഗ്രൂപ്പുകളും" തിരഞ്ഞെടുക്കുക.',
    selectTeamPromptDesc: 'ഹാജർ രേഖപ്പെടുത്താൻ ഇടതുവശത്ത് നിന്ന് ഒരു ടീം തിരഞ്ഞെടുക്കുക.',
    fullDayMembers: 'ഫുൾ ഡേ അംഗങ്ങൾ',
    fullDayHint: 'ഫുൾ ഡേ വന്ന തൊഴിലാളികളുടെ എണ്ണം ടാപ്പ് ചെയ്യുക',
    halfDayMembers: 'ഹാഫ് ഡേ അംഗങ്ങൾ',
    halfDayHint: 'ഹാഫ് ഡേ വന്നവരുടെ എണ്ണം (ഇല്ലെങ്കിൽ 0)',
    fullDay: 'ഫുൾ ഡേ',
    halfDay: 'ഹാഫ് ഡേ',
    fullShort: 'ഫുൾ',
    halfShort: 'ഹാഫ്',
    memberSingular: 'അംഗം',
    memberPlural: 'അംഗങ്ങൾ',
    totalLabel: 'ആകെ',
    saveBtn: 'സേവ് ചെയ്യുക',
    updateBtn: 'അപ്ഡേറ്റ് ചെയ്യുക',
    savingBtn: 'സേവ് ചെയ്യുന്നു...',
    updatedExclaim: 'അപ്ഡേറ്റ് ചെയ്തു!',
    savedExclaim: 'സേവ് ചെയ്തു!',
    deleteEntry: 'എൻട്രി നീക്കുക',
    deletingBtn: 'നീക്കുന്നു...',
    undoBtn: 'തിരിച്ചെടുക്കുക',
    undoingBtn: 'മാറ്റുന്നു...',
    doneBtn: 'ശരി',
    lastChange: 'അവസാന മാറ്റം:',
    undonePrefix: 'പഴയപടിയാക്കി:',
    backToToday: 'ഇന്നത്തേക്ക്',

    historyTitle: 'ദൈനംദിന ചരിത്രം',
    historySubtitle: 'തീയതി അനുസരിച്ച് ഫുൾ ഡേ & ഹാഫ് ഡേ ഹാജർ കാണുക',
    allDates: 'എല്ലാ തീയതികളും',
    singleDate: 'ഒരു തീയതി',
    dateRange: 'തീയതി പരിധി',
    dateCol: 'തീയതി',
    teamCol: 'ടീം',
    markedByCol: 'രേഖപ്പെടുത്തിയത്',
    totalCol: 'ആകെ',
    actionsCol: 'നടപടികൾ',
    refreshBtn: 'പുതുക്കുക',
    allTeams: 'എല്ലാ ടീമുകളും',
    groupLabel: 'ഗ്രൂപ്പ്',
    noAttendanceSavedYet: 'ഹാജർ രേഖപ്പെടുത്തിയിട്ടില്ല',
    noAttendanceSavedDesc: 'ഹാജർ ചേർത്താലുടൻ ഓരോ ദിവസത്തെയും വിവരങ്ങൾ ഇവിടെ കാണാം.',

    teamsPageSubtitle: 'നിങ്ങളുടെ ഗ്രൂപ്പുകളും ടീമുകളും അംഗങ്ങളുടെ എണ്ണവും ചേർക്കുക',
    addGroupTitle: 'ഗ്രൂപ്പ് ചേർക്കുക',
    editGroupTitle: 'ഗ്രൂപ്പ് തിരുത്തുക',
    groupPlaceholder: 'ഉദാ: ഇലക്ട്രിക്കൽ, പെയിന്റിംഗ്, സിവിൽ...',
    createGroupBtn: 'ഗ്രൂപ്പ് നിർമ്മിക്കുക',
    updateGroupBtn: 'ഗ്രൂപ്പ് അപ്ഡേറ്റ്',
    groupsHeading: 'ഗ്രൂപ്പുകൾ',
    noGroupsYet: 'ഗ്രൂപ്പുകൾ ഇല്ല',
    noGroupsDesc: 'മുകളിൽ ആദ്യ ഗ്രൂപ്പ് ചേർക്കുക.',
    addTeamTitle: 'ടീം ചേർക്കുക',
    editTeamTitle: 'ടീം തിരുത്തുക',
    selectGroupPlaceholder: 'ഗ്രൂപ്പ് തിരഞ്ഞെടുക്കുക...',
    teamNameLabel: 'ടീമിന്റെ പേര്',
    teamNamePlaceholder: 'ഉദാ: ഇലക്ട്രിക്കൽ ടീം',
    teamSizeLabel: 'ടീം വലുപ്പം',
    teamActiveCheckbox: 'ദൈനംദിന ഹാജറിനായി ഈ ടീം സജീവമാണ്',
    createTeamBtn: 'ടീം നിർമ്മിക്കുക',
    updateTeamBtn: 'ടീം അപ്ഡേറ്റ്',
    sizeCol: 'വലുപ്പം',
    headsCol: 'ഹെഡുകൾ',
    statusCol: 'നില',
    activeBadge: 'സജീവം',
    inactiveBadge: 'നിഷ്ക്രിയം',
    noTeamsConfiguredTitle: 'ടീമുകൾ ചേർത്തിട്ടില്ല',
    noTeamsConfiguredDesc: 'ആദ്യം ഒരു ഗ്രൂപ്പ് ചേർത്ത് പിന്നീട് ടീമുകൾ ചേർക്കുക.',

    headsPageSubtitle: 'ടീം ഹെഡുകളെ ചേർത്ത് അവരുടെ ഹാജർ ലിങ്ക് പങ്കിടുക',
    addHeadTitle: 'ടീം ഹെഡ് ചേർക്കുക',
    editHeadTitle: 'ടീം ഹെഡ് തിരുത്തുക',
    headNameLabel: 'ടീം ഹെഡിന്റെ പേര്',
    headNamePlaceholder: 'ഉദാ: ടീം ഹെഡിന്റെ പേര്',
    phoneOptionalLabel: 'ഫോൺ (ഓപ്ഷണൽ, 10 അക്കം)',
    assignTeamsLabel: 'ടീം നൽകുക',
    createTeamsFirstHint: 'ആദ്യം ടീമുകളും ഗ്രൂപ്പുകളും പേജിൽ ടീം ചേർക്കുക.',
    createHeadBtn: 'ടീം ഹെഡ് ചേർക്കുക',
    saveChangesBtn: 'മാറ്റങ്ങൾ സേവ് ചെയ്യുക',
    headIsolationNote:
      'ഓരോ ടീം ഹെഡിനും സ്വന്തം ടീം മാത്രമേ കാണാനാകൂ. അവർ അപ്ഡേറ്റ് ചെയ്താലുടൻ അഡ്മിൻ പോർട്ടലിലും മാറും.',
    registeredHeadsTitle: 'രജിസ്റ്റർ ചെയ്ത ടീം ഹെഡുകളും ലിങ്കുകളും',
    registeredHeadsSubtitle: 'പുതിയ ടാബിൽ തുറക്കാം അല്ലെങ്കിൽ വാട്സാപ്പിൽ ലിങ്ക് അയക്കാം.',
    noHeadsYetTitle: 'ടീം ഹെഡുകൾ ഇല്ല',
    noHeadsYetDesc: 'ഇടതുവശത്ത് ടീം ഹെഡുകളെ ചേർത്ത് ലിങ്ക് പങ്കിടുക.',
    phonePrefix: 'ഫോൺ:',
    unassignedBadge: 'ടീം നൽകിയില്ല',
    openHeadScreenBtn: 'ഹെഡ് സ്ക്രീൻ തുറക്കുക',
    copyPersonalLinkBtn: 'ലിങ്ക് കോപ്പി ചെയ്യുക',
    linkCopiedBtn: 'കോപ്പി ചെയ്തു!',
    sendOnWhatsappBtn: 'വാട്സാപ്പിൽ അയക്കുക',
    assignOneTeamError: 'കുറഞ്ഞത് ഒരു ടീമെങ്കിലും തിരഞ്ഞെടുക്കുക.',

    reportPageTitle: 'റിപ്പോർട്ട് ഷെയർ',
    reportPageSubtitle: 'ദൈനംദിന ഹാജർ ചിത്രം ഡൗൺലോഡ് ചെയ്യുക അല്ലെങ്കിൽ വാട്സാപ്പിൽ അയക്കുക',
    reportDateLabel: 'റിപ്പോർട്ട് തീയതി',
    refreshLiveData: 'ഡാറ്റ പുതുക്കുക',
    dailySummaryImage: 'ദൈനംദിന ഹാജർ കാർഡ്',
    totalPresent: 'ആകെ ഹാജർ',
    generatePngBtn: 'PNG കാർഡ് നിർമ്മിക്കുക',
    renderingPngBtn: 'PNG തയ്യാറാകുന്നു...',
    downloadPngBtn: 'PNG ഡൗൺലോഡ്',
    shareWhatsappBtn: 'വാട്സാപ്പിൽ അയക്കുക',
    shareSheetBtn: 'PNG വാട്സാപ്പിൽ ഷെയർ',
    presentCol: 'ഹാജർ',
    attendanceUpdatedSuccess: 'ഹാജർ വിജയകരമായി അപ്ഡേറ്റ് ചെയ്തു!',
    noTeamsRecorded: 'ടീമുകൾ രേഖപ്പെടുത്തിയിട്ടില്ല.',
    preview3dLabel: '3D ലൈവ് പ്രിവ്യൂ (ഉയർന്ന നിലവാരം)',
    pngReadyBadge: 'PNG തയ്യാർ',
    reportShareMobileHint: 'ചിത്രം നേരിട്ട് അയക്കാൻ ഷെയർ ബട്ടൺ ടാപ്പ് ചെയ്യുക.',
    reportShareDesktopHint: 'ആദ്യം PNG ഡൗൺലോഡ് ചെയ്ത് പിന്നീട് വാട്സാപ്പിൽ അയക്കുക.',
    pngGeneratedMsg: 'ഉയർന്ന നിലവാരമുള്ള PNG തയ്യാറായി.',
    pngDownloadedMsg: 'PNG റിപ്പോർട്ട് ഡൗൺലോഡ് ചെയ്തു.',

    settingsSubtitle: 'സ്ഥിരമായ ഡാറ്റാ സംഭരണം, എക്സൽ ബാക്കപ്പ്, ലോഗിൻ, സൈറ്റ് ക്രമീകരണങ്ങൾ',
    siteDefaultsTitle: 'അടിസ്ഥാന ക്രമീകരണങ്ങൾ',
    siteDefaultsDesc: 'ടീം ഹെഡ് അപ്ഡേറ്റുകൾക്കും റിപ്പോർട്ടുകൾക്കും ബാധകം.',
    siteNameLabel: 'സൈറ്റിന്റെ പേര് (റിപ്പോർട്ടിൽ കാണിക്കും)',
    serverTimezoneLabel: 'സമയമേഖല',
    defaultDayTypeLabel: 'സാധാരണ ദിവസം',
    fullDayDefaultOption: 'ഫുൾ ഡേ (സാധാരണം)',
    saveSettingsBtn: 'ക്രമീകരണങ്ങൾ സേവ്',
    savingSettingsBtn: 'സേവ് ചെയ്യുന്നു...',
    settingsSavedMsg: 'ക്രമീകരണങ്ങൾ സേവ് ചെയ്തു.',
    adminPasswordTitle: 'അഡ്മിൻ പാസ്‌വേഡ്',
    adminPasswordDesc: 'ഇപ്പോൾ പാസ്‌വേഡ് ആവശ്യമില്ല. പിന്നീട് എപ്പോൾ വേണമെങ്കിലും മാറ്റാം.',
    newPasswordLabel: 'പുതിയ പാസ്‌വേഡ് (കുറഞ്ഞത് 6 അക്ഷരം)',
    newPasswordPlaceholder: 'പുതിയ പാസ്‌വേഡ് നൽകുക',
    savePasswordBtn: 'പാസ്‌വേഡ് സേവ്',
    updatingBtn: 'അപ്ഡേറ്റ് ചെയ്യുന്നു...',
    passwordSavedMsg: 'അഡ്മിൻ പാസ്‌വേഡ് സേവ് ചെയ്തു!',
    activityHistoryTitle: 'പ്രവർത്തന ചരിത്രം',
    activityHistoryDesc: 'ഹാജർ അപ്ഡേറ്റുകളും ടീം മാറ്റങ്ങളും',
    allActivityOption: 'എല്ലാ പ്രവർത്തനങ്ങളും',
    attendanceOption: 'ഹാജർ',
    undoActionsOption: 'തിരിച്ചെടുത്തവ',
    clearBtn: 'മായ്ക്കുക',
    noActivityTitle: 'പ്രവർത്തനങ്ങൾ ഇല്ല',
    noActivityDesc: 'അഡ്മിൻ, ടീം ഹെഡ് പ്രവർത്തനങ്ങൾ ഇവിടെ രേഖപ്പെടുത്തും.',
    timestampCol: 'സമയം',
    actorCol: 'ചെയ്തത്',
    actionCol: 'പ്രവർത്തനം',
    entityCol: 'വിഭാഗം',
    detailsCol: 'വിവരങ്ങൾ',
    historyClearedMsg: 'പ്രവർത്തന ചരിത്രം മായ്ച്ചു.',

    storageTitle: 'സ്ഥിരമായ ഡാറ്റാ സംഭരണം',
    storageActiveBadge: 'സ്ഥിരമായി സേവ് ചെയ്തു',
    storageSubtitle:
      'ഓരോ ദിവസത്തെയും ഹാജർ സ്ഥിരമായി ഡിസ്കിൽ സൂക്ഷിക്കുകയും ദിവസവും ഓട്ടോ ബാക്കപ്പ് എടുക്കുകയും ചെയ്യുന്നു — കമ്പ്യൂട്ടർ ഓഫാക്കിയാലും ഡാറ്റ നഷ്ടപ്പെടില്ല.',
    storageDaysSaved: 'സേവ് ചെയ്ത ദിവസങ്ങൾ',
    storageEntriesSaved: 'ഹാജർ രേഖകൾ',
    storageTeamsGroups: 'ടീമുകളും ഗ്രൂപ്പുകളും',
    storageDiskSize: 'ഡാറ്റാബേസ് വലുപ്പം',
    storageLocationLabel: 'സ്ഥിരമായ ഡാറ്റാബേസ് ഫയൽ',
    storageSaveBackupBtn: 'ഇപ്പോൾ ബാക്കപ്പ് സേവ് ചെയ്യുക',
    storageSavingBackupBtn: 'ബാക്കപ്പ് സേവ് ചെയ്യുന്നു...',
    storageDownloadBackupBtn: 'എക്സൽ ബാക്കപ്പ് ഡൗൺലോഡ് (.xlsx)',
    storageRestoreFileBtn: 'ഫയലിൽ നിന്ന് വീണ്ടെടുക്കുക',
    storageRestoringBtn: 'വീണ്ടെടുക്കുന്നു...',
    storageRecentBackupsTitle: 'ഓട്ടോമാറ്റിക് പ്രതിദിന ബാക്കപ്പുകൾ',
    storageAutoDailyBadge: 'പ്രതിദിന ബാക്കപ്പ്',
    storageManualBadge: 'മാനുവൽ',
    storageSafetyBadge: 'സുരക്ഷാ കോപ്പി',
    storageRestoreBtn: 'വീണ്ടെടുക്കുക',
    storageBackupCreatedMsg: 'സ്ഥിരമായ ബാക്കപ്പ് വിജയകരമായി സേവ് ചെയ്തു!',
    storageBackupDownloadedMsg: 'എക്സൽ ബാക്കപ്പ് ഫയൽ (.xlsx) ഡൗൺലോഡ് ചെയ്തു.',
    storageRestoredMsg: 'ബാക്കപ്പ് വിജയകരമായി വീണ്ടെടുത്തു! എല്ലാ ദിവസത്തെയും രേഖകൾ തിരിച്ചെത്തി.',
    storageRestoreConfirm:
      'ഈ ബാക്കപ്പ് വീണ്ടെടുക്കണോ? നിലവിലുള്ള ഡാറ്റയുടെ ഒരു സുരക്ഷാ കോപ്പി ആദ്യം സ്വയം സേവ് ചെയ്യും.',
    storageNoBackupsYet: 'ആദ്യത്തെ പ്രതിദിന ബാക്കപ്പ് ഇവിടെ കാണാം.',
    storagePermanentPill: 'ഡാറ്റ സ്ഥിരമായി സുരക്ഷിതം',
    storageResetBtn: 'പുതിയ തുടക്കം (എല്ലാ ഡാറ്റയും മായ്ക്കുക)',
    storageResettingBtn: 'മായ്ക്കുന്നു...',
    storageResetConfirm:
      'എല്ലാ ടീമുകളും ഗ്രൂപ്പുകളും ഹാജർ രേഖകളും നീക്കം ചെയ്ത് പുതിയ ഡാഷ്‌ബോർഡ് തുടങ്ങണോ? (ലോഗിൻ വിവരങ്ങൾ സുരക്ഷിതമായിരിക്കും.)',
    storageResetDoneMsg: 'എല്ലാ ടെസ്റ്റ് ഡാറ്റയും നീക്കം ചെയ്തു! ഡാഷ്‌ബോർഡ് ഇപ്പോൾ പൂർണ്ണമായും പുതിയതാണ്.',
    storageResetHeadsBtn: 'ടീം ഹെഡുകൾ മാത്രം മായ്ക്കുക',
    storageResetHeadsConfirm:
      'ടീം ഹെഡുകളെ മാത്രം നീക്കം ചെയ്ത് പുതുതായി ചേർക്കണോ? (ടീമുകളും ഹാജർ ഡാറ്റയും 100% സുരക്ഷിതമായിരിക്കും!)',
    storageResetHeadsDoneMsg: 'ടീം ഹെഡുകൾ നീക്കം ചെയ്തു! ടീമുകളും ഹാജർ ഡാറ്റയും സുരക്ഷിതമാണ്.',
    storageResetKeepBackupBtn: 'ബാക്കപ്പ് സൂക്ഷിച്ച് റീസെറ്റ് ചെയ്യുക',
    storageResetKeepBackupConfirm:
      'ആദ്യം നിലവിലുള്ള ഡാറ്റയുടെ ബാക്കപ്പ് സേവ് ചെയ്ത് ടീമുകളും ഹെഡുകളും പുതുതായി റീസെറ്റ് ചെയ്യണോ?',
    storageResetKeepBackupDoneMsg: 'പഴയ ഡാറ്റ ബാക്കപ്പിൽ സുരക്ഷിതമാണ്! ഇനി പുതിയ ടീമുകൾ ചേർക്കാം.',
    storageResetSectionTitle: 'റീസെറ്റ് & ക്ലീനപ്പ് ഓപ്ഷനുകൾ',

    presentLabel: 'ഹാജരായവർ',
    absentLabel: 'ഹാജരാകാത്തവർ',
    dateTimeCol: 'തീയതി & സമയം',
    usernameLabel: 'യൂസർനെയിം',
    usernamePlaceholder: 'യൂസർനെയിം നൽകുക',
    portalAccessOnly: 'അഡ്മിനും ടീം ഹെഡിനും മാത്രം',
    selectHeadToLogin: 'ടീം ഹെഡ് തിരഞ്ഞെടുക്കുക',
    loginCredentialsTitle: 'പോർട്ടൽ ലോഗിൻ (പൊതു യൂസർനെയിം & പാസ്‌വേഡ്)',
    loginCredentialsDesc:
      'അഡ്മിനും ടീം ഹെഡിനും മാത്രമാണ് ഈ പോർട്ടലിലേക്ക് പ്രവേശനം. യൂസർനെയിമും പാസ്‌വേഡും എപ്പോൾ വേണമെങ്കിലും മാറ്റാം.',
    newPasswordOptionalLabel: 'പുதிய പാസ്‌വേഡ് (മാറ്റേണ്ടെങ്കിൽ ഒഴിച്ചിടുക)',
    saveCredentialsBtn: 'യൂസർനെയിം & പാസ്‌വേഡ് സേവ് ചെയ്യുക',
    credentialsSavedMsg: 'യൂസർനെയിമും പാസ്‌വേഡും സ്ഥിരമായി മാറ്റി!',
    noMarkedTeamsToday: 'ഈ തീയതിയിൽ ഒരു ടീമും ഹാജർ രേഖപ്പെടുത്തിയിട്ടില്ല.',
    enterCountBeforeSave: 'സേവ് ചെയ്യുന്നതിന് മുമ്പ് ഫുൾ ഡേ, ഹാഫ് ഡേ അല്ലെങ്കിൽ ഹാജരാകാത്ത എണ്ണം തിരഞ്ഞെടുക്കുക.',

    loginHeroHeadline: 'ഓരോ ടീം ഹെഡിനും എളുപ്പമുള്ള 1-ടാപ്പ് ഹാജർ.',
    loginHeroDesc:
      'ടീം ഹെഡ് സ്വന്തം സ്ക്രീൻ തുറന്ന് എണ്ണം ടാപ്പ് ചെയ്ത് അപ്ഡേറ്റ് ചെയ്താൽ അഡ്മിൻ പോർട്ടലിലും തൽക്ഷണം അപ്ഡേറ്റ് ആകും.',
    loginFeature1Title: 'എളുപ്പമുള്ള നമ്പർ ടാപ്പ്',
    loginFeature1Desc: 'എല്ലാവർക്കും ഉപയോഗിക്കാവുന്ന വലിയ നമ്പർ ബട്ടണുകൾ.',
    loginFeature2Title: 'ലൈവ് അഡ്മിൻ സിങ്ക്',
    loginFeature2Desc: 'ഓരോ അപ്ഡേറ്റും അഡ്മിൻ പോർട്ടലിൽ ഉടൻ കാണാം.',
    loginBrandFooter: 'വർക്ക്ട്രാക്ക് · അഡ്മിൻ & ടീം ഹെഡ് പോർട്ടൽ',
    noPasswordNeededBadge: 'പാസ്‌വേഡ് ആവശ്യമില്ല',
    choosePortalTitle: 'പോർട്ടൽ തിരഞ്ഞെടുക്കുക',
    choosePortalDesc: 'ഉടൻ തുറക്കാൻ താഴെ ടാപ്പ് ചെയ്യുക.',
    openAdminPortalBtn: 'അഡ്മിൻ പോർട്ടൽ തുറക്കുക',
    teamHeadPortalsHeading: 'ടീം ഹെഡ് പോർട്ടലുകൾ',
    noHeadsPortalHint: 'ടീം ഹെഡുകൾ ഇല്ല. അഡ്മിൻ പോർട്ടൽ → ടീം ഹെഡുകൾ തുറന്ന് ചേർക്കുക.',
    noTeamAssignedLabel: 'ടീം നൽകിയില്ല',
    signInTitle: 'വർക്ക്ട്രാക്ക് ലോഗിൻ',
    signInDesc: 'നിങ്ങളുടെ ലോഗിൻ വിവരങ്ങൾ നൽകുക.',
    loginEmailLabel: 'ഇമെയിൽ, യൂസർനെയിം അല്ലെങ്കിൽ ഫോൺ',
    passwordLabel: 'പാസ്‌വേഡ്',
    passwordPlaceholder: 'പാസ്‌വേഡ് നൽകുക',
    showBtn: 'കാണിക്കുക',
    hideBtn: 'മറയ്ക്കുക',
    signInBtn: 'ലോഗിൻ ചെയ്യുക',
    signingInBtn: 'ലോഗിൻ ചെയ്യുന്നു...',
    securityReadyTitle: 'സുരക്ഷാ ക്രമീകരണം തയ്യാർ',
    securityReadyDesc: 'ലൈവ് ആക്കുമ്പോൾ ക്രമീകരണങ്ങളിൽ നിന്ന് പാസ്‌വേഡ് സുരക്ഷ ഓൺ ചെയ്യാം.',

    teamHeadBadge: 'ടീം ഹെഡ്',
    savedToday: 'ഇന്ന് സേവ് ചെയ്തത്',
    recentDays: 'സമീപ ദിവസങ്ങൾ',
    sentToAdminNote: 'അഡ്മിൻ പോർട്ടലിൽ തൽക്ഷണം അപ്ഡേറ്റ് ആയി.',
    noTeamAssignedTitle: 'ടീം നൽകിയിട്ടില്ല',
    noTeamAssignedDesc: 'ടീം ഹെഡുകൾ പേജിൽ നിങ്ങളുടെ ടീം ചേർക്കാൻ അഡ്മിനോട് ആവശ്യപ്പെടുക.',
    tapAboveToSaveDesc: 'മുകളിൽ ഫുൾ ഡേ & ഹാഫ് ഡേ എണ്ണം ടാപ്പ് ചെയ്ത് അപ്ഡേറ്റ് അമർത്തുക.',
  },

  te: {
    loadingData: 'లోడ్ అవుతోంది...',
    tryAgain: 'మళ్ళీ ప్రయత్నించండి',
    adminRoleLabel: 'అడ్మిన్',
    teamSingular: 'టీమ్',
    teamPlural: 'టీమ్స్',
    fromLabel: 'నుండి',
    toLabel: 'వరకు',
    weekdaysShort: ['సోమ', 'మంగ', 'బుధ', 'గురు', 'శుక్ర', 'శని', 'ఆది'],

    navOverview: 'ముఖ్య పేజీ',
    navMarkAttendance: 'హాజరు నమోదు',
    navDailyHistory: 'రోజువారీ చరిత్ర',
    navTeamsGroups: 'టీమ్స్ & గ్రూప్స్',
    navTeamHeads: 'టీమ్ హెడ్స్',
    navShareReport: 'రిపోర్ట్ షేర్',
    navSettings: 'సెట్టింగ్స్',
    adminAccount: 'అడ్మిన్ ఖాతా',
    administratorFallback: 'అడ్మిన్',
    switchPortal: 'పోర్టల్ మార్చు',
    logout: 'లాగ్ అవుట్',
    menu: 'మెనూ',
    textSize: 'అక్షర పరిమాణం',
    animations: '3D యానిమేషన్',
    language: 'భాష',
    on: 'ఆన్',
    off: 'ఆఫ్',
    normal: 'సాధారణం',
    largeText: 'పెద్దది A+',

    liveSyncReady: 'లైవ్ సింక్ సిద్ధం',
    overviewTitle: 'వర్క్‌ట్రాక్ ముఖ్య పేజీ',
    overviewEmptySubtitle:
      'ముందుగా మీ టీమ్స్ మరియు టీమ్ హెడ్స్‌ని జోడించండి. ప్రతి అప్‌డేట్ ఇక్కడ వెంటనే కనిపిస్తుంది.',
    markedPresentSoFar: 'ఈరోజు ఇప్పటివరకు హాజరు నమోదైంది.',
    addFirstTeam: 'మొదటి టీమ్ జోడించు',
    markAttendanceBtn: 'హాజరు నమోదు',
    teamHeadsBtn: 'టీమ్ హెడ్స్',
    shareReportBtn: 'రిపోర్ట్ షేర్',
    teamsHeading: 'టీమ్స్',
    clickAnyTeamHint: 'ఈరోజు సంఖ్యను నమోదు చేయడానికి ఏదైనా టీమ్‌పై క్లిక్ చేయండి',
    addTeamBtn: 'టీమ్ జోడించు',
    searchTeamPlaceholder: 'టీమ్ పేరు వెతకండి...',
    allGroups: 'అన్ని గ్రూప్స్',
    markedBadge: 'నమోదైంది',
    notMarkedBadge: 'నమోదు కాలేదు',
    updatedBy: 'అప్‌డేట్ చేసినవారు',
    waitingForUpdate: 'అప్‌డేట్ కోసం వేచి ఉంది',
    editBtn: 'మార్చు',
    deleteBtn: 'తొలగించు',
    todayBtn: 'ఈరోజు',
    prevDay: 'గత రోజు',
    nextDay: 'తదుపరి రోజు',
    jumpToDate: 'తేదీ ఎంచుకోండి',
    recentUpdates: 'తాజా అప్‌డేట్స్',
    liveBadge: 'లైవ్',
    noUpdatesYet: 'ఇంకా అప్‌డేట్స్ లేవు',
    noUpdatesDesc: 'హాజరు నమోదు చేయగానే ఇక్కడ వెంటనే కనిపిస్తుంది.',
    noTeamsFound: 'టీమ్స్ లేవు',
    noTeamsDesc: 'పై బటన్‌తో మీ టీమ్‌ని జోడించండి.',

    step1: 'దశ 1',
    step2: 'దశ 2',
    step3: 'దశ 3',
    step1Title: 'టీమ్స్ జోడించండి',
    step1Desc: 'ఎలక్ట్రికల్, పెయింటర్ వంటి మీ టీమ్స్‌ని సృష్టించండి.',
    step1Cta: 'టీమ్స్ పేజీ తెరువు',
    step2Title: 'టీమ్ హెడ్స్ జోడించండి',
    step2Desc: 'ప్రతి టీమ్ హెడ్‌కు వారి టీమ్‌ని కేటాయించండి.',
    step2Cta: 'టీమ్ హెడ్స్ తెరువు',
    step3Title: 'రోజువారీ హాజరు',
    step3Desc: 'పూర్తి రోజు & అర్ధ రోజు సంఖ్యలను ట్యాప్ చేసి సేవ్ చేయండి.',
    step3Cta: 'హాజరు పేజీ తెరువు',

    markPageSubtitle: 'టీమ్ ఎంచుకొని, పూర్తి రోజు & అర్ధ రోజు సంఖ్యలను ట్యాప్ చేసి సేవ్ చేయండి',
    selectTeam: 'టీమ్ ఎంచుకోండి',
    noTeamsInGroup: 'ఈ గ్రూప్‌లో టీమ్స్ లేవు',
    noTeamsInGroupDesc: 'అన్ని టీమ్స్ చూడటానికి పైన "అన్ని గ్రూప్స్" ఎంచుకోండి.',
    selectTeamPromptDesc: 'హాజరు నమోదు చేయడానికి ఎడమ వైపు నుండి ఒక టీమ్ ఎంచుకోండి.',
    fullDayMembers: 'పూర్తి రోజు సభ్యులు',
    fullDayHint: 'పూర్తి రోజు వచ్చిన వారి సంఖ్యను ట్యాప్ చేయండి',
    halfDayMembers: 'అర్ధ రోజు సభ్యులు',
    halfDayHint: 'అర్ధ రోజు వచ్చిన వారి సంఖ్య (లేకపోతే 0)',
    fullDay: 'పూర్తి రోజు',
    halfDay: 'అర్ధ రోజు',
    fullShort: 'పూర్తి',
    halfShort: 'అర్ధ',
    memberSingular: 'సభ్యుడు',
    memberPlural: 'సభ్యులు',
    totalLabel: 'మొత్తం',
    saveBtn: 'సేవ్ చేయి',
    updateBtn: 'అప్‌డేట్ చేయి',
    savingBtn: 'సేవ్ అవుతోంది...',
    updatedExclaim: 'అప్‌డేట్ అయింది!',
    savedExclaim: 'సేవ్ అయింది!',
    deleteEntry: 'ఎంట్రీ తొలగించు',
    deletingBtn: 'తొలగిస్తోంది...',
    undoBtn: 'వెనక్కి తీసుకో',
    undoingBtn: 'మారుతోంది...',
    doneBtn: 'సరే',
    lastChange: 'చివరి మార్పు:',
    undonePrefix: 'వెనక్కి తీసుకోబడింది:',
    backToToday: 'ఈరోజుకు వెళ్ళు',

    historyTitle: 'రోజువారీ చరిత్ర',
    historySubtitle: 'తేదీ వారీగా పూర్తి రోజు & అర్ధ రోజు హాజరు వివరాలు చూడండి',
    allDates: 'అన్ని తేదీలు',
    singleDate: 'ఒక తేదీ',
    dateRange: 'తేదీల పరిధి',
    dateCol: 'తేదీ',
    teamCol: 'టీమ్',
    markedByCol: 'నమోదు చేసినవారు',
    totalCol: 'మొత్తం',
    actionsCol: 'చర్యలు',
    refreshBtn: 'రిఫ్రెష్',
    allTeams: 'అన్ని టీమ్స్',
    groupLabel: 'గ్రూప్',
    noAttendanceSavedYet: 'ఇంకా హాజరు నమోదు కాలేదు',
    noAttendanceSavedDesc: 'హాజరు నమోదు చేసిన వెంటనే ప్రతి టీమ్ వివరాలు ఇక్కడ కనిపిస్తాయి.',

    teamsPageSubtitle: 'మీ పని గ్రూప్స్, టీమ్స్ మరియు సభ్యుల సంఖ్యను జోడించండి',
    addGroupTitle: 'గ్రూప్ జోడించు',
    editGroupTitle: 'గ్రూప్ మార్చు',
    groupPlaceholder: 'ఉదా: ఎలక్ట్రికల్, పెయింటింగ్, సివిల్...',
    createGroupBtn: 'గ్రూప్ సృష్టించు',
    updateGroupBtn: 'గ్రూప్ అప్‌డేట్',
    groupsHeading: 'గ్రూప్స్',
    noGroupsYet: 'ఇంకా గ్రూప్స్ లేవు',
    noGroupsDesc: 'పైన మీ మొదటి గ్రూప్ సృష్టించండి.',
    addTeamTitle: 'టీమ్ జోడించు',
    editTeamTitle: 'టీమ్ మార్చు',
    selectGroupPlaceholder: 'గ్రూప్ ఎంచుకోండి...',
    teamNameLabel: 'టీమ్ పేరు',
    teamNamePlaceholder: 'ఉదా: ఎలక్ట్రికల్ టీమ్',
    teamSizeLabel: 'టీమ్ పరిమాణం',
    teamActiveCheckbox: 'రోజువారీ హాజరు కోసం ఈ టీమ్ యాక్టివ్‌లో ఉంది',
    createTeamBtn: 'టీమ్ సృష్టించు',
    updateTeamBtn: 'టీమ్ అప్‌డేట్',
    sizeCol: 'పరిమాణం',
    headsCol: 'హెడ్స్',
    statusCol: 'స్థితి',
    activeBadge: 'యాక్టివ్',
    inactiveBadge: 'నిలిపివేయబడింది',
    noTeamsConfiguredTitle: 'ఇంకా టీమ్స్ జోడించబడలేదు',
    noTeamsConfiguredDesc: 'ముందుగా గ్రూప్ సృష్టించి, ఆపై మీ టీమ్స్‌ని జోడించండి.',

    headsPageSubtitle: 'టీమ్ హెడ్స్‌ని ఇక్కడ జోడించి, వారి వ్యక్తిగత హాజరు లింక్ షేర్ చేయండి',
    addHeadTitle: 'టీమ్ హెడ్ జోడించు',
    editHeadTitle: 'టీమ్ హెడ్ మార్చు',
    headNameLabel: 'టీమ్ హెడ్ పేరు',
    headNamePlaceholder: 'ఉదా: టీమ్ హెడ్ పేరు',
    phoneOptionalLabel: 'ఫోన్ (ఐచ్ఛికం, 10 అంకెలు)',
    assignTeamsLabel: 'టీమ్ కేటాయించండి',
    createTeamsFirstHint: 'ముందుగా "టీమ్స్ & గ్రూప్స్" పేజీలో టీమ్స్ సృష్టించండి.',
    createHeadBtn: 'టీమ్ హెడ్ సృష్టించు',
    saveChangesBtn: 'మార్పులు సేవ్ చేయి',
    headIsolationNote:
      'ప్రతి టీమ్ హెడ్‌కు వారి టీమ్ మాత్రమే కనిపిస్తుంది. వారు అప్‌డేట్ చేసిన వెంటనే అడ్మిన్ పోర్టల్‌లో ఆటోమేటిక్‌గా మారుతుంది.',
    registeredHeadsTitle: 'నమోదైన టీమ్ హెడ్స్ & వ్యక్తిగత లింకులు',
    registeredHeadsSubtitle: 'కొత్త ట్యాబ్‌లో తెరవండి లేదా వాట్సాప్‌లో లింక్ పంపండి.',
    noHeadsYetTitle: 'ఇంకా టీమ్ హెడ్స్ లేరు',
    noHeadsYetDesc: 'ఎడమ వైపు టీమ్ హెడ్స్‌ని జోడించి వారి లింక్ షేర్ చేయండి.',
    phonePrefix: 'ఫోన్:',
    unassignedBadge: 'కేటాయించబడలేదు',
    openHeadScreenBtn: 'హెడ్ స్క్రీన్ తెరువు',
    copyPersonalLinkBtn: 'లింక్ కాపీ చేయి',
    linkCopiedBtn: 'కాపీ అయింది!',
    sendOnWhatsappBtn: 'వాట్సాప్‌లో పంపు',
    assignOneTeamError: 'కనీసం ఒక టీమ్ అయినా ఎంచుకోండి.',

    reportPageTitle: 'రిపోర్ట్ షేర్',
    reportPageSubtitle: 'రోజువారీ హాజరు కార్డ్ డౌన్‌లోడ్ చేయండి లేదా వాట్సాప్‌లో షేర్ చేయండి',
    reportDateLabel: 'రిపోర్ట్ తేదీ',
    refreshLiveData: 'డేటా రిఫ్రెష్',
    dailySummaryImage: 'రోజువారీ హాజరు కార్డ్',
    totalPresent: 'మొత్తం హాజరు',
    generatePngBtn: 'PNG కార్డ్ సృష్టించు',
    renderingPngBtn: 'PNG సిద్ధమవుతోంది...',
    downloadPngBtn: 'PNG డౌన్‌లోడ్',
    shareWhatsappBtn: 'వాట్సాప్‌లో పంపు',
    shareSheetBtn: 'PNG వాట్సాప్ షేర్',
    presentCol: 'హాజరు',
    attendanceUpdatedSuccess: 'హాజరు విజయవంతంగా అప్‌డేట్ అయింది!',
    noTeamsRecorded: 'ఇంకా టీమ్స్ నమోదు కాలేదు.',
    preview3dLabel: '3D లైవ్ ప్రివ్యూ (అధిక నాణ్యత PNG)',
    pngReadyBadge: 'PNG సిద్ధం',
    reportShareMobileHint: 'చిత్రాన్ని నేరుగా పంపడానికి షేర్ బటన్ నొక్కండి.',
    reportShareDesktopHint: 'ముందుగా PNG డౌన్‌లోడ్ చేసి, ఆపై వాట్సాప్‌లో జత చేయండి.',
    pngGeneratedMsg: 'అధిక నాణ్యత PNG సిద్ధమైంది.',
    pngDownloadedMsg: 'PNG రిపోర్ట్ డౌన్‌లోడ్ అయింది.',

    settingsSubtitle: 'శాశ్వత డేటా నిల్వ, ఎక్సెల్ బ్యాకప్, లాగిన్ మరియు సైట్ సెట్టింగ్స్',
    siteDefaultsTitle: 'ప్రాథమిక సెట్టింగ్స్',
    siteDefaultsDesc: 'టీమ్ హెడ్ నమోదులు, తేదీలు మరియు రిపోర్ట్‌లకు వర్తిస్తుంది.',
    siteNameLabel: 'సైట్ పేరు (రిపోర్ట్‌లో కనిపిస్తుంది)',
    serverTimezoneLabel: 'టైమ్‌జోన్',
    defaultDayTypeLabel: 'డిఫాల్ట్ రోజు రకం',
    fullDayDefaultOption: 'పూర్తి రోజు (డిఫాల్ట్)',
    saveSettingsBtn: 'సెట్టింగ్స్ సేవ్ చేయి',
    savingSettingsBtn: 'సేవ్ అవుతోంది...',
    settingsSavedMsg: 'సెట్టింగ్స్ సేవ్ అయ్యాయి.',
    adminPasswordTitle: 'అడ్మిన్ పాస్‌వర్డ్',
    adminPasswordDesc: 'ప్రస్తుతం పాస్‌వర్డ్ అవసరం లేదు. లైవ్ చేసే ముందు ఎప్పుడైనా మార్చుకోవచ్చు.',
    newPasswordLabel: 'కొత్త పాస్‌వర్డ్ (కనీసం 6 అక్షరాలు)',
    newPasswordPlaceholder: 'కొత్త పాస్‌వర్డ్ నమోదు చేయండి',
    savePasswordBtn: 'పాస్‌వర్డ్ సేవ్ చేయి',
    updatingBtn: 'మారుతోంది...',
    passwordSavedMsg: 'అడ్మిన్ పాస్‌వర్డ్ సేవ్ అయింది!',
    activityHistoryTitle: 'కార్యాచరణ చరిత్ర',
    activityHistoryDesc: 'హాజరు అప్‌డేట్స్, వెనక్కి తీసుకున్నవి మరియు టీమ్ మార్పులు',
    allActivityOption: 'అన్ని కార్యాచరణలు',
    attendanceOption: 'హాజరు',
    undoActionsOption: 'వెనక్కి తీసుకున్నవి',
    clearBtn: 'క్లియర్',
    noActivityTitle: 'ఇంకా కార్యాచరణలు లేవు',
    noActivityDesc: 'అడ్మిన్ మరియు టీమ్ హెడ్ చర్యలు ఇక్కడ ఆటోమేటిక్‌గా నమోదవుతాయి.',
    timestampCol: 'సమయం',
    actorCol: 'చేసినవారు',
    actionCol: 'చర్య',
    entityCol: 'రకం',
    detailsCol: 'వివరాలు',
    historyClearedMsg: 'కార్యాచరణ చరిత్ర తొలగించబడింది.',

    storageTitle: 'శాశ్వత డేటా నిల్వ',
    storageActiveBadge: 'శాశ్వతంగా సేవ్ చేయబడింది',
    storageSubtitle:
      'ప్రతి రోజు హాజరు వివరాలు డిస్క్‌లో శాశ్వతంగా సేవ్ అవుతాయి మరియు ప్రతిరోజూ ఆటో బ్యాకప్ అవుతాయి — బ్రౌజర్ లేదా కంప్యూటర్ ఆఫ్ చేసినా డేటా పోదు.',
    storageDaysSaved: 'సేవ్ చేసిన రోజులు',
    storageEntriesSaved: 'హాజరు నమోదులు',
    storageTeamsGroups: 'టీమ్స్ & గ్రూప్స్',
    storageDiskSize: 'డేటాబేస్ పరిమాణం',
    storageLocationLabel: 'శాశ్వత డేటాబేస్ ఫైల్',
    storageSaveBackupBtn: 'ఇప్పుడు బ్యాకప్ సేవ్ చేయి',
    storageSavingBackupBtn: 'బ్యాకప్ సేవ్ అవుతోంది...',
    storageDownloadBackupBtn: 'ఎక్సెల్ బ్యాకప్ డౌన్‌లోడ్ (.xlsx)',
    storageRestoreFileBtn: 'ఫైల్ నుండి రిస్టోర్ చేయి',
    storageRestoringBtn: 'రిస్టోర్ అవుతోంది...',
    storageRecentBackupsTitle: 'ఆటోమేటిక్ రోజువారీ బ్యాకప్‌లు',
    storageAutoDailyBadge: 'రోజువారీ బ్యాకప్',
    storageManualBadge: 'మాన్యువల్',
    storageSafetyBadge: 'సేఫ్టీ కాపీ',
    storageRestoreBtn: 'రిస్టోర్',
    storageBackupCreatedMsg: 'శాశ్వత బ్యాకప్ విజయవంతంగా సేవ్ అయింది!',
    storageBackupDownloadedMsg: 'ఎక్సెల్ బ్యాకప్ ఫైల్ (.xlsx) మీ పరికరంలో డౌన్‌లోడ్ అయింది.',
    storageRestoredMsg: 'బ్యాకప్ విజయవంతంగా రిస్టోర్ అయింది! అన్ని రోజువారీ రికార్డులు తిరిగి వచ్చాయి.',
    storageRestoreConfirm:
      'ఈ బ్యాకప్‌ను రిస్టోర్ చేయాలా? ముందుగా మీ ప్రస్తుత డేటా యొక్క సేఫ్టీ కాపీ ఆటోమేటిక్‌గా సేవ్ అవుతుంది.',
    storageNoBackupsYet: 'మీ మొదటి రోజువారీ బ్యాకప్ ఇక్కడ కనిపిస్తుంది.',
    storagePermanentPill: 'డేటా శాశ్వతంగా భద్రపరచబడింది',
    storageResetBtn: 'కొత్త ప్రారంభం (అన్ని డేటా తొలగించు)',
    storageResettingBtn: 'తొలగిస్తోంది...',
    storageResetConfirm:
      'అన్ని టీమ్స్, గ్రూప్స్, టీమ్ హెడ్స్ మరియు హాజరు రికార్డులను తొలగించి కొత్త డాష్‌బోర్డ్ ప్రారంభించాలా? (మీ లాగిన్ వివరాలు అలాగే ఉంటాయి.)',
    storageResetDoneMsg: 'అన్ని టెస్ట్ డేటా తొలగించబడ్డాయి! మీ డాష్‌బోర్డ్ ఇప్పుడు పూర్తిగా కొత్తది.',
    storageResetHeadsBtn: 'టీమ్ హెడ్స్ మాత్రమే తొలగించు',
    storageResetHeadsConfirm:
      'టీమ్ హెడ్స్‌ను మాత్రమే తొలగించి కొత్తగా జోడించాలా? (మీ టీమ్స్ మరియు హాజరు డేటా 100% సురక్షితంగా ఉంటుంది!)',
    storageResetHeadsDoneMsg: 'టీమ్ హెడ్స్ తొలగించబడ్డాయి! మీ టీమ్స్ మరియు హాజరు డేటా సురక్షితంగా ఉంది.',
    storageResetKeepBackupBtn: 'బ్యాకప్ ఉంచి రీసెట్ చేయి',
    storageResetKeepBackupConfirm:
      'ముందుగా ప్రస్తుత డేటా బ్యాకప్ సేవ్ చేసి, ఆపై టీమ్స్ & హెడ్స్ కొత్తగా రీసెట్ చేయాలా?',
    storageResetKeepBackupDoneMsg: 'పాత డేటా బ్యాకప్‌లో సురక్షితంగా ఉంది! ఇప్పుడు కొత్త టీమ్స్ జోడించవచ్చు.',
    storageResetSectionTitle: 'రీసెట్ & క్లీనప్ ఆప్షన్లు',

    presentLabel: 'హాజరు',
    absentLabel: 'హాజరు కానివారు',
    dateTimeCol: 'తేదీ & సమయం',
    usernameLabel: 'యూజర్‌నేమ్',
    usernamePlaceholder: 'యూజర్‌నేమ్ నమోదు చేయండి',
    portalAccessOnly: 'అడ్మిన్ & టీమ్ హెడ్ మాత్రమే',
    selectHeadToLogin: 'టీమ్ హెడ్ ఎంచుకోండి',
    loginCredentialsTitle: 'పోర్టల్ లాగిన్ (కామన్ యూజర్‌నేమ్ & పాస్‌వర్డ్)',
    loginCredentialsDesc:
      'అడ్మిన్ మరియు టీమ్ హెడ్ మాత్రమే ఈ సులభమైన యూజర్‌నేమ్ & పాస్‌వర్డ్‌తో లోపలికి రావచ్చు. రెండింటినీ ఎప్పుడైనా మార్చుకోవచ్చు.',
    newPasswordOptionalLabel: 'కొత్త పాస్‌వర్డ్ (మార్చకపోతే ఖాళీగా ఉంచండి)',
    saveCredentialsBtn: 'యూజర్‌నేమ్ & పాస్‌వర్డ్ సేవ్ చేయి',
    credentialsSavedMsg: 'కామన్ యూజర్‌నేమ్ & పాస్‌వర్డ్ శాశ్వతంగా అప్‌డేట్ అయ్యాయి!',
    noMarkedTeamsToday: 'ఈ తేదీన ఏ టీమ్ కూడా హాజరు నమోదు చేయలేదు.',
    enterCountBeforeSave: 'సేవ్ చేసే ముందు దయచేసి పూర్తి రోజు, అర్ధ రోజు లేదా హాజరు కాని సంఖ్యను ఎంచుకోండి.',

    loginHeroHeadline: 'ప్రతి టీమ్ హెడ్‌కు సులభమైన 1-ట్యాప్ హాజరు.',
    loginHeroDesc:
      'టీమ్ హెడ్ తమ స్క్రీన్ తెరిచి సంఖ్యను ట్యాప్ చేసి అప్‌డేట్ నొక్కితే అడ్మిన్ పోర్టల్‌లో వెంటనే మారుతుంది.',
    loginFeature1Title: 'సులభమైన నంబర్ ట్యాప్',
    loginFeature1Desc: 'అందరికీ సులభమైన పెద్ద నంబర్ బటన్లు.',
    loginFeature2Title: 'లైవ్ అడ్మిన్ సింక్',
    loginFeature2Desc: 'ప్రతి అప్‌డేట్ వెంటనే అడ్మిన్ పోర్టల్ & రిపోర్ట్‌లో కనిపిస్తుంది.',
    loginBrandFooter: 'వర్క్‌ట్రాక్ · అడ్మిన్ & టీమ్ హెడ్ పోర్టల్',
    noPasswordNeededBadge: 'పాస్‌వర్డ్ అవసరం లేదు',
    choosePortalTitle: 'పోర్టల్ ఎంచుకోండి',
    choosePortalDesc: 'వెంటనే తెరవడానికి క్రింద ట్యాప్ చేయండి.',
    openAdminPortalBtn: 'అడ్మిన్ పోర్టల్ తెరువు',
    teamHeadPortalsHeading: 'టీమ్ హెడ్ పోర్టల్స్',
    noHeadsPortalHint: 'ఇంకా టీమ్ హెడ్స్ లేరు. అడ్మిన్ పోర్టల్ → టీమ్ హెడ్స్‌లో జోడించండి.',
    noTeamAssignedLabel: 'టీమ్ కేటాయించబడలేదు',
    signInTitle: 'వర్క్‌ట్రాక్ లాగిన్',
    signInDesc: 'మీ లాగిన్ వివరాలను నమోదు చేయండి.',
    loginEmailLabel: 'ఇమెయిల్, యూజర్‌నేమ్ లేదా ఫోన్',
    passwordLabel: 'పాస్‌వర్డ్',
    passwordPlaceholder: 'పాస్‌వర్డ్ నమోదు చేయండి',
    showBtn: 'చూపించు',
    hideBtn: 'దాచు',
    signInBtn: 'లాగిన్ చేయి',
    signingInBtn: 'లాగిన్ అవుతోంది...',
    securityReadyTitle: 'భద్రతా సెటప్ సిద్ధం',
    securityReadyDesc: 'డిప్లాయ్ చేసేటప్పుడు సెట్టింగ్స్ నుండి పాస్‌వర్డ్ భద్రతను ఆన్ చేయవచ్చు.',

    teamHeadBadge: 'టీమ్ హెడ్',
    savedToday: 'ఈరోజు సేవ్ అయింది',
    recentDays: 'ఇటీవలి రోజులు',
    sentToAdminNote: 'అడ్మిన్ పోర్టల్‌లో ఆటోమేటిక్‌గా అప్‌డేట్ అయింది.',
    noTeamAssignedTitle: 'టీమ్ కేటాయించబడలేదు',
    noTeamAssignedDesc: 'టీమ్ హెడ్స్ పేజీలో మీకు టీమ్ కేటాయించమని అడ్మిన్‌ను అడగండి.',
    tapAboveToSaveDesc: 'పైన పూర్తి రోజు & అర్ధ రోజు సంఖ్యలను ట్యాప్ చేసి అప్‌డేట్ నొక్కండి.',
  },
};

export function formatLocalizedMemberCount(count: number, t: TranslationStrings): string {
  return `${count} ${count === 1 ? t.memberSingular : t.memberPlural}`;
}

export function formatLocalizedSplit(
  fullDayCount: number,
  halfDayCount: number,
  t: TranslationStrings
): string {
  const parts: string[] = [];
  if (fullDayCount > 0) parts.push(`${fullDayCount} ${t.fullDay}`);
  if (halfDayCount > 0) parts.push(`${halfDayCount} ${t.halfDay}`);
  return parts.length > 0 ? parts.join(' + ') : `0 ${t.memberPlural}`;
}

const AUDIT_ACTION_LABELS: Record<AppLanguage, Record<string, string>> = {
  en: {
    ADMIN_MARK_ATTENDANCE: 'Marked Attendance',
    ADMIN_UPDATE_ATTENDANCE: 'Updated Attendance',
    HEAD_MARK_ATTENDANCE: 'Head Marked Attendance',
    HEAD_UPDATE_ATTENDANCE: 'Head Updated Attendance',
    DELETE_ATTENDANCE: 'Deleted Attendance',
    ADMIN_UNDO: 'Undid Change',
    UPDATE_SESSION_DURATION: 'Updated Day Type',
    CREATE_DEPARTMENT: 'Added Group',
    UPDATE_DEPARTMENT: 'Updated Group',
    DELETE_DEPARTMENT: 'Deleted Group',
    CREATE_TEAM: 'Added Team',
    UPDATE_TEAM: 'Updated Team',
    DELETE_TEAM: 'Deleted Team',
    CREATE_TEAM_HEAD: 'Added Team Head',
    UPDATE_TEAM_HEAD: 'Updated Team Head',
    UNASSIGN_TEAM_HEAD: 'Unassigned Team Head',
    DELETE_TEAM_HEAD: 'Deleted Team Head',
    UPDATE_SETTINGS: 'Updated Settings',
    CHANGE_PASSWORD: 'Changed Password',
    CREATE_BACKUP: 'Saved Backup',
    RESTORE_BACKUP: 'Restored Backup',
    UPDATE_CREDENTIALS: 'Updated Login',
  },
  ta: {
    ADMIN_MARK_ATTENDANCE: 'வருகை பதிவு',
    ADMIN_UPDATE_ATTENDANCE: 'வருகை அப்டேட்',
    HEAD_MARK_ATTENDANCE: 'டீம் ஹெட் வருகை பதிவு',
    HEAD_UPDATE_ATTENDANCE: 'டீம் ஹெட் வருகை அப்டேட்',
    DELETE_ATTENDANCE: 'வருகை நீக்கம்',
    ADMIN_UNDO: 'திரும்பப் பெற்றது',
    UPDATE_SESSION_DURATION: 'நாள் வகை மாற்றம்',
    CREATE_DEPARTMENT: 'குழு சேர்க்கப்பட்டது',
    UPDATE_DEPARTMENT: 'குழு மாற்றப்பட்டது',
    DELETE_DEPARTMENT: 'குழு நீக்கப்பட்டது',
    CREATE_TEAM: 'டீம் சேர்க்கப்பட்டது',
    UPDATE_TEAM: 'டீம் மாற்றப்பட்டது',
    DELETE_TEAM: 'டீம் நீக்கப்பட்டது',
    CREATE_TEAM_HEAD: 'டீம் ஹெட் சேர்க்கப்பட்டது',
    UPDATE_TEAM_HEAD: 'டீம் ஹெட் மாற்றப்பட்டது',
    UNASSIGN_TEAM_HEAD: 'டீம் ஹெட் நீக்கம்',
    DELETE_TEAM_HEAD: 'டீம் ஹெட் நீக்கப்பட்டது',
    UPDATE_SETTINGS: 'அமைப்புகள் மாற்றம்',
    CHANGE_PASSWORD: 'கடவுச்சொல் மாற்றம்',
    CREATE_BACKUP: 'பேக்கப் சேமிப்பு',
    RESTORE_BACKUP: 'பேக்கப் மீட்டெடுப்பு',
    UPDATE_CREDENTIALS: 'உள்நுழைவு மாற்றம்',
  },
  hi: {
    ADMIN_MARK_ATTENDANCE: 'हाज़िरी दर्ज की',
    ADMIN_UPDATE_ATTENDANCE: 'हाज़िरी अपडेट की',
    HEAD_MARK_ATTENDANCE: 'टीम हेड ने हाज़िरी दर्ज की',
    HEAD_UPDATE_ATTENDANCE: 'टीम हेड ने हाज़िरी अपडेट की',
    DELETE_ATTENDANCE: 'हाज़िरी हटाई',
    ADMIN_UNDO: 'बदलाव वापस लिया',
    UPDATE_SESSION_DURATION: 'दिन का प्रकार बदला',
    CREATE_DEPARTMENT: 'ग्रुप जोड़ा',
    UPDATE_DEPARTMENT: 'ग्रुप बदला',
    DELETE_DEPARTMENT: 'ग्रुप हटाया',
    CREATE_TEAM: 'टीम जोड़ी',
    UPDATE_TEAM: 'टीम बदली',
    DELETE_TEAM: 'टीम हटाई',
    CREATE_TEAM_HEAD: 'टीम हेड जोड़ा',
    UPDATE_TEAM_HEAD: 'टीम हेड बदला',
    UNASSIGN_TEAM_HEAD: 'टीम हेड हटाया',
    DELETE_TEAM_HEAD: 'टीम हेड डिलीट किया',
    UPDATE_SETTINGS: 'सेटिंग्स अपडेट',
    CHANGE_PASSWORD: 'पासवर्ड बदला',
    CREATE_BACKUP: 'बैकअप सेव किया',
    RESTORE_BACKUP: 'बैकअप रिस्टोर किया',
    UPDATE_CREDENTIALS: 'लॉगिन अपडेट',
  },
  ml: {
    ADMIN_MARK_ATTENDANCE: 'ഹാജർ രേഖപ്പെടുത്തി',
    ADMIN_UPDATE_ATTENDANCE: 'ഹാജർ അപ്ഡേറ്റ് ചെയ്തു',
    HEAD_MARK_ATTENDANCE: 'ടീം ഹെഡ് ഹാജർ രേഖപ്പെടുത്തി',
    HEAD_UPDATE_ATTENDANCE: 'ടീം ഹെഡ് ഹാജർ അപ്ഡേറ്റ് ചെയ്തു',
    DELETE_ATTENDANCE: 'ഹാജർ നീക്കം ചെയ്തു',
    ADMIN_UNDO: 'തിരിച്ചെടുത്തു',
    UPDATE_SESSION_DURATION: 'ദിവസ തരം മാറ്റി',
    CREATE_DEPARTMENT: 'ഗ്രൂപ്പ് ചേർത്തു',
    UPDATE_DEPARTMENT: 'ഗ്രൂപ്പ് മാറ്റി',
    DELETE_DEPARTMENT: 'ഗ്രൂപ്പ് നീക്കം ചെയ്തു',
    CREATE_TEAM: 'ടീം ചേർത്തു',
    UPDATE_TEAM: 'ടീം മാറ്റി',
    DELETE_TEAM: 'ടീം നീക്കം ചെയ്തു',
    CREATE_TEAM_HEAD: 'ടീം ഹെഡ് ചേർത്തു',
    UPDATE_TEAM_HEAD: 'ടീം ഹെഡ് മാറ്റി',
    UNASSIGN_TEAM_HEAD: 'ടീം ഹെഡ് ഒഴിവാക്കി',
    DELETE_TEAM_HEAD: 'ടീം ഹെഡ് നീക്കം ചെയ്തു',
    UPDATE_SETTINGS: 'ക്രമീകരണങ്ങൾ മാറ്റി',
    CHANGE_PASSWORD: 'പാസ്‌വേഡ് മാറ്റി',
    CREATE_BACKUP: 'ബാക്കപ്പ് സേവ് ചെയ്തു',
    RESTORE_BACKUP: 'ബാക്കപ്പ് വീണ്ടെടുത്തു',
    UPDATE_CREDENTIALS: 'ലോഗിൻ മാറ്റി',
  },
  te: {
    ADMIN_MARK_ATTENDANCE: 'హాజరు నమోదు',
    ADMIN_UPDATE_ATTENDANCE: 'హాజరు అప్‌డేట్',
    HEAD_MARK_ATTENDANCE: 'టీమ్ హెడ్ హాజరు నమోదు',
    HEAD_UPDATE_ATTENDANCE: 'టీమ్ హెడ్ హాజరు అప్‌డేట్',
    DELETE_ATTENDANCE: 'హాజరు తొలగింపు',
    ADMIN_UNDO: 'వెనక్కి తీసుకున్నారు',
    UPDATE_SESSION_DURATION: 'రోజు రకం మార్పు',
    CREATE_DEPARTMENT: 'గ్రూప్ జోడించారు',
    UPDATE_DEPARTMENT: 'గ్రూప్ మార్చారు',
    DELETE_DEPARTMENT: 'గ్రూప్ తొలగించారు',
    CREATE_TEAM: 'టీమ్ జోడించారు',
    UPDATE_TEAM: 'టీమ్ మార్చారు',
    DELETE_TEAM: 'టీమ్ తొలగించారు',
    CREATE_TEAM_HEAD: 'టీమ్ హెడ్ జోడించారు',
    UPDATE_TEAM_HEAD: 'టీమ్ హెడ్ మార్చారు',
    UNASSIGN_TEAM_HEAD: 'టీమ్ హెడ్ తొలగింపు',
    DELETE_TEAM_HEAD: 'టీమ్ హెడ్ తొలగించారు',
    UPDATE_SETTINGS: 'సెట్టింగ్స్ మార్పు',
    CHANGE_PASSWORD: 'పాస్‌వర్డ్ మార్పు',
    CREATE_BACKUP: 'బ్యాకప్ సేవ్ చేశారు',
    RESTORE_BACKUP: 'బ్యాకప్ రిస్టోర్ చేశారు',
    UPDATE_CREDENTIALS: 'లాగిన్ మార్పు',
  },
};

export function localizeBuiltInName(
  name: string | null | undefined,
  t: TranslationStrings
): string {
  if (!name) return t.administratorFallback;
  const normalized = name.trim().toLowerCase();
  if (
    normalized === 'worktrack admin' ||
    normalized === 'site administrator' ||
    normalized === 'administrator' ||
    normalized === 'admin'
  ) {
    return t.administratorFallback;
  }
  return name;
}

export function localizeAuditAction(action: string, lang: AppLanguage): string {
  return AUDIT_ACTION_LABELS[lang][action] ?? action;
}

export function localizeAuditEntity(entityType: string, lang: AppLanguage): string {
  const t = TRANSLATIONS[lang];
  switch (entityType) {
    case 'team_attendance':
      return t.attendanceOption;
    case 'admin_undo':
      return t.undoActionsOption;
    case 'team':
      return t.teamSingular;
    case 'department':
      return t.groupLabel;
    case 'team_head':
      return t.teamHeadBadge;
    case 'app_settings':
      return t.navSettings;
    case 'storage':
      return t.storageTitle;
    default:
      return entityType;
  }
}

/**
 * Translates backend-generated Undo summaries (e.g. 'Updated mani (8 Full + 2 Half)',
 * 'Added team "suresh"', 'Deleted group "paint"') into the active UI language while
 * keeping user-entered names untouched.
 */
export function localizeUndoSummary(summary: string, lang: AppLanguage): string {
  if (lang === 'en') return summary;
  const t = TRANSLATIONS[lang];

  const localizeSplitSnippet = (raw: string): string => {
    return raw
      .replace(/(\d+)\s+Full/g, `$1 ${t.fullShort}`)
      .replace(/(\d+)\s+Half/g, `$1 ${t.halfShort}`)
      .replace(/(\d+)\s+members?/g, (_, n: string) =>
        formatLocalizedMemberCount(Number(n), t)
      );
  };

  let m: RegExpMatchArray | null;

  if ((m = summary.match(/^(Updated|Marked)\s+(.+?)\s+\((.+)\)$/))) {
    const verb = m[1] === 'Updated' ? t.updateBtn : t.markedBadge;
    return `${verb}: ${m[2]} (${localizeSplitSnippet(m[3])})`;
  }
  if ((m = summary.match(/^Removed\s+(.+?)\s+\((\d+)\s+members?\s+on\s+(\d{4}-\d{2}-\d{2})\)$/))) {
    return `${t.deleteBtn}: ${m[1]} (${formatLocalizedMemberCount(Number(m[2]), t)} · ${m[3]})`;
  }
  if ((m = summary.match(/^Changed\s+(.+?)\s+to\s+(Full Day|Half Day)$/))) {
    const dt = m[2] === 'Half Day' ? t.halfDay : t.fullDay;
    return `${m[1]} → ${dt}`;
  }
  if ((m = summary.match(/^Added\s+department\s+"(.+)"$/))) {
    return `${t.addGroupTitle}: "${m[1]}"`;
  }
  if ((m = summary.match(/^Renamed\s+department\s+"(.+)"\s+to\s+"(.+)"$/))) {
    return `${t.editGroupTitle}: "${m[1]}" → "${m[2]}"`;
  }
  if ((m = summary.match(/^Deleted\s+group\s+"(.+?)"(?:\s+\((\d+)\s+teams?\))?$/))) {
    return m[2]
      ? `${t.deleteBtn} ${t.groupLabel}: "${m[1]}" (${m[2]} ${t.teamPlural})`
      : `${t.deleteBtn} ${t.groupLabel}: "${m[1]}"`;
  }
  if ((m = summary.match(/^Added\s+team\s+"(.+)"$/))) {
    return `${t.addTeamTitle}: "${m[1]}"`;
  }
  if ((m = summary.match(/^Updated\s+team\s+"(.+)"$/))) {
    return `${t.editTeamTitle}: "${m[1]}"`;
  }
  if ((m = summary.match(/^Deleted\s+team\s+"(.+)"$/))) {
    return `${t.deleteBtn} ${t.teamSingular}: "${m[1]}"`;
  }
  if ((m = summary.match(/^Updated\s+Team\s+Head\s+"(.+)"$/))) {
    return `${t.editHeadTitle}: "${m[1]}"`;
  }
  if ((m = summary.match(/^(Deleted|Unassigned)\s+Team\s+Head\s+"(.+)"$/))) {
    return `${t.deleteBtn} ${t.teamHeadBadge}: "${m[2]}"`;
  }

  return summary;
}
