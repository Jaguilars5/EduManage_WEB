import { createSlice } from "@reduxjs/toolkit";

import type { PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "@shared/redux/store";
import type { RequestStatusT } from "@shared/types/request.types";
import type { EarlyAlertT } from "./early-alerts.types";

export interface EarlyAlertStateT {
  items: EarlyAlertT[];
  status: RequestStatusT;
  error: string | null;
  refreshVersion: number;
}

const initialState: EarlyAlertStateT = {
  items: [],
  status: "idle",
  error: null,
  refreshVersion: 0,
};

const earlyAlertSlice = createSlice({
  name: "earlyAlerts",
  initialState,
  reducers: {
    loadPending(state) {
      state.status = "loading";
      state.error = null;
    },
    loadSuccess(state, action: PayloadAction<EarlyAlertT[]>) {
      state.items = action.payload;
      state.status = "succeeded";
    },
    loadError(state, action: PayloadAction<string>) {
      state.status = "failed";
      state.error = action.payload;
    },
    entityUpdated(state, action: PayloadAction<EarlyAlertT>) {
      const idx = state.items.findIndex((p) => p.id === action.payload.id);
      if (idx !== -1) state.items[idx] = action.payload;
      state.status = "succeeded";
    },
    entityDeleted(state, action: PayloadAction<number>) {
      state.items = state.items.filter((p) => p.id !== action.payload);
      state.status = "succeeded";
    },
    mutationError(state, action: PayloadAction<string>) {
      state.status = "failed";
      state.error = action.payload;
    },
    clearEarlyAlertError(state) {
      state.error = null;
    },
    setEarlyAlertsGenerated(state) {
      state.refreshVersion += 1;
    },
  },
});

export const {
  loadPending,
  loadSuccess,
  loadError,
  entityUpdated,
  entityDeleted,
  mutationError,
  clearEarlyAlertError,
  setEarlyAlertsGenerated,
} = earlyAlertSlice.actions;

export const selectItems = (state: RootState): EarlyAlertT[] =>
  state.analytics.earlyAlerts.items;
export const selectStatus = (state: RootState): RequestStatusT =>
  state.analytics.earlyAlerts.status;
export const selectError = (state: RootState): string | null =>
  state.analytics.earlyAlerts.error;
export const selectRefreshVersion = (state: RootState): number =>
  state.analytics.earlyAlerts.refreshVersion;

export const earlyAlertReducer = earlyAlertSlice.reducer;
export default earlyAlertSlice.reducer;
