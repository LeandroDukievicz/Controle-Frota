import { View } from 'react-native';

import { initials } from '@/lib/format';
import { useAppTheme } from '@/theme/ThemeProvider';
import { Txt } from './Txt';

export function Avatar({ name, size }: { name: string; size: number }) {
  const { colors } = useAppTheme();
  return (
    <View
      accessible={false}
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
      <Txt size={Math.round(size / 3)} weight={700} color="primarySoftFg">
        {initials(name)}
      </Txt>
    </View>
  );
}
