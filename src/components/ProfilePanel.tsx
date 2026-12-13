import { useEffect, useRef, useState } from 'react';
import { BADGES, LEVELS } from '@/data/badges';
import type { PersistedState } from '@/lib/persistence';
import { levelForXp, levelSpan, xpIntoLevel, xpToNext } from '@/lib/store';
import { PROFILE_COPY } from '@/lib/profileCopy';
import type { ImportResult } from '@/lib/transfer';

export interface ProfilePanelProps {
    state: PersistedState;
    onExport: () => void;
    onImport: (file: File) => Promise<ImportResult>;
    onReset: () => void;
}

/**
 * PR12/T128: local profile card in the sidebar slot. Level, XP, neutral
 * streak copy, badge shelf (locked requirements included), export/import and
 * a two-step reset. No social graph, no punishment copy, theme tokens only.
 */
function ProfilePanel({ state, onExport, onImport, onReset }: ProfilePanelProps) {
    const [confirmReset, setConfirmReset] = useState(false);
    const [status, setStatus] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);
    const fileRef = useRef<HTMLInputElement>(null);
    const confirmRef = useRef<HTMLDivElement>(null);
    const resetRef = useRef<HTMLButtonElement>(null);
    const firstRender = useRef(true);
    // Opening the confirm focuses the group so its label and consequence text
    // are announced before the buttons; cancelling returns to the trigger.
    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false;
            return;
        }
        if (confirmReset) confirmRef.current?.focus();
        else resetRef.current?.focus();
    }, [confirmReset]);
    const level = levelForXp(state.xp);
    const remaining = xpToNext(state.xp);
    const atMax = remaining === 0;
    const span = levelSpan(state.xp);
    const value = atMax ? span : xpIntoLevel(state.xp);
    const earned = new Set(state.badges);
    const earnedCount = BADGES.filter(badge => earned.has(badge.id)).length;
    const streakText =
        state.streak.current === 0
            ? PROFILE_COPY.streakNone
            : state.streak.current === 1
              ? PROFILE_COPY.streakOne
              : PROFILE_COPY.streakMany(state.streak.current);

    const importFile = async (file: File | undefined) => {
        if (!file) return;
        const result = await onImport(file);
        setStatus(
            result.ok
                ? { tone: 'ok', text: PROFILE_COPY.importSuccess }
                : { tone: 'error', text: result.error },
        );
        if (fileRef.current) fileRef.current.value = '';
    };

    return (
        <section className="profile-panel" id="profile-panel" aria-labelledby="profile-title">
            <h2 className="profile-title" id="profile-title">
                {PROFILE_COPY.title}
            </h2>

            <p className="profile-level" id="profile-level">
                {PROFILE_COPY.levelLabel(level.level, level.name)}
            </p>
            <div
                className="profile-xp"
                id="profile-xp"
                role="progressbar"
                aria-label={`${PROFILE_COPY.levelLabel(level.level, level.name)} XP`}
                aria-valuemin={0}
                aria-valuemax={span}
                aria-valuenow={value}
                aria-valuetext={atMax ? PROFILE_COPY.maxLevel : `${value} of ${span} XP`}
            >
                <div
                    className="profile-xp-fill"
                    style={{ width: `${Math.round((value / span) * 100)}%` }}
                />
            </div>
            <p className="profile-meta">
                {PROFILE_COPY.xpLabel(state.xp)} ·{' '}
                {atMax
                    ? PROFILE_COPY.maxLevel
                    : PROFILE_COPY.xpToNext(
                          remaining,
                          LEVELS.find(item => item.level === level.level + 1)?.name ??
                              'the next level',
                      )}
            </p>

            <div className="profile-streak" id="profile-streak">
                <svg
                    className="profile-flame"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <path d="M12 3c2 3.5 5 5.5 5 9a5 5 0 0 1-10 0c0-2 1-3.5 2.5-5C10 8.5 11 6 12 3z" />
                </svg>
                <span>{streakText}</span>
            </div>
            {state.streak.current > 0 && (
                <p className="profile-streak-hint">{PROFILE_COPY.streakHint}</p>
            )}

            <details className="profile-badges">
                <summary id="profile-badges-summary">
                    {PROFILE_COPY.badgesTitle} ·{' '}
                    {PROFILE_COPY.badgesSummary(earnedCount, BADGES.length)}
                </summary>
                {earnedCount === 0 && <p className="profile-empty">{PROFILE_COPY.noBadges}</p>}
                <ul className="profile-badge-list">
                    {BADGES.map(badge => {
                        const has = earned.has(badge.id);
                        return (
                            <li
                                key={badge.id}
                                className={`profile-badge ${has ? 'earned' : 'locked'}`}
                            >
                                <span className="profile-badge-state">
                                    {has ? PROFILE_COPY.badgeEarned : PROFILE_COPY.badgeLocked}
                                </span>
                                <span className="profile-badge-name">{badge.name}</span>
                                <span className="profile-badge-req">{badge.requirement}</span>
                            </li>
                        );
                    })}
                </ul>
            </details>

            <div className="profile-actions">
                <button
                    type="button"
                    className="btn btn-ghost"
                    id="profile-export"
                    onClick={onExport}
                >
                    {PROFILE_COPY.exportButton}
                </button>
                <button
                    type="button"
                    className="btn btn-ghost"
                    id="profile-import"
                    onClick={() => fileRef.current?.click()}
                >
                    {PROFILE_COPY.importButton}
                </button>
                <input
                    ref={fileRef}
                    type="file"
                    accept="application/json,.json"
                    className="sr-only"
                    tabIndex={-1}
                    aria-hidden="true"
                    onChange={event => void importFile(event.target.files?.[0])}
                />
            </div>
            <p className="profile-hint">{PROFILE_COPY.importHint}</p>

            {status && (
                <p
                    className={`profile-status ${status.tone === 'error' ? 'error' : 'ok'}`}
                    id="profile-import-status"
                    role={status.tone === 'error' ? 'alert' : 'status'}
                >
                    {status.text}
                </p>
            )}

            {!confirmReset ? (
                <button
                    type="button"
                    className="profile-reset-link"
                    id="profile-reset"
                    ref={resetRef}
                    onClick={() => setConfirmReset(true)}
                >
                    {PROFILE_COPY.resetButton}
                </button>
            ) : (
                <div
                    className="profile-reset-confirm"
                    role="group"
                    aria-labelledby="reset-title"
                    aria-describedby="reset-body"
                    tabIndex={-1}
                    ref={confirmRef}
                >
                    <p className="profile-reset-title" id="reset-title">
                        {PROFILE_COPY.resetConfirmTitle}
                    </p>
                    <p id="reset-body">{PROFILE_COPY.resetConfirmBody}</p>
                    <div className="profile-actions">
                        <button
                            type="button"
                            className="btn btn-primary"
                            id="profile-reset-cancel"
                            onClick={() => setConfirmReset(false)}
                        >
                            {PROFILE_COPY.resetCancel}
                        </button>
                        <button
                            type="button"
                            className="btn btn-ghost profile-reset-danger"
                            id="profile-reset-confirm"
                            onClick={() => {
                                setConfirmReset(false);
                                onReset();
                            }}
                        >
                            {PROFILE_COPY.resetConfirm}
                        </button>
                    </div>
                </div>
            )}
        </section>
    );
}

export default ProfilePanel;
