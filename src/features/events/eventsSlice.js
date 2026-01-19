import { createSlice } from '@reduxjs/toolkit';

export const sampleEvents = [
  {
    id: 'event-01',
    title: 'Poranny trening biegowy',
    category: 'Bieganie',
    city: 'Warszawa',
    date: '2025-12-02T09:00:00Z',
    slots: 25,
    booked: 8,
    surface: 'Park Skaryszewski',
    image: 'https://images.unsplash.com/photo-1504593811423-6dd665756598?auto=format&fit=crop&w=800&q=60',
    gallery: [
      'https://images.unsplash.com/photo-1504593811423-6dd665756598?auto=format&fit=crop&w=800&q=60',
      'https://images.unsplash.com/photo-1526404070895-9c9f03d0d9d4?auto=format&fit=crop&w=900&q=60',
    ],
    description:
      'Lekki trening biegowy przeznaczony dla początkujących i średniozaawansowanych.',
  },
  {
    id: 'event-02',
    title: 'Zajęcia wspinaczkowe Indoor',
    category: 'Wspinaczka',
    city: 'Kraków',
    date: '2025-12-05T18:30:00Z',
    slots: 12,
    booked: 9,
    surface: 'ClimbHall',
    image: 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=800&q=60',
    gallery: [
      'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=800&q=60',
      'https://images.unsplash.com/photo-1507537297725-24a1c029d3ca?auto=format&fit=crop&w=900&q=60',
    ],
    description:
      'Techniczne zajęcia ze wspinaczki z instruktorem, możliwość wypożyczenia sprzętu.',
  },
  {
    id: 'event-03',
    title: 'Joga Sunset',
    category: 'Joga',
    city: 'Gdańsk',
    date: '2025-12-08T19:00:00Z',
    slots: 20,
    booked: 5,
    surface: 'Plaża Jelitkowo',
    image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=800&q=60',
    gallery: [
      'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=800&q=60',
      'https://images.unsplash.com/photo-1558993261-0f21a7a5d7d7?auto=format&fit=crop&w=900&q=60',
    ],
    description:
      'Relaksujące sekwencje, medytacja i oddech w świetle zachodzącego słońca.',
  },
];

const initialState = {
  list: sampleEvents,
  selectedEventId: sampleEvents[0].id,
  filter: 'all',
};

const eventsSlice = createSlice({
  name: 'events',
  initialState,
  reducers: {
    selectEvent(state, action) {
      state.selectedEventId = action.payload;
    },
    setFilter(state, action) {
      state.filter = action.payload;
    },
    addEvent(state, action) {
      state.list.push(action.payload);
    },
  },
});

export const { selectEvent, setFilter, addEvent } = eventsSlice.actions;
export default eventsSlice.reducer;

