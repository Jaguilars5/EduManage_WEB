import { createSlice } from "@reduxjs/toolkit";

import type { PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "@shared/redux/store";
import type { RequestStatusT } from "@shared/types/request.types";
import type { TeacherT } from "./teachers.types";

export interface TeacherStateT {
  teachers: TeacherT[];
  status: RequestStatusT;
  error: string | null;
}

const initialState: TeacherStateT = {
  teachers: [],
  status: "idle",
  error: null,
};

const teacherSlice = createSlice({
  name: "teachers",
  initialState,
  reducers: {
    loadPending(state) {
      state.status = "loading";
      state.error = null;
    },
    loadSuccess(state, action: PayloadAction<TeacherT[]>) {
      state.teachers = action.payload;
      state.status = "succeeded";
    },
    loadError(state, action: PayloadAction<string>) {
      state.status = "failed";
      state.error = action.payload;
    },
    entityCreated(state, action: PayloadAction<TeacherT>) {
      state.teachers.unshift(action.payload);
      state.status = "succeeded";
    },
    entityUpdated(state, action: PayloadAction<TeacherT>) {
      const index = state.teachers.findIndex(
        (item) => item.id === action.payload.id,
      );
      if (index !== -1) state.teachers[index] = action.payload;
      state.status = "succeeded";
    },
    entityDeleted(state, action: PayloadAction<number>) {
      state.teachers = state.teachers.filter(
        (item) => item.id !== action.payload,
      );
      state.status = "succeeded";
    },
    mutationError(state, action: PayloadAction<string>) {
      state.status = "failed";
      state.error = action.payload;
    },
    clearTeacherError(state) {
      state.error = null;
    },
  },
});

export const {
  loadPending,
  loadSuccess,
  loadError,
  entityCreated,
  entityUpdated,
  entityDeleted,
  mutationError,
  clearTeacherError,
} = teacherSlice.actions;

export const selectTeachers = (state: RootState): TeacherT[] =>
  state.academic.teachers.teachers;

export const selectTeachersStatus = (state: RootState): RequestStatusT =>
  state.academic.teachers.status;

export const selectTeachersError = (state: RootState): string | null =>
  state.academic.teachers.error;

export const teacherReducer = teacherSlice.reducer;
export default teacherSlice.reducer;
