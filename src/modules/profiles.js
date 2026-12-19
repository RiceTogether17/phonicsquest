// @ts-check
/**
 * PhonicsQuest – Multi-Profile Manager
 *
 * Profiles allow multiple children to have separate progress.
 * Each profile's game data is stored under its own localStorage key.
 * App settings (theme, audio, parentPin) remain global.
 */

import { store, pickExportableState } from './store.js';

/**
 * A learner profile as persisted under `phonicsquest_profiles`.
 * @typedef {object} Profile
 * @property {string} id
 * @property {string} name
 * @property {string} avatar
 * @property {string} color
 * @property {'preschool'|'primary'} schoolLevel
 * @property {string|null} primaryGrade  'P1'-'P6', or null
 * @property {string|null} readingBand
 * @property {string} [createdAt] ISO timestamp
 */

/** Optional extras accepted when creating a profile. @typedef {{ primaryGrade?: unknown, readingBand?: unknown }} ProfileOpts */

const PROFILES_META_KEY = 'phonicsquest_profiles';
const ACTIVE_PROFILE_KEY = 'phonicsquest_active_profile';
/** @param {string} id */
const PROFILE_STORAGE_KEY = (id) => `phonicsquest_profile_${id}`;
const LEGACY_STORAGE_KEY = 'phonicsquest_v2';
const LEGACY_MIGRATION_FLAG = 'phonicsquest_legacy_migrated_to_profiles';

/** Default avatars for new profiles */
const AVATAR_OPTIONS = ['🦁', '🐯', '🐻', '🦊', '🐼', '🐨', '🦋', '🐸', '🐬', '🦄', '🐧', '🐙'];
const COLOR_OPTIONS = [
  '#6c63ff',
  '#22c55e',
  '#f59e0b',
  '#ef4444',
  '#0ea5e9',
  '#ec4899',
  '#8b5cf6',
  '#14b8a6',
];

// ── Public API ─────────────────────────────────────────────────────────────

/** @param {any} state */
function _hasProgressData(state) {
  if (!state || typeof state !== 'object') return false;
  if ((state.xp || 0) > 0) return true;
  if ((state.level || 1) > 1) return true;
  if ((state.dailyDone || 0) > 0) return true;
  if (Object.keys(state.wordStats || {}).length > 0) return true;
  if ((state.wordHistory || []).length > 0) return true;
  return false;
}

/** @param {string} id */
function _maybeMigrateLegacyProgressToProfile(id) {
  try {
    const profiles = getProfiles();
    const isOnlyProfile = profiles.length === 1 && profiles[0]?.id === id;
    if (!isOnlyProfile) return;

    if (localStorage.getItem(LEGACY_MIGRATION_FLAG) === '1') return;

    const profileKey = PROFILE_STORAGE_KEY(id);
    if (localStorage.getItem(profileKey)) return;

    const rawLegacy = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!rawLegacy) {
      localStorage.setItem(LEGACY_MIGRATION_FLAG, '1');
      return;
    }

    const legacyState = JSON.parse(rawLegacy);
    if (!_hasProgressData(legacyState)) {
      localStorage.setItem(LEGACY_MIGRATION_FLAG, '1');
      return;
    }

    localStorage.setItem(profileKey, JSON.stringify(legacyState));
    localStorage.setItem(LEGACY_MIGRATION_FLAG, '1');
  } catch (_) {}
}

/**
 * Return all profiles, or [] if none.
 * @returns {Profile[]}
 */
export function getProfiles() {
  try {
    const raw = localStorage.getItem(PROFILES_META_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (_) {
    return [];
  }
}

/**
 * Save (overwrite) the profiles list.
 * @param {Profile[]} profiles
 */
function _saveProfiles(profiles) {
  try {
    localStorage.setItem(PROFILES_META_KEY, JSON.stringify(profiles));
  } catch (_) {}
}

const VALID_PRIMARY_GRADES = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6'];
const VALID_READING_BANDS = ['pre-reader', 'emerging-decoder', 'developing-reader', 'reader'];

/**
 * Storage bound for a profile name.
 *
 * Typed input is already capped at 20 by `maxlength` on `#cp-name-input`
 * (index.html), but that only guards the form — `importProfile()` reads
 * names straight out of a user-supplied JSON file and needs its own limit.
 * Set above 20 so an imported name still fits with its ' (imported)' suffix.
 *
 * Note the length cap is hygiene, not the security control: escaping at the
 * render sites is what makes markup inert.
 */
export const MAX_PROFILE_NAME_LENGTH = 32;

/** Appended to imported profile names so they're distinguishable. */
const IMPORT_SUFFIX = ' (imported)';

/**
 * Normalise a profile name from any source (typed or imported).
 *
 * Profile names are rendered in the weekly recap, the home pathway badge
 * and the parent report card, so a name carrying markup is an XSS vector.
 * Render sites escape as well (defence in depth) — this keeps the stored
 * value itself clean and bounded.
 *
 * Strips control characters and angle brackets, collapses whitespace, and
 * clamps length. Angle brackets go because a child's name has no legitimate
 * use for them — dropping them means even a future render site that forgets
 * to escape cannot be turned into a tag.
 *
 * @param {unknown} raw
 * @param {number} [maxLength]  defaults to MAX_PROFILE_NAME_LENGTH
 * @returns {string} cleaned name, or '' when nothing usable remains
 */
function _sanitiseName(raw, maxLength = MAX_PROFILE_NAME_LENGTH) {
  if (typeof raw !== 'string' && typeof raw !== 'number') return '';
  return (
    String(raw)
      // eslint-disable-next-line no-control-regex
      .replace(/[\x00-\x1F\x7F]/g, '') // control chars
      .replace(/[<>]/g, '') // never valid in a name; kills tags
      .replace(/\s+/g, ' ') // collapse whitespace/newlines
      .trim()
      .slice(0, maxLength)
  );
}

/**
 * Constrain an avatar to the known emoji set. Imported profiles would
 * otherwise inject arbitrary text into the markup that renders it.
 * @param {unknown} avatar
 */
function _normaliseAvatar(avatar) {
  return AVATAR_OPTIONS.includes(/** @type {string} */ (avatar))
    ? String(avatar)
    : AVATAR_OPTIONS[0];
}

/**
 * Constrain a colour to the known palette. This value reaches inline
 * `style` attributes, so an unvalidated string is a CSS-injection vector.
 * @param {unknown} color
 */
function _normaliseColor(color) {
  return COLOR_OPTIONS.includes(/** @type {string} */ (color)) ? String(color) : COLOR_OPTIONS[0];
}

/** @param {unknown} grade @returns {string|null} */
function _normalisePrimaryGrade(grade) {
  if (!grade) return null;
  const upper = String(grade).toUpperCase().trim();
  return VALID_PRIMARY_GRADES.includes(upper) ? upper : null;
}

/** @param {unknown} band @returns {string|null} */
function _normaliseReadingBand(band) {
  if (typeof band !== 'string' || !band) return null;
  return VALID_READING_BANDS.includes(band) ? band : null;
}

/**
 * Create a new profile and return it.
 * @param {unknown} name
 * @param {unknown} [avatar]
 * @param {unknown} [color]
 * @param {string} [schoolLevel]
 * @param {ProfileOpts} [opts]
 * @returns {Profile}
 */
export function createProfile(name, avatar, color, schoolLevel = 'preschool', opts = {}) {
  const id = 'p_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
  const normalisedGrade = _normalisePrimaryGrade(opts.primaryGrade);
  const normalisedBand = _normaliseReadingBand(opts.readingBand);
  // If a primaryGrade is provided we treat the profile as primary, even when
  // the caller forgot to pass schoolLevel='primary'.
  const resolvedSchoolLevel = /** @type {'preschool'|'primary'} */ (
    schoolLevel === 'primary' || normalisedGrade ? 'primary' : 'preschool'
  );
  const profile = {
    id,
    // Sanitised here rather than at the call site: createProfile is reached
    // both from the typed form and from importProfile (arbitrary JSON).
    name: _sanitiseName(name) || 'Player',
    avatar: _normaliseAvatar(avatar),
    color: _normaliseColor(color),
    // 'primary' bypasses phonics-mastery unlock gates for Sentence Forge,
    // Cloze Castle and Word Vault for legacy profiles. New placement now
    // routes by reading band, but schoolLevel is still kept as metadata.
    schoolLevel: resolvedSchoolLevel,
    // For primary profiles: 'P1'–'P6'. Null means not yet set.
    primaryGrade: resolvedSchoolLevel === 'primary' ? normalisedGrade : null,
    readingBand: normalisedBand,
    createdAt: new Date().toISOString(),
  };
  const profiles = getProfiles();
  profiles.push(profile);
  _saveProfiles(profiles);
  return profile;
}

/**
 * Update an existing profile in-place. Used by the dashboard / settings
 * to fix a stale primaryGrade or readingBand without having to re-create
 * the profile. Returns the updated profile, or null if the id is unknown.
 * @param {string} id
 * @param {Partial<Profile>} [patch]
 * @returns {Profile|null}
 */
export function updateProfile(id, patch = {}) {
  const profiles = getProfiles();
  const idx = profiles.findIndex((p) => p.id === id);
  if (idx < 0) return null;
  const existing = profiles[idx];
  const next = { ...existing };
  if ('name' in patch) {
    const cleaned = _sanitiseName(patch.name);
    if (cleaned) next.name = cleaned;
  }
  if ('avatar' in patch && patch.avatar) next.avatar = _normaliseAvatar(patch.avatar);
  if ('color' in patch && patch.color) next.color = _normaliseColor(patch.color);
  if ('schoolLevel' in patch) {
    next.schoolLevel = patch.schoolLevel === 'primary' ? 'primary' : 'preschool';
  }
  if ('primaryGrade' in patch) {
    const g = _normalisePrimaryGrade(patch.primaryGrade);
    next.primaryGrade = g;
    if (g && next.schoolLevel !== 'primary') next.schoolLevel = 'primary';
  }
  if ('readingBand' in patch) {
    next.readingBand = _normaliseReadingBand(patch.readingBand);
  }
  profiles[idx] = next;
  _saveProfiles(profiles);
  return next;
}

/**
 * Delete a profile and its progress data.
 * @param {string} id
 */
export function deleteProfile(id) {
  const profiles = getProfiles().filter((p) => p.id !== id);
  _saveProfiles(profiles);
  try {
    localStorage.removeItem(PROFILE_STORAGE_KEY(id));
  } catch (_) {}
  if (getActiveProfileId() === id) {
    localStorage.removeItem(ACTIVE_PROFILE_KEY);
  }
  // Clean up every per-profile scoped key registered above so a deleted
  // profile leaves no residue (charter: adult-facing surfaces are calm).
  _cleanupProfileScopedKeys(id);
}

/** Get the ID of the currently active profile (or null). */
export function getActiveProfileId() {
  return localStorage.getItem(ACTIVE_PROFILE_KEY) || null;
}

/** Get the currently active profile object (or null). */
export function getActiveProfile() {
  const id = getActiveProfileId();
  if (!id) return null;
  return getProfiles().find((p) => p.id === id) ?? null;
}

/**
 * Append the active profile id to a base localStorage key so per-profile
 * data doesn't leak across siblings on the same device. Falls back to the
 * base key when no profile is active (single-user / pre-onboarding) so
 * tests and first-run still work without special-casing.
 *
 * @param {string} base — base storage key (e.g. 'giri_friends_unlocked')
 * @returns {string}
 */
export function getProfileScopedKey(base) {
  const id = getActiveProfileId();
  return id ? `${base}__${id}` : base;
}

/**
 * Known per-profile storage keys cleared when a profile is deleted.
 * Adding a new profile-scoped module? Add its BASE key here so the
 * scoped variant gets cleaned up cleanly.
 *
 * The five keys below giri_friends_unlocked were global until audit
 * 2026-09-19, finding 4: story reads, word preparation, comprehension logs,
 * spelling-drill stats and badges were shared by every child on the device, so
 * a report could describe a mixture of learners and a second child could
 * inherit the first one's read stories. They are now scoped like the rest, and
 * registered here so deleting a learner removes them.
 */
const PROFILE_SCOPED_BASE_KEYS = [
  'giri_friends_unlocked',
  'giri_stories_read',
  'giri_meet_words',
  'giri_comp_log',
  'lscwc_stats',
  'phonicsquest_badges',
  // Where the child stopped in each story (storyPlace.js) — scoped from the
  // start, and listed so deleting a learner removes their bookmarks too.
  'giri_story_place',
  // New-word check: which creatures the child met and what they remembered.
  'new_word_checks',
];

/**
 * Marker recording that the one-time legacy adoption below has run.
 * Global by design: it is a device-level fact, not a learner record.
 */
const LEGACY_ADOPTION_KEY = 'phonicsquest_legacy_records_assigned';

/**
 * Assign pre-existing global records to exactly one profile, once.
 *
 * Before finding 4 these keys were global, so on an existing install there is
 * one pile of records and no way to know whose they are. The audit is explicit
 * that they must be migrated "with an explicit assignment strategy rather than
 * duplicating them into every child" — copying them to every profile would
 * manufacture evidence that several children had each read those stories.
 *
 * The strategy: the profile active at the moment of migration adopts them, and
 * the global keys are then removed so no one else can inherit them. On a
 * single-child install that is the right owner. On a shared device it is a
 * guess, but a guess confined to one learner and made once, rather than a
 * fiction repeated across all of them. Every other profile starts clean.
 *
 * @param {string} profileId — the profile adopting the legacy records
 */
export function adoptLegacyGlobalRecords(profileId) {
  if (!profileId) return { adopted: [], alreadyRun: false };
  try {
    if (localStorage.getItem(LEGACY_ADOPTION_KEY)) {
      return { adopted: [], alreadyRun: true };
    }

    const adopted = [];
    for (const base of PROFILE_SCOPED_BASE_KEYS) {
      const legacy = localStorage.getItem(base);
      if (legacy === null) continue;

      // Never overwrite a record the profile already has of its own.
      const scoped = `${base}__${profileId}`;
      if (localStorage.getItem(scoped) === null) {
        localStorage.setItem(scoped, legacy);
        adopted.push(base);
      }
      // Removed either way: leaving it behind is what lets the next child
      // inherit it.
      localStorage.removeItem(base);
    }

    localStorage.setItem(LEGACY_ADOPTION_KEY, new Date().toISOString());
    return { adopted, alreadyRun: false };
  } catch (_) {
    return { adopted: [], alreadyRun: false };
  }
}

/** @param {string} id */
function _cleanupProfileScopedKeys(id) {
  for (const base of PROFILE_SCOPED_BASE_KEYS) {
    try {
      localStorage.removeItem(`${base}__${id}`);
    } catch (_) {}
  }
}

/**
 * Activate a profile: switch the store's storage key so all
 * progress reads/writes go to that profile's namespace.
 * @param {string} id
 */
export function activateProfile(id) {
  _maybeMigrateLegacyProgressToProfile(id);
  localStorage.setItem(ACTIVE_PROFILE_KEY, id);
  store.setStorageKey(PROFILE_STORAGE_KEY(id));
  // Stories, word prep, comprehension logs, spelling stats and badges were
  // global before finding 4. One profile adopts whatever is already there,
  // once, and the global copies go. See adoptLegacyGlobalRecords.
  adoptLegacyGlobalRecords(id);
}

/**
 * Deactivate the current profile (for switching).
 * Saves current data before switching away.
 */
export function deactivateProfile() {
  // store.setStorageKey() already saves on switch; just clear active
  localStorage.removeItem(ACTIVE_PROFILE_KEY);
  store.resetStorageKey();
}

/** Check if a profile needs to be selected before the app starts. */
export function needsProfileSelection() {
  const profiles = getProfiles();
  if (profiles.length === 0) return true; // no profiles → must create one
  if (profiles.length === 1) {
    // Auto-activate the only profile if none is active
    if (!getActiveProfileId()) {
      activateProfile(profiles[0].id);
    }
    return false;
  }
  // Multiple profiles → must select one if none is active
  return !getActiveProfileId();
}

/** Restore a previously active profile on page load. */
export function restoreActiveProfile() {
  const id = getActiveProfileId();
  if (id && getProfiles().find((p) => p.id === id)) {
    store.setStorageKey(PROFILE_STORAGE_KEY(id));
    // Covers the returning user who never re-activates: on an existing install
    // this is the path that actually runs on page load.
    adoptLegacyGlobalRecords(id);
    return true;
  }
  return false;
}

// ── Export / Import ─────────────────────────────────────────────────────────

/**
 * Export a profile and all its progress data to a JSON file download.
 * The exported file can later be imported via importProfile().
 * @param {string} id  Profile ID to export
 * @returns {boolean}  true if export was triggered, false if profile not found
 */
export function exportProfile(id) {
  const profiles = getProfiles();
  const profile = profiles.find((p) => p.id === id);
  if (!profile) return false;

  let progressData;
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY(id));
    // Allowlist, not the whole saved state: this file gets emailed to a
    // teacher or carried on a USB stick, and used to include the parent's AI
    // key and PIN hash. Audit 2026-09-19, finding 5.
    progressData = pickExportableState(raw ? JSON.parse(raw) : {});
  } catch (_) {
    progressData = {};
  }

  const exportPayload = {
    _type: 'phonicsquest_profile_export',
    _version: 3,
    _exportedAt: new Date().toISOString(),
    profile,
    progressData,
  };

  const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeName = profile.name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  a.href = url;
  a.download = `phonicsquest_${safeName}_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  return true;
}

/**
 * Import a profile from a previously exported JSON blob/string.
 * Creates a new profile with a fresh ID (to avoid collisions) and
 * restores all progress data, including primaryGrade and readingBand
 * so a parent's child shows up as the same kind of learner after a
 * backup restore.
 * @param {string} jsonString  Raw JSON text of the export file
 * @returns {{ profile: object, error?: string }}
 */
/**
 * @param {string} jsonString
 * @returns {{ profile: Profile|null, error: string|null }}
 */
export function importProfile(jsonString) {
  let payload;
  try {
    payload = JSON.parse(jsonString);
  } catch (_) {
    return {
      profile: null,
      error: 'File could not be read. Make sure it is a valid PhonicsQuest export.',
    };
  }

  if (payload?._type !== 'phonicsquest_profile_export') {
    return { profile: null, error: 'This file is not a PhonicsQuest export file.' };
  }

  if (!payload.profile?.name) {
    return { profile: null, error: 'Export file is missing profile data.' };
  }

  const src = payload.profile;
  // The export file is untrusted input: a name of pure markup/whitespace
  // must not become a profile. createProfile sanitises again, but bail
  // early with a clear message rather than silently creating "Player".
  // Reserve room for the suffix so it survives the length clamp below.
  const importedName = _sanitiseName(src.name, MAX_PROFILE_NAME_LENGTH - IMPORT_SUFFIX.length);
  if (!importedName) {
    return { profile: null, error: 'Export file has an invalid profile name.' };
  }
  const importedGrade = _normalisePrimaryGrade(src.primaryGrade);
  const importedBand = _normaliseReadingBand(src.readingBand);
  // If the export had a primaryGrade we treat it as a primary profile even if
  // the legacy schoolLevel field was missing.
  const resolvedSchoolLevel =
    src.schoolLevel === 'primary' || importedGrade ? 'primary' : 'preschool';

  // Create a fresh profile (new ID to avoid stomping an existing one)
  const newProfile = createProfile(
    importedName + IMPORT_SUFFIX,
    _normaliseAvatar(src.avatar),
    _normaliseColor(src.color),
    resolvedSchoolLevel,
    {
      primaryGrade: importedGrade,
      readingBand: importedBand,
    },
  );

  // Restore progress data under the new profile's storage key.  Progress
  // includes weak-skill maps (wvWeakSkills, ccqWeakSkills), questMastery,
  // wordStats, paperSession, etc., so the imported child looks exactly the
  // same as the exported one.
  if (payload.progressData && typeof payload.progressData === 'object') {
    try {
      // Filtered on the way in as well. A file exported before the allowlist
      // existed still carries aiApiKeys/parentPin, and restoring it must not
      // reinstate a credential — or silently repoint this device's AI
      // provider at the exporting parent's account.
      localStorage.setItem(
        PROFILE_STORAGE_KEY(newProfile.id),
        JSON.stringify(pickExportableState(payload.progressData)),
      );
    } catch (_) {
      return {
        profile: newProfile,
        error: 'Profile created but progress data could not be restored (storage full?).',
      };
    }
  }

  return { profile: newProfile, error: null };
}

/**
 * Pure-function variant of import used by tests and the dashboard "preview"
 * flow.  It parses a JSON payload and produces the canonical profile object
 * (without writing to localStorage), so callers can verify that fields like
 * primaryGrade and readingBand survive the round-trip.
 */
/** @param {string} jsonString */
export function parseProfileImportPayload(jsonString) {
  let payload;
  try {
    payload = JSON.parse(jsonString);
  } catch (_) {
    return { profile: null, progressData: null, error: 'invalid-json' };
  }
  if (payload?._type !== 'phonicsquest_profile_export' || !payload.profile?.name) {
    return { profile: null, progressData: null, error: 'invalid-shape' };
  }
  const src = payload.profile;
  const importedGrade = _normalisePrimaryGrade(src.primaryGrade);
  const importedBand = _normaliseReadingBand(src.readingBand);
  const resolvedSchoolLevel =
    src.schoolLevel === 'primary' || importedGrade ? 'primary' : 'preschool';
  return {
    profile: {
      name: src.name,
      avatar: src.avatar || AVATAR_OPTIONS[0],
      color: src.color || COLOR_OPTIONS[0],
      schoolLevel: resolvedSchoolLevel,
      primaryGrade: resolvedSchoolLevel === 'primary' ? importedGrade : null,
      readingBand: importedBand,
    },
    progressData:
      payload.progressData && typeof payload.progressData === 'object'
        ? pickExportableState(payload.progressData)
        : {},
    error: null,
  };
}

export { AVATAR_OPTIONS, COLOR_OPTIONS };
