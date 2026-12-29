import Slider from '@react-native-community/slider';
import { Redirect, router } from 'expo-router';
import { Square, Truck } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Field, FieldError, FieldLabel } from '@/components/Field';
import { FormScreen } from '@/components/FormScreen';
import { FuelGauge } from '@/components/FuelGauge';
import { IconTile } from '@/components/IconTile';
import { LiveDot } from '@/components/LiveDot';
import { PhotoPicker } from '@/components/PhotoPicker';
import { RouteLine } from '@/components/RouteLine';
import { ScreenHeader } from '@/components/ScreenHeader';
import { StatRow } from '@/components/Stat';
import { Txt } from '@/components/Txt';
import type { Vehicle } from '@/data/mock';
import { formatElapsed, formatInt, formatKm, onlyDigits } from '@/lib/format';
import { useNow } from '@/lib/useNow';
import { liveDistance, useAppState, type ActiveTrip } from '@/state/AppState';
import { useAppTheme } from '@/theme/ThemeProvider';

const NOTES_MAX = 280;

export default function CheckinScreen() {
  const { vehicles, activeTrip } = useAppState();
  const vehicle = vehicles.find((v) => v.id === activeTrip?.vehicleId);
  if (!activeTrip || !vehicle) return <Redirect href="/" />;
  return <CheckinForm trip={activeTrip} vehicle={vehicle} />;
}

function CheckinForm({ trip, vehicle }: { trip: ActiveTrip; vehicle: Vehicle }) {
  const { checkin } = useAppState();
  const { colors } = useAppTheme();
  // Sugestão calculada uma vez; a distância ao vivo continua mudando no resumo.
  const [odo, setOdo] = useState(() => String(Math.round(trip.startOdo + liveDistance(trip, Date.now()))));
  const [fuel, setFuel] = useState(vehicle.fuel);
  const [notes, setNotes] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [showErrors, setShowErrors] = useState(false);

  const odoValid = odo !== '' && Number(odo) >= trip.startOdo;
  const errors = {
    odo: !odoValid && `Informe um valor a partir de ${formatInt(trip.startOdo)} km.`,
    photos: photos.length === 0 && 'Tire ao menos uma foto do veículo.',
  };
  const invalid = Object.values(errors).some(Boolean);

  const submit = () => {
    if (invalid) {
      setShowErrors(true);
      return;
    }
    router.dismissTo('/');
    checkin({ endOdo: Number(odo), fuel, notes: notes.trim(), photos });
  };

  return (
    <FormScreen header={<ScreenHeader title="Encerrar uso" subtitle="Check-in de veículo" onBack={() => router.back()} />}>
      <TripSummary trip={trip} vehicle={vehicle} />

      <View style={styles.fields}>
        <View>
          <Field label="Hodômetro final (km)" mono keyboardType="number-pad" maxLength={7} value={odo} onChangeText={(t) => setOdo(onlyDigits(t))} error={showErrors && errors.odo} />
          {odoValid && (
            <Txt size={12} color="fg3" num style={{ marginTop: 6 }}>
              {`Percorrido pelo hodômetro: ${formatInt(Number(odo) - trip.startOdo)} km`}
            </Txt>
          )}
        </View>
        <View>
          <FieldLabel>Combustível na devolução</FieldLabel>
          <FuelGauge value={fuel} />
          <Slider
            accessibilityLabel="Combustível na devolução"
            minimumValue={0}
            maximumValue={100}
            step={1}
            value={fuel}
            onValueChange={setFuel}
            minimumTrackTintColor={colors.primary}
            maximumTrackTintColor={colors.border2}
            thumbTintColor={colors.primary}
            style={styles.slider}
          />
        </View>
        <Field
          label="Observações / avarias"
          multiline
          maxLength={NOTES_MAX}
          placeholder="Ex.: risco na porta traseira, pneu calibrado, abastecido no posto…"
          value={notes}
          onChangeText={setNotes}
        />
        <PhotoPicker label="Foto do veículo (estado de retorno)" hint="Obrigatório para encerrar o uso" photos={photos} onChange={setPhotos} error={showErrors && errors.photos} />
      </View>

      <View style={styles.actions}>
        {showErrors && invalid && <FieldError>Revise os campos destacados para continuar.</FieldError>}
        <Button size="lg" variant="danger" icon={Square} label="Encerrar uso" onPress={submit} />
        <Button variant="ghost" label="Cancelar" onPress={() => router.back()} />
      </View>
    </FormScreen>
  );
}

function TripSummary({ trip, vehicle }: { trip: ActiveTrip; vehicle: Vehicle }) {
  const now = useNow(1500);
  return (
    <Card style={styles.summary}>
      <View style={styles.row}>
        <LiveDot />
        <Txt size={11} weight={700} color="ok" style={{ letterSpacing: 0.7 }}>EM USO · AO VIVO</Txt>
      </View>
      <View style={[styles.row, { gap: 12 }]}>
        <IconTile icon={Truck} size={44} iconSize={22} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Txt weight={700}>{vehicle.model}</Txt>
          <Txt size={12} mono color="fg2">{`${vehicle.plate} · ${vehicle.color}`}</Txt>
        </View>
      </View>
      <RouteLine kind="to" text={trip.destination} />
      <StatRow
        items={[
          { label: 'Em uso', value: formatElapsed(now - trip.startedAt) },
          { label: 'Distância', value: formatKm(liveDistance(trip, now)) },
          { label: 'Hod. inicial', value: formatInt(trip.startOdo) },
        ]}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  summary: { padding: 16, gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  fields: { marginTop: 18, gap: 18 },
  slider: { width: '100%', height: 40, marginTop: 6 },
  actions: { marginTop: 24, gap: 10 },
});
