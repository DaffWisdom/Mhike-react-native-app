import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Card from '../components/Card';
import Chip from '../components/Chip';
import SectionHeader from '../components/SectionHeader';
import { DATABASE_NAME, SCHEMA_VERSION } from '../db/database';
import { useTheme } from '../util/ThemeContext';
import { fontSize, screenGutter, sizes, spacing, typeStyle } from '../util/theme';

/**
 * Static information about the app, matching AboutActivity on Android.
 *
 * It leads with the app's identity in a brand-coloured hero, then answers "what can I
 * actually do with this?" as a short scannable list rather than a paragraph, and closes
 * with the module note.
 *
 * The database name and schema version are imported rather than typed out, so this
 * screen cannot drift out of date if the schema is ever bumped -- the same reason the
 * Android screen reads its version number from BuildConfig.
 */

/** The feature list, as data, so the rows below cannot drift apart from each other. */
const FEATURES = [
  { icon: 'terrain', text: 'Record a hike with full validation and a review step before saving.' },
  { icon: 'visibility', text: 'Add observations to a hike as you walk it.' },
  { icon: 'search', text: 'Search by name, location, length range and date range.' },
  { icon: 'shield', text: 'Works completely offline. Nothing leaves the device.' },
];

export default function AboutScreen() {
  const { colors } = useTheme();
  const styles = getStyles(colors);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* ===== Identity ===== */}
      <Card variant="accent">
        <View style={styles.hero}>
          <MaterialIcons
            name="terrain"
            size={sizes.emptyArt - spacing.md * 2}
            color={colors.onPrimaryContainer}
          />
          <Text style={styles.appName}>M-Hike</Text>
          <Text style={styles.tagline}>A pocket logbook for the trail</Text>
          <Chip
            label="React Native prototype"
            container={colors.surface}
            onContainer={colors.onSurface}
            style={styles.versionChip}
          />
        </View>
      </Card>

      <Text style={styles.body}>
        M-Hike is a hiking log for recording planned hikes, adding observations along the
        way, and searching your saved hikes. This is the cross-platform prototype, built
        with Expo and expo-sqlite.
      </Text>

      {/* ===== What it does ===== */}
      <SectionHeader style={styles.section}>What it does</SectionHeader>

      <Card style={styles.card}>
        {FEATURES.map((feature, index) => (
          <View
            key={feature.icon}
            style={[styles.featureRow, index > 0 && styles.featureRowLater]}
          >
            <MaterialIcons name={feature.icon} size={sizes.iconLg} color={colors.primary} />
            <Text style={styles.featureText}>{feature.text}</Text>
          </View>
        ))}
      </Card>

      {/* ===== Storage ===== */}
      <SectionHeader style={styles.section}>Storage</SectionHeader>

      <Card style={styles.card}>
        <Text style={styles.cardBody}>
          {`Local SQLite database "${DATABASE_NAME}", schema version ${SCHEMA_VERSION}. `}
          Hikes survive closing and reopening the app. Deleting a hike also deletes its
          observations, through a foreign key with ON DELETE CASCADE.
        </Text>
      </Card>

      <Text style={styles.module}>
        University of Greenwich, COMP1786 Mobile Application Design and Development.
        Coursework 1, cross-platform features (e) and (f).
      </Text>
    </ScrollView>
  );
}

const getStyles = (colors) => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    paddingHorizontal: screenGutter,
    paddingBottom: spacing.lg,
  },
  hero: {
    alignItems: 'center',
    padding: spacing.lg,
  },
  appName: {
    ...typeStyle.display,
    color: colors.onPrimaryContainer,
    marginTop: spacing.sm,
  },
  tagline: {
    ...typeStyle.body,
    color: colors.onPrimaryContainer,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  versionChip: {
    marginTop: spacing.md,
  },
  body: {
    ...typeStyle.body,
    color: colors.onSurface,
    marginTop: spacing.lg,
  },
  section: {
    marginTop: spacing.lg,
  },
  card: {
    padding: spacing.md,
  },
  cardBody: {
    ...typeStyle.caption,
    color: colors.onSurfaceVariant,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  featureRowLater: {
    marginTop: spacing.md,
  },
  featureText: {
    ...typeStyle.caption,
    flex: 1,
    color: colors.onSurfaceVariant,
    marginLeft: spacing.md,
  },
  module: {
    ...typeStyle.caption,
    fontSize: fontSize.label,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
});
