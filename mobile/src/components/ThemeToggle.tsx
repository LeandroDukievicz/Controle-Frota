import { Moon, Sun } from 'lucide-react-native';

import { useAppTheme } from '@/theme/ThemeProvider';
import { IconButton } from './IconButton';

export function ThemeToggle() {
  const { dark, toggle } = useAppTheme();
  return <IconButton icon={dark ? Sun : Moon} label={dark ? 'Usar tema claro' : 'Usar tema escuro'} onPress={toggle} />;
}
