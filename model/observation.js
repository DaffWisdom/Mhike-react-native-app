import { toIsoDateTime } from '../util/format';

/**
 * The observation shape, its category list and its defaults.
 * Categories mirror the observation_categories string-array on Android.
 */

export const OBSERVATION_CATEGORIES = [
  'Wildlife',
  'Vegetation',
  'Weather',
  'Trail condition',
  'Other',
];

/**
 * Category is an optional column, so the picker needs a way to express "none chosen".
 * A picker always holds a selection, so the only way to reach the NULL the schema
 * allows is an explicit empty first option -- which is also what lets a row's meta
 * line omit the category entirely.
 */
export const NO_CATEGORY = '';
export const NO_CATEGORY_LABEL = 'No category';

/**
 * A blank observation form for a given hike.
 *
 * The time defaults to now. The coursework remarks require this explicitly: the user
 * is recording something they are looking at right now, so they must be able to save
 * without touching the time field at all.
 */
export function emptyObservationForm(hikeId) {
  return {
    id: null,
    hikeId,
    observation: '',
    observedAt: toIsoDateTime(new Date()),
    category: NO_CATEGORY,
    comments: '',
  };
}

/** Fills the form from a saved observation, for edit mode. */
export function observationToForm(observation) {
  return {
    id: observation.id,
    hikeId: observation.hikeId,
    observation: observation.observation ?? '',
    observedAt: observation.observedAt,
    category: OBSERVATION_CATEGORIES.includes(observation.category)
      ? observation.category
      : NO_CATEGORY,
    comments: observation.comments ?? '',
  };
}

/** Converts the validated form into the object the repository stores. */
export function formToObservation(form) {
  return {
    id: form.id,
    hikeId: form.hikeId,
    observation: form.observation.trim(),
    observedAt: form.observedAt,
    category: form.category === NO_CATEGORY ? null : form.category,
    comments: form.comments.trim(),
  };
}
