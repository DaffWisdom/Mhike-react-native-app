/**
 * Design tokens shared by every screen.
 *
 * These are the Android app's res/values resources transcribed one for one:
 * colors.xml / values-night/colors.xml become `lightColors` / `darkColors`, dimens.xml
 * becomes `spacing`, `fontSize`, `radius` and `sizes`, and styles.xml's type scale
 * becomes `typeStyle`. Keeping them in one module is the React Native equivalent of
 * Android's resource files: no screen hardcodes a colour or a spacing value, so the two
 * apps can be put side by side in the report and match.
 *
 * The palette is the same "forest trail" Material 3 scheme. Every role comes as a pair
 * (a fill, and the colour of the content drawn on it) so contrast is guaranteed by
 * construction rather than by eye, and the *same names* carry different values in dark
 * mode -- which is why no component ever needs a "if dark then..." branch.
 */

export const lightColors = {
  // ===== Primary: deep pine green. Brand actions, FAB, selected states. =====
  primary: '#1F6B45',
  onPrimary: '#FFFFFF',
  primaryContainer: '#A7F2C5',
  onPrimaryContainer: '#00210F',

  // ===== Secondary: muted sage. Supporting chips and quieter surfaces. =====
  secondary: '#4E6355',
  onSecondary: '#FFFFFF',
  secondaryContainer: '#D1E8D6',
  onSecondaryContainer: '#0B1F14',

  // ===== Tertiary: trail-marker amber. Accents that must not read as "primary". =====
  tertiary: '#8A5A00',
  onTertiary: '#FFFFFF',
  tertiaryContainer: '#FFDDAE',
  onTertiaryContainer: '#2B1700',

  // ===== Error =====
  error: '#BA1A1A',
  onError: '#FFFFFF',
  errorContainer: '#FFDAD6',
  onErrorContainer: '#410002',

  // ===== Neutrals =====
  // The surface *container* roles are the M3 replacement for "elevate a card with a
  // shadow": a card is separated from the page by a slightly different tone, which
  // still reads in dark mode where a shadow is invisible.
  background: '#F6FBF5',
  onBackground: '#171D19',
  surface: '#F6FBF5',
  onSurface: '#171D19',
  surfaceVariant: '#DCE5DC',
  onSurfaceVariant: '#414942',
  surfaceContainerLow: '#F0F6EF',
  surfaceContainer: '#EAF1E9',
  surfaceContainerHigh: '#E5EBE3',
  surfaceContainerHighest: '#DFE5DD',
  outline: '#717972',
  outlineVariant: '#C1C9C0',
  inverseSurface: '#2C322D',
  inverseOnSurface: '#EDF2EA',
  scrim: 'rgba(0, 0, 0, 0.6)',

  // ===== Difficulty scale =====
  // Difficulty is the one value in the app that carries a warning, so it is colour
  // coded on a green -> amber -> orange -> red ramp. Each level is a container /
  // on-container pair used as a chip background and its text, which keeps the contrast
  // ratio fixed regardless of level. Colour is never the only cue -- the chip always
  // carries the word as well, so the meaning survives for a colour-blind user.
  difficultyEasyContainer: '#C6EBCF',
  difficultyEasyOnContainer: '#0B4A21',
  difficultyModerateContainer: '#FFEBBF',
  difficultyModerateOnContainer: '#5C4200',
  difficultyHardContainer: '#FFDFC8',
  difficultyHardOnContainer: '#7A3600',
  difficultySevereContainer: '#FFDAD6',
  difficultySevereOnContainer: '#8C1D18',
};

export const darkColors = {
  // Dark mode is not "the light palette inverted". Saturated fills that look right on
  // white glare on black, so the primary/secondary/tertiary roles swap with their
  // containers: the light scheme's dark container becomes the fill and its pale tone
  // becomes the content colour.
  primary: '#8BD5A8',
  onPrimary: '#00391F',
  primaryContainer: '#00522F',
  onPrimaryContainer: '#A7F2C5',

  secondary: '#B5CCBB',
  onSecondary: '#21372A',
  secondaryContainer: '#374B3E',
  onSecondaryContainer: '#D1E8D6',

  tertiary: '#F0BE6E',
  onTertiary: '#472A00',
  tertiaryContainer: '#683E00',
  onTertiaryContainer: '#FFDDAE',

  error: '#FFB4AB',
  onError: '#690005',
  errorContainer: '#93000A',
  onErrorContainer: '#FFDAD6',

  // The container tones step *up* from the background as elevation increases, because
  // a drop shadow is effectively invisible against a dark surface.
  background: '#0F150F',
  onBackground: '#DFE4DC',
  surface: '#0F150F',
  onSurface: '#DFE4DC',
  surfaceVariant: '#414942',
  onSurfaceVariant: '#C1C9C0',
  surfaceContainerLow: '#171D17',
  surfaceContainer: '#1B211B',
  surfaceContainerHigh: '#262C25',
  surfaceContainerHighest: '#313630',
  outline: '#8B938B',
  outlineVariant: '#414942',
  inverseSurface: '#DFE4DC',
  inverseOnSurface: '#2C322D',
  scrim: 'rgba(0, 0, 0, 0.6)',

  // Difficulty scale: dim the fills, lift the text.
  difficultyEasyContainer: '#1E4230',
  difficultyEasyOnContainer: '#A7F2C5',
  difficultyModerateContainer: '#4A3708',
  difficultyModerateOnContainer: '#FFD98A',
  difficultyHardContainer: '#4E2A12',
  difficultyHardOnContainer: '#FFB784',
  difficultySevereContainer: '#5C1614',
  difficultySevereOnContainer: '#FFB4AB',
};

/**
 * Legacy role aliases.
 *
 * The screens were originally written against a smaller palette. Rather than leave two
 * overlapping sets of colour names in the app, the old names are kept as pointers at
 * the M3 role that replaced each of them, exactly as `on_surface_muted` and `error_red`
 * survive as aliases at the bottom of the Android colors.xml.
 */
function withAliases(scheme) {
  return {
    ...scheme,
    onSurfaceMuted: scheme.onSurfaceVariant,
    white: scheme.surfaceContainerLow,
    border: scheme.outline,
    divider: scheme.outlineVariant,
  };
}

Object.assign(lightColors, withAliases(lightColors));
Object.assign(darkColors, withAliases(darkColors));

/** Spacing: a 4dp grid. Every margin and padding in the app is one of these. */
export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

/** The horizontal breathing room every screen's content sits inside. */
export const screenGutter = 20;

/**
 * Bottom padding for scrolling content on screens with a floating action button, so
 * the last row can be scrolled clear of the FAB instead of hiding underneath it.
 */
export const listBottomInset = 96;

/** Type scale, in sp. */
export const fontSize = {
  display: 32,
  headline: 24,
  title: 20,
  titleSmall: 17,
  body: 16,
  caption: 14,
  label: 12,
};

/**
 * The type scale as ready-made style objects, the equivalent of the
 * TextAppearance.MHike.* styles. Screens choose a *role* (display / headline / title /
 * body / label) rather than a size, which is what keeps hierarchy consistent between
 * screens.
 *
 * Colour is deliberately not included: the same role is drawn on a page in one colour
 * and inside an accent card in another, so each caller supplies it. Android's
 * letterSpacing is in em, so the values below are the em figure multiplied by the size
 * (React Native's letterSpacing is in points).
 */
export const typeStyle = {
  display: { fontSize: fontSize.display, fontWeight: '700', letterSpacing: -0.64 },
  headline: { fontSize: fontSize.headline, fontWeight: '700', letterSpacing: -0.36 },
  title: { fontSize: fontSize.title, fontWeight: '700' },
  titleSmall: { fontSize: fontSize.titleSmall, fontWeight: '700' },
  body: { fontSize: fontSize.body, lineHeight: 20 },
  caption: { fontSize: fontSize.caption, lineHeight: 17 },
  // Small, wide-tracked, upper-case text for field labels and section headers. The
  // letter spacing is what stops a 12sp all-caps label from looking cramped.
  overline: {
    fontSize: fontSize.label,
    fontWeight: '700',
    letterSpacing: 1.08,
    textTransform: 'uppercase',
  },
};

/** Shape: one radius scale, matching the theme's shape appearances. */
export const radius = {
  sm: 10,
  md: 18,
  lg: 26,
  pill: 999,

  // Legacy names, pointed at the scale above.
  field: 10,
  hikeCard: 18,
  observationCard: 18,
};

/**
 * Component dimensions.
 *
 * `touchTarget` is the Android accessibility floor: nothing tappable is ever smaller.
 */
export const sizes = {
  iconSm: 16,
  iconMd: 20,
  iconLg: 24,
  touchTarget: 48,
  buttonHeight: 56,
  avatar: 96,
  avatarText: 36,
  badge: 40,
  emptyArt: 88,
  accentStrip: 5,
};

/**
 * Elevation.
 *
 * Zero on purpose. Cards are separated from the page by a tone and a hairline outline
 * rather than a shadow, because a shadow is invisible in dark mode -- the same decision
 * as `elevation_card = 0dp` in the Android dimens.xml. Only the FAB, which floats over
 * content in both modes, keeps a real shadow.
 */
export const elevation = {
  card: 0,
  hikeCard: 0,
  observationCard: 0,
  fab: 6,
};
