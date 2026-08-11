/**
 * Maps a hike's difficulty onto the colours that represent it.
 * Ported from the Android app's util/DifficultyStyle.java.
 *
 * Difficulty is shown in three places -- the list row's chip, the same row's leading
 * strip, and the hero chip on the detail and confirmation screens -- so the mapping
 * lives here rather than being repeated (and drifting) in each of them.
 *
 * Every level returns a *pair* of colours: a container to fill with, and the colour to
 * draw content on top of it. Picking them in pairs is what guarantees the text stays
 * readable in both light and dark mode, since each name resolves to a different value
 * in `darkColors`.
 *
 * Colour is never the only signal: the chip always carries the word "Easy", "Hard" and
 * so on, so a user who cannot separate the hues loses nothing.
 */

/**
 * The keys are the literal values written into the hikes table (see DIFFICULTY_LEVELS
 * in model/hike.js), lower-cased so a stored value's casing cannot miss the lookup.
 */
const DIFFICULTY_ROLES = {
  easy: ['difficultyEasyContainer', 'difficultyEasyOnContainer'],
  moderate: ['difficultyModerateContainer', 'difficultyModerateOnContainer'],
  hard: ['difficultyHardContainer', 'difficultyHardOnContainer'],
  severe: ['difficultySevereContainer', 'difficultySevereOnContainer'],
};

/**
 * The container / on-container pair for a difficulty.
 *
 * Anything unrecognised -- a null from a malformed row, or a value from a future
 * release -- falls back to the neutral secondary container rather than throwing, so
 * the list still renders.
 *
 * @param colors     the active scheme from ThemeContext
 * @param difficulty the stored difficulty value, possibly null
 * @returns {{ container: string, onContainer: string }}
 */
export function difficultyColors(colors, difficulty) {
  const key = typeof difficulty === 'string' ? difficulty.trim().toLowerCase() : '';
  const roles = DIFFICULTY_ROLES[key];

  if (!roles) {
    return { container: colors.secondaryContainer, onContainer: colors.onSecondaryContainer };
  }
  return { container: colors[roles[0]], onContainer: colors[roles[1]] };
}
