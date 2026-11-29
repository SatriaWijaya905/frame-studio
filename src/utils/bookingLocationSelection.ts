export const SERVICE_LOCATION_OPTIONS: Record<string, readonly string[]> = {
  wisuda: ['Studio', 'Outdoor'],
  prewedding: ['Studio', 'Outdoor'],
  wedding: ['Venue pilihan Anda'],
  keluarga: ['Studio', 'Outdoor'],
  'personal-branding': ['Studio', 'Outdoor'],
  'produk-umkm': ['Studio'],
  korporat: ['Studio', 'Kantor'],
  event: ['Lokasi Acara'],
  'pas-foto': ['Studio'],
};

export type LocationWithTerms = 'Studio' | 'Outdoor';

export interface LocationSelectionState {
  selectedLocation: string;
  pendingLocation: LocationWithTerms | null;
}

export type LocationSelectionAction =
  | { type: 'request'; location: string }
  | { type: 'accept' }
  | { type: 'cancel' }
  | { type: 'reset'; location: string };

export function requiresLocationTerms(location: string): location is LocationWithTerms {
  return location === 'Studio' || location === 'Outdoor';
}

export function createLocationSelectionState(selectedLocation = ''): LocationSelectionState {
  return { selectedLocation, pendingLocation: null };
}

export function reduceLocationSelection(
  state: LocationSelectionState,
  action: LocationSelectionAction,
): LocationSelectionState {
  switch (action.type) {
    case 'request':
      if (action.location === state.selectedLocation) return state;
      if (requiresLocationTerms(action.location)) {
        return { ...state, pendingLocation: action.location };
      }
      return { selectedLocation: action.location, pendingLocation: null };
    case 'accept':
      return state.pendingLocation
        ? { selectedLocation: state.pendingLocation, pendingLocation: null }
        : state;
    case 'cancel':
      return state.pendingLocation ? { ...state, pendingLocation: null } : state;
    case 'reset':
      return createLocationSelectionState(action.location);
  }
}
