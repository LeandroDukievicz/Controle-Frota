import { Pressable, StyleSheet, View } from 'react-native';

import { Txt } from './Txt';

export function LinkButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" hitSlop={12} onPress={onPress} style={({ pressed }) => pressed && { opacity: 0.6 }}>
      <Txt size={12} weight={600} color="primary">
        {label}
      </Txt>
    </Pressable>
  );
}

export function SectionHead({ label, action }: { label: string; action?: { label: string; onPress: () => void } }) {
  return (
    <View style={styles.row}>
      <Txt size={12} weight={700} color="fg2" accessibilityRole="header" style={styles.label}>
        {label}
      </Txt>
      {action && <LinkButton {...action} />}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 22, marginBottom: 10 },
  label: { letterSpacing: 0.7, textTransform: 'uppercase' },
});
