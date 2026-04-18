import { create } from 'zustand';

type Coords = { latitude: number; longitude: number };

type AppState = {
  userLocation: Coords | null;
  locationPermission: 'unknown' | 'granted' | 'denied';
  savedVenueIds: number[];
  setUserLocation: (coords: Coords | null) => void;
  setLocationPermission: (status: AppState['locationPermission']) => void;
  toggleSaved: (venueId: number) => void;
};

export const useAppStore = create<AppState>((set) => ({
  userLocation: null,
  locationPermission: 'unknown',
  savedVenueIds: [],
  setUserLocation: (userLocation) => set({ userLocation }),
  setLocationPermission: (locationPermission) => set({ locationPermission }),
  toggleSaved: (venueId) =>
    set((state) => ({
      savedVenueIds: state.savedVenueIds.includes(venueId)
        ? state.savedVenueIds.filter((id) => id !== venueId)
        : [...state.savedVenueIds, venueId],
    })),
}));
