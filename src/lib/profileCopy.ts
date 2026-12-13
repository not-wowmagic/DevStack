// PR12/T128/T129/T130: profile, transfer and reset copy. Warm and neutral:
// no streak shaming, no social pressure, no punishment messaging.

export const PROFILE_COPY = {
    title: 'Your progress',
    levelLabel: (level: number, name: string) => `Level ${level} · ${name}`,
    xpLabel: (xp: number) => `${xp} XP`,
    xpToNext: (remaining: number, next: string) => `${remaining} XP to ${next}`,
    maxLevel: 'Top level reached',
    streakNone: 'Visit on another day to start a streak.',
    streakOne: '1-day streak',
    streakMany: (days: number) => `${days}-day streak`,
    streakHint:
        'Opening DevStack once a day keeps it going. Missing a day just starts a new count.',
    badgesTitle: 'Badges',
    badgesSummary: (earned: number, total: number) => `${earned} of ${total} earned`,
    badgeLocked: 'Locked',
    badgeEarned: 'Earned',
    exportButton: 'Export progress',
    importButton: 'Import progress',
    importHint: 'Choose a DevStack JSON export. Import replaces this browser’s saved progress.',
    importSuccess: 'Progress imported.',
    importInvalid: 'That file is not a valid DevStack progress export. Nothing was changed.',
    importVersion: 'This export uses an unsupported version. Nothing was changed.',
    importSize: 'That file is too large to be a progress export. Nothing was changed.',
    importShape: 'The file is missing or has the wrong kind of progress data. Nothing was changed.',
    importReadFailed: 'The file could not be read. Nothing was changed.',
    resetButton: 'Reset all progress',
    resetConfirmTitle: 'Reset everything?',
    resetConfirmBody:
        'This clears XP, streaks, badges, lesson completion and saved code drafts in this browser. Your theme and console preferences stay. This cannot be undone.',
    resetConfirm: 'Yes, reset my progress',
    resetCancel: 'Keep my progress',
    resetDone: 'Progress reset.',
    exportFilename: (dateKey: string) => `devstack-progress-${dateKey}.json`,
    noBadges: 'No badges yet — they appear as you pass checks and complete tracks.',
} as const;
