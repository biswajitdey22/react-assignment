import { createSlice } from '@reduxjs/toolkit';

const telemetrySlice = createSlice({
  name: 'telemetry',
  initialState: {
    events: []
  },
  reducers: {
    recordTelemetryEvent: (state, action) => {
      state.events.unshift(action.payload);
      if (state.events.length > 40) {
        state.events.length = 40;
      }
    },
    clearTelemetryEvents: (state) => {
      state.events = [];
    }
  }
});

export const { recordTelemetryEvent, clearTelemetryEvents } = telemetrySlice.actions;
export default telemetrySlice.reducer;
