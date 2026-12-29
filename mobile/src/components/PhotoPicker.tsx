import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Camera, X } from 'lucide-react-native';
import { Alert, Linking, Pressable, StyleSheet, View } from 'react-native';

import { useAppTheme } from '@/theme/ThemeProvider';
import { FieldError, FieldLabel } from './Field';
import { Txt } from './Txt';

interface PhotoPickerProps {
  label: string;
  hint: string;
  photos: string[];
  onChange: (uris: string[]) => void;
  error?: string | false;
}

/** Só aceita foto tirada na hora: imagem da galeria não comprova o estado atual do veículo. */
export function PhotoPicker({ label, hint, photos, onChange, error }: PhotoPickerProps) {
  const { colors } = useAppTheme();

  const takePhoto = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Câmera bloqueada', 'Libere o acesso à câmera para registrar o estado do veículo.', [
          { text: 'Agora não', style: 'cancel' },
          { text: 'Abrir ajustes', onPress: () => void Linking.openSettings() },
        ]);
        return;
      }
      const result = await ImagePicker.launchCameraAsync({ mediaTypes: 'images', quality: 0.7 });
      if (!result.canceled) onChange([...photos, ...result.assets.map((a) => a.uri)]);
    } catch {
      Alert.alert('Não foi possível abrir a câmera', 'Tente novamente em instantes.');
    }
  };

  return (
    <View>
      <FieldLabel>{label}</FieldLabel>
      {photos.length > 0 && (
        <View style={styles.thumbs}>
          {photos.map((uri, i) => (
            <View key={uri}>
              <Image source={uri} contentFit="cover" accessibilityLabel={`Foto ${i + 1}`} style={[styles.thumb, { borderColor: colors.border }]} />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Remover foto ${i + 1}`}
                hitSlop={10}
                onPress={() => onChange(photos.filter((p) => p !== uri))}
                style={styles.remove}>
                <X size={12} color="#fff" strokeWidth={2.5} />
              </Pressable>
            </View>
          ))}
        </View>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={photos.length ? 'Adicionar outra foto' : 'Tirar foto do veículo'}
        onPress={takePhoto}
        style={({ pressed }) => [
          styles.drop,
          { backgroundColor: colors.bg2, borderColor: error ? colors.danger : colors.border2 },
          pressed && { opacity: 0.8 },
        ]}>
        <View style={[styles.dropIcon, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Camera size={20} color={colors.fg2} strokeWidth={1.8} />
        </View>
        <Txt weight={600} color="fg2">
          {photos.length ? 'Adicionar outra foto' : 'Tirar foto frontal + traseira'}
        </Txt>
        <Txt size={11} color="fg3">
          {photos.length ? `${photos.length} foto(s) anexada(s)` : hint}
        </Txt>
      </Pressable>
      <FieldError>{error}</FieldError>
    </View>
  );
}

const styles = StyleSheet.create({
  thumbs: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  thumb: { width: 72, height: 72, borderRadius: 12, borderWidth: 1 },
  remove: { position: 'absolute', top: 4, right: 4, width: 20, height: 20, borderRadius: 10, backgroundColor: 'rgba(0, 0, 0, 0.6)', alignItems: 'center', justifyContent: 'center' },
  drop: { alignItems: 'center', gap: 6, padding: 18, borderWidth: 1.5, borderStyle: 'dashed', borderRadius: 14 },
  dropIcon: { width: 44, height: 44, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
