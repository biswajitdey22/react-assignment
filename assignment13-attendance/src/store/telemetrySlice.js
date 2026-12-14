import { createSlice } from '@reduxjs/toolkit';

const telemetrySlice = createSlice({
  name: 'telemetry',
  initialState: {
    logs: []
  },
  reducers: {
    pushActionLog: (state, action) => {
      state.logs.unshift(action.payload);
      if (state.logs.length > 45) {
        state.logs.length = 45;
      }
    },
    clearActionLogs: (state) => {
      state.logs = [];
    }
  }
});

export const { pushActionLog, clearActionLogs } = telemetrySlice.actions;
export default telemetrySlice.reducer;
