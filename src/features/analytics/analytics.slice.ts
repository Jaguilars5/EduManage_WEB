import { createSlice } from "@reduxjs/toolkit";

import type { PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "@shared/redux/store";
import type { RequestStatusT } from "@shared/types/request.types";
import type {
  DirectorDashboardResponseT,
  TeacherDashboardResponseT,
} from "./analytics.types";

export interface AnalyticsStateT {
  directorDashboard: DirectorDashboardResponseT | null;
  teacherDashboard: TeacherDashboardResponseT | null;
  status: RequestStatusT;
  error: string | null;
}

const initialState: AnalyticsStateT = {
  directorDashboard: null,
  teacherDashboard: null,
  status: "idle",
  error: null,
};

const analyticsSlice = createSlice({
  name: "analytics",
  initialState,
  reducers: {
    loadPending(state) {
      state.status = "loading";
      state.error = null;
    },
    loadError(state, action: PayloadAction<string>) {
      state.status = "failed";
      state.error = action.payload;
    },
    directorDashboardLoaded(
      state,
      action: PayloadAction<DirectorDashboardResponseT>,
    ) {
      state.directorDashboard = action.payload;
      state.status = "succeeded";
    },
    teacherDashboardLoaded(
      state,
      action: PayloadAction<TeacherDashboardResponseT>,
    ) {
      state.teacherDashboard = action.payload;
      state.status = "succeeded";
    },
    clearAnalyticsError(state) {
      state.error = null;
    },
    resetAnalyticsState() {
      return initialState;
    },
  },
});

export const {
  loadPending,
  loadError,
  directorDashboardLoaded,
  teacherDashboardLoaded,
  clearAnalyticsError,
  resetAnalyticsState,
} = analyticsSlice.actions;

export const selectDirectorDashboard = (
  state: RootState,
): DirectorDashboardResponseT | null =>
  state.analytics.dashboard.directorDashboard;

export const selectTeacherDashboard = (
  state: RootState,
): TeacherDashboardResponseT | null =>
  state.analytics.dashboard.teacherDashboard;

export const selectAnalyticsStatus = (state: RootState): RequestStatusT =>
  state.analytics.dashboard.status;

export const selectAnalyticsError = (state: RootState): string | null =>
  state.analytics.dashboard.error;

export const analyticsReducer = analyticsSlice.reducer;
export default analyticsSlice.reducer;
