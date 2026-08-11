import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { StyleSheet, Text, View } from 'react-native';
import Card from './Card';
import FieldLabel from './FieldLabel';
import { useTheme } from '../util/ThemeContext';
import { sizes, spacing, typeStyle } from '../util/theme';

/**
 * One tile in the "At a glance" grid on the confirmation and detail screens.
 *
 * The old version of those screens was ten label/value pairs stacked in a column, which
 * reads as a database dump. The four numbers a hiker actually checks before setting off
 * -- when, how far, how long, how many -- are pulled out into a 2x2 grid of these, each
 * led by its icon so the grid can be read without reading the labels.
 *
 * `flex: 1` on the tile is what makes two of them share a row evenly.
 */
export default function StatTile({ icon, label, value, style }) {
  const { colors } = useTheme();
  const styles = getStyles(colors);

  return (
    <Card style={[styles.tile, style]}>
      <View style={styles.body}>
        <MaterialIcons name={icon} size={sizes.iconMd} color={colors.primary} />
        <FieldLabel style={styles.label}>{label}</FieldLabel>
        <Text style={styles.value}>{value}</Text>
      </View>
    </Card>
  );
}

const getStyles = (colors) => StyleSheet.create({
  tile: {
    flex: 1,
  },
  body: {
    padding: spacing.md,
  },
  label: {
    marginTop: spacing.sm,
  },
  value: {
    ...typeStyle.body,
    color: colors.onSurface,
    marginTop: spacing.xs,
  },
});
