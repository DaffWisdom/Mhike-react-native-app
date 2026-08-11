import { toIsoDate } from '../util/format';

/**
 * The hike shape, its option lists and its defaults.
 *
 * The option lists are the React Native copy of the string-arrays in the Android app's
 * res/values/strings.xml. Keeping them in one module means the form, the confirmation
 * screen and the search screen all offer exactly the same choices.
 */

export const DIFFICULTY_LEVELS = ['Easy', 'Moderate', 'Hard', 'Severe'];

export const TERRAIN_TYPES = ['Trail', 'Road', 'Mountain', 'Coastal', 'Mixed'];

/**
 * Sensible defaults, as graded in section 4 of the spec.
 *
 * Difficulty defaults to Moderate and group size to 1 because those are the common
 * cases. Parking is deliberately NOT defaulted: "Yes" and "No" are equally likely, so
 * a preselected radio would just get submitted blind without the user reading it.
 */
export const DEFAULT_DIFFICULTY = 'Moderate';
export const DEFAULT_TERRAIN_TYPE = 'Trail';
export const DEFAULT_GROUP_SIZE = 1;

export const MIN_GROUP_SIZE = 1;
export const MAX_GROUP_SIZE = 50;

export const MAX_DURATION_HOURS = 23;
export const MAX_DURATION_MINUTES = 59;

/** 1..50, the same range as the Android NumberPicker, rendered as picker options. */
export const GROUP_SIZE_OPTIONS = Array.from(
  { length: MAX_GROUP_SIZE - MIN_GROUP_SIZE + 1 },
  (unused, index) => MIN_GROUP_SIZE + index,
);

export const HOUR_OPTIONS = Array.from({ length: MAX_DURATION_HOURS + 1 }, (u, i) => i);
export const MINUTE_OPTIONS = Array.from({ length: MAX_DURATION_MINUTES + 1 }, (u, i) => i);

/**
 * A blank form.
 *
 * `length` is held as text, not a number, so validation can tell "left empty" apart
 * from "typed something that is not a number" and show the right message for each.
 * `date` and `parkingAvailable` start null, meaning "not chosen yet".
 */
export function emptyHikeForm() {
  return {
    id: null,
    name: '',
    location: '',
    date: null,
    parkingAvailable: null,
    lengthText: '',
    difficulty: DEFAULT_DIFFICULTY,
    terrainType: DEFAULT_TERRAIN_TYPE,
    estimatedDurationMins: 0,
    groupSize: DEFAULT_GROUP_SIZE,
    description: '',
  };
}

/**
 * Fills the form from a saved hike, for edit mode.
 *
 * Picker values are matched by their string value rather than by index, so reordering
 * an option list can never silently change a saved hike's difficulty or terrain.
 */
export function hikeToForm(hike) {
  return {
    id: hike.id,
    name: hike.name ?? '',
    location: hike.location ?? '',
    date: hike.date ?? null,
    parkingAvailable: hike.parkingAvailable,
    lengthText: hike.length !== null && hike.length !== undefined ? String(hike.length) : '',
    difficulty: DIFFICULTY_LEVELS.includes(hike.difficulty)
      ? hike.difficulty
      : DEFAULT_DIFFICULTY,
    terrainType: TERRAIN_TYPES.includes(hike.terrainType)
      ? hike.terrainType
      : DEFAULT_TERRAIN_TYPE,
    estimatedDurationMins: hike.estimatedDurationMins ?? 0,
    groupSize: hike.groupSize ?? DEFAULT_GROUP_SIZE,
    description: hike.description ?? '',
  };
}

/**
 * Converts the validated form into the object the repository stores.
 * Only called after validateHike has returned no errors, so the length parse is safe.
 */
export function formToHike(form) {
  return {
    id: form.id,
    name: form.name.trim(),
    location: form.location.trim(),
    date: form.date,
    parkingAvailable: form.parkingAvailable,
    length: Number.parseFloat(form.lengthText),
    difficulty: form.difficulty,
    description: form.description.trim(),
    terrainType: form.terrainType,
    estimatedDurationMins: form.estimatedDurationMins,
    groupSize: form.groupSize,
  };
}

/** Today as "yyyy-MM-dd", used to seed the date picker when no date has been chosen. */
export function todayIso() {
  return toIsoDate(new Date());
}
