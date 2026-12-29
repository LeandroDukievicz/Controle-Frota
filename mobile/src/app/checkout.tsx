import { router, useLocalSearchParams } from 'expo-router';
import { Check, Fuel, MapPin, Play, Truck } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Field, FieldError, FieldLabel } from '@/components/Field';
import { FormScreen } from '@/components/FormScreen';
import { FuelGauge } from '@/components/FuelGauge';
import { IconTile } from '@/components/IconTile';
import { PhotoPicker } from '@/components/PhotoPicker';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SectionHead } from '@/components/Section';
import { Txt } from '@/components/Txt';
import type { Vehicle } from '@/data/mock';
import { formatInt, onlyDigits } from '@/lib/format';
import { useAppState } from '@/state/AppState';
import { alpha } from '@/theme/colors';
import { useAppTheme } from '@/theme/ThemeProvider';

const PURPOSE_MIN = 10;
const PURPOSE_MAX = 280;

export default function CheckoutScreen() {
  const { vehicles, checkout } = useAppState();
  const { veiculo } = useLocalSearchParams<{ veiculo?: string }>();
  const available = vehicles.filter((v) => v.status === 'available');

  const [vehicleId, setVehicleId] = useState(() => (available.find((v) => v.id === veiculo) ?? available[0])?.id);
  const vehicle = available.find((v) => v.id === vehicleId);
  const [odo, setOdo] = useState(() => String(vehicle?.odo ?? ''));
  const [destination, setDestination] = useState('');
  const [purpose, setPurpose] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [showErrors, setShowErrors] = useState(false);

  const errors = {
    vehicle: !vehicle && 'Selecione um veículo.',
    odo: vehicle && (!odo || Number(odo) < vehicle.odo) && `Informe um valor a partir de ${formatInt(vehicle.odo)} km.`,
    destination: !destination.trim() && 'Informe o destino.',
    purpose: purpose.trim().length < PURPOSE_MIN && `Descreva o motivo da saída (mín. ${PURPOSE_MIN} caracteres).`,
    photos: photos.length === 0 && 'Tire ao menos uma foto do veículo.',
  };
  const invalid = Object.values(errors).some(Boolean);

  const select = (v: Vehicle) => {
    setVehicleId(v.id);
    setOdo(String(v.odo));
  };

  const submit = () => {
    if (invalid || !vehicle) {
      setShowErrors(true);
      return;
    }
    checkout({ vehicleId: vehicle.id, startOdo: Number(odo), destination: destination.trim(), purpose: purpose.trim(), photos });
    router.dismissTo('/mapa');
  };

  return (
    <FormScreen header={<ScreenHeader title="Check-out de veículo" onBack={() => router.back()} />}>
      <View style={styles.firstSection}>
        <SectionHead label="Veículo" />
      </View>
      <View accessibilityRole="radiogroup" style={styles.vehicles}>
        {available.map((v) => (
          <VehicleOption key={v.id} vehicle={v} selected={v.id === vehicleId} onPress={() => select(v)} />
        ))}
        {available.length === 0 && <Txt size={13} color="fg3">Nenhum veículo disponível no momento.</Txt>}
      </View>
      <FieldError>{showErrors && errors.vehicle}</FieldError>

      <View style={styles.fields}>
        <View style={styles.twoCols}>
          <View style={{ flex: 1 }}>
            <Field label="Hodômetro inicial (km)" mono keyboardType="number-pad" maxLength={7} value={odo} onChangeText={(t) => setOdo(onlyDigits(t))} error={showErrors && errors.odo} />
          </View>
          <View style={{ flex: 1 }}>
            <FieldLabel>Combustível atual</FieldLabel>
            <FuelGauge value={vehicle?.fuel ?? 0} />
          </View>
        </View>
        <Field label="Destino previsto" icon={MapPin} placeholder="Endereço ou cliente" value={destination} onChangeText={setDestination} error={showErrors && errors.destination} />
        <Field
          label="Justificativa da saída"
          multiline
          maxLength={PURPOSE_MAX}
          placeholder="Ex.: visita técnica e entrega de amostras"
          value={purpose}
          onChangeText={setPurpose}
          error={showErrors && errors.purpose}
        />
        <PhotoPicker label="Foto do veículo (estado de saída)" hint="Obrigatório para liberar a saída" photos={photos} onChange={setPhotos} error={showErrors && errors.photos} />
      </View>

      <View style={styles.actions}>
        {showErrors && invalid && <FieldError>Revise os campos destacados para continuar.</FieldError>}
        <Button size="lg" icon={Play} label="Iniciar uso" onPress={submit} />
        <Button variant="ghost" label="Cancelar" onPress={() => router.back()} />
      </View>
    </FormScreen>
  );
}

function VehicleOption({ vehicle, selected, onPress }: { vehicle: Vehicle; selected: boolean; onPress: () => void }) {
  const { colors } = useAppTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={`${vehicle.model}, placa ${vehicle.plate}, combustível ${vehicle.fuel}%`}
      onPress={onPress}
      style={[
        styles.option,
        { backgroundColor: colors.card, borderColor: selected ? colors.primary : colors.border },
        { boxShadow: selected ? `0 0 0 3px ${alpha(colors.primary, 0.18)}` : colors.shadow },
      ]}>
      <IconTile icon={Truck} size={44} iconSize={22} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Txt weight={700} numberOfLines={1}>{vehicle.model}</Txt>
        <Txt size={12} mono color="fg2">{`${vehicle.plate} · ${vehicle.color}`}</Txt>
      </View>
      <View style={styles.optionMeta}>
        <View style={styles.fuel}>
          <Fuel size={12} color={colors.fg2} />
          <Txt size={12} weight={600} color="fg2" num>{vehicle.fuel}%</Txt>
        </View>
        <View style={[styles.radio, { borderColor: selected ? colors.primary : colors.border2, backgroundColor: selected ? colors.primary : 'transparent' }]}>
          {selected && <Check size={13} color={colors.primaryFg} strokeWidth={3} />}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  firstSection: { marginTop: -18 },
  vehicles: { gap: 10 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderWidth: 1, borderRadius: 14, borderCurve: 'continuous' },
  optionMeta: { alignItems: 'flex-end', gap: 4 },
  fuel: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  fields: { marginTop: 22, gap: 18 },
  twoCols: { flexDirection: 'row', gap: 10 },
  actions: { marginTop: 24, gap: 10 },
});
