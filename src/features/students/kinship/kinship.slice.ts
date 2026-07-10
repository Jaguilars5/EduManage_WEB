import { createSlice } from "@reduxjs/toolkit";

import type { PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "@shared/redux/store";
import type { RequestStatusT } from "@shared/types/request.types";
import type { KinshipT } from "./kinship.types";
export interface KinshipStateT {
  kinships: KinshipT[];
  totalCount: number;
  status: RequestStatusT;
  error: string | null;
}
const initialState: KinshipStateT = {
  kinships: [],
  totalCount: 0,
  status: "idle",
  error: null,
};
const slice = createSlice({
  name: "kinship",
  initialState,
  reducers: {
    loadPending(s) {
      s.status = "loading";
      s.error = null;
    },
    loadSuccess(s, a: PayloadAction<{ items: KinshipT[]; count: number }>) {
      s.kinships = a.payload.items;
      s.totalCount = a.payload.count;
      s.status = "succeeded";
    },
    loadError(s, a: PayloadAction<string>) {
      s.status = "failed";
      s.error = a.payload;
    },
    mutationError(s, a: PayloadAction<string>) {
      s.status = "failed";
      s.error = a.payload;
    },
    clearError(s) {
      s.error = null;
    },
    setTotalCount(s, a: PayloadAction<number>) {
      s.totalCount = a.payload;
    },
  },
});
export const {
  loadPending,
  loadSuccess,
  loadError,
  mutationError,
  clearError,
  setTotalCount,
} = slice.actions;
export const selectKinships = (s: RootState): KinshipT[] =>
  s.students.kinship.kinships;
export const selectKinshipsStatus = (s: RootState): RequestStatusT =>
  s.students.kinship.status;
export const selectKinshipsError = (s: RootState): string | null =>
  s.students.kinship.error;
export const selectKinshipsTotalCount = (s: RootState): number =>
  s.students.kinship.totalCount;
export const kinshipReducer = slice.reducer;
export default slice.reducer;
