import { createContext, use, useCallback, useMemo, useState, type ReactNode } from 'react';

import { ALERTS, CURRENT_USER, TRIPS, VEHICLES, type Alert, type Trip, type Vehicle } from '@/data/mock';
import { formatElapsed, formatTime, shortModel } from '@/lib/format';

export interface ActiveTrip {
  tripId: string;
  vehicleId: string;
  startedAt: number;
  startOdo: number;
  /** Distância conhecida no instante `measuredAt`. */
  baseKm: number;
  measuredAt: number;
  destination: string;
}

interface CheckoutInput {
  vehicleId: string;
  startOdo: number;
  destination: string;
  purpose: string;
  photos: string[];
}

interface CheckinInput {
  endOdo: number;
  fuel: number;
  notes: string;
  photos: string[];
}

interface State {
  signedIn: boolean;
  vehicles: Vehicle[];
  trips: Trip[];
  activeTrip: ActiveTrip | null;
  alerts: Alert[];
  reviewedTrips: string[];
}

interface AppStore extends State {
  signIn: () => void;
  signOut: () => void;
  checkout: (input: CheckoutInput) => void;
  checkin: (input: CheckinInput) => void;
  acknowledge: (alertIds: string[]) => void;
  markReviewed: (tripId: string) => void;
}

/** Telemetria simulada: 0,1 km a cada 1,5 s, como no wireframe. Será trocada pelo GPS. */
const SIMULATED_KM_PER_MS = 0.1 / 1500;

export function liveDistance(trip: ActiveTrip, now: number) {
  return trip.baseKm + Math.max(0, now - trip.measuredAt) * SIMULATED_KM_PER_MS;
}

function initialState(): State {
  const now = Date.now();
  return {
    signedIn: false,
    vehicles: VEHICLES,
    trips: TRIPS,
    activeTrip: {
      tripId: 't1',
      vehicleId: 'v2',
      startedAt: now - (2 * 60 + 14) * 60_000,
      startOdo: 42133,
      baseKm: 47.3,
      measuredAt: now,
      destination: 'Maringá Park, Maringá-PR',
    },
    alerts: ALERTS,
    reviewedTrips: [],
  };
}

function applyCheckout(s: State, input: CheckoutInput, now: number): State {
  const vehicle = s.vehicles.find((v) => v.id === input.vehicleId);
  if (!vehicle || vehicle.status !== 'available' || s.activeTrip) return s;

  const trip: Trip = {
    id: `t${now}`,
    driver: CURRENT_USER.name,
    vehicle: `${shortModel(vehicle.model)} ${vehicle.plate}`,
    date: 'Hoje',
    time: formatTime(now),
    duration: '0h 00m',
    distance: 0,
    status: 'in-progress',
    from: CURRENT_USER.branch.split(' · ')[0],
    to: input.destination,
    avgSpeed: 0,
    purpose: input.purpose,
    checkoutPhotos: input.photos,
  };
  return {
    ...s,
    vehicles: s.vehicles.map((v) =>
      v.id === vehicle.id ? { ...v, status: 'in-use', driver: CURRENT_USER.name, odo: input.startOdo } : v,
    ),
    trips: [trip, ...s.trips],
    activeTrip: {
      tripId: trip.id,
      vehicleId: vehicle.id,
      startedAt: now,
      startOdo: input.startOdo,
      baseKm: 0,
      measuredAt: now,
      destination: input.destination,
    },
  };
}

function applyCheckin(s: State, input: CheckinInput, now: number): State {
  const active = s.activeTrip;
  if (!active) return s;

  const elapsed = now - active.startedAt;
  // O hodômetro informado na devolução é a medida oficial da viagem.
  const distance = input.endOdo - active.startOdo;
  return {
    ...s,
    vehicles: s.vehicles.map((v) =>
      v.id === active.vehicleId
        ? { ...v, status: 'available', driver: undefined, odo: input.endOdo, fuel: input.fuel }
        : v,
    ),
    trips: s.trips.map((t) =>
      t.id === active.tripId
        ? {
            ...t,
            status: 'completed',
            distance,
            duration: formatElapsed(elapsed),
            avgSpeed: averageSpeed(distance, elapsed) ?? 0,
            notes: input.notes,
            checkinPhotos: input.photos,
          }
        : t,
    ),
    activeTrip: null,
  };
}

/** km/h, ou `null` nos primeiros minutos, quando a média não diz nada. */
export function averageSpeed(km: number, elapsedMs: number) {
  const hours = elapsedMs / 3_600_000;
  return hours > 0.05 ? Math.round(km / hours) : null;
}

const AppStateContext = createContext<AppStore | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(initialState);

  const signIn = useCallback(() => setState((s) => ({ ...s, signedIn: true })), []);
  const signOut = useCallback(() => setState((s) => ({ ...s, signedIn: false })), []);
  const checkout = useCallback((input: CheckoutInput) => {
    const now = Date.now();
    setState((s) => applyCheckout(s, input, now));
  }, []);
  const checkin = useCallback((input: CheckinInput) => {
    const now = Date.now();
    setState((s) => applyCheckin(s, input, now));
  }, []);
  const acknowledge = useCallback(
    (ids: string[]) => setState((s) => ({ ...s, alerts: s.alerts.filter((a) => !ids.includes(a.id)) })),
    [],
  );
  const markReviewed = useCallback(
    (id: string) => setState((s) => ({ ...s, reviewedTrips: [...new Set([...s.reviewedTrips, id])] })),
    [],
  );

  const value = useMemo(
    () => ({ ...state, signIn, signOut, checkout, checkin, acknowledge, markReviewed }),
    [state, signIn, signOut, checkout, checkin, acknowledge, markReviewed],
  );
  return <AppStateContext value={value}>{children}</AppStateContext>;
}

export function useAppState() {
  const store = use(AppStateContext);
  if (!store) throw new Error('useAppState precisa estar dentro de <AppStateProvider>');
  return store;
}
