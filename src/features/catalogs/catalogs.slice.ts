import { createSlice } from "@reduxjs/toolkit";

import type { PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "@shared/redux/store";
import type { RequestStatusT } from "@shared/types/request.types";
import type { CatalogEntityT, CatalogKeyT } from "./catalogs.types";

interface CatalogBucketStateT {
  items: CatalogEntityT[];
  totalCount: number;
  status: RequestStatusT;
  error: string | null;
}

export type CatalogsStateT = Record<CatalogKeyT, CatalogBucketStateT>;

const bucket = (): CatalogBucketStateT => ({
  items: [],
  totalCount: 0,
  status: "idle",
  error: null,
});

const initialState: CatalogsStateT = {
  cities: bucket(),
  parishes: bucket(),
  documentTypes: bucket(),
  specialNeedsTypes: bucket(),
};

const catalogsSlice = createSlice({
  name: "catalogs",
  initialState,
  reducers: {
    loadPending(state, action: PayloadAction<CatalogKeyT>) {
      state[action.payload].status = "loading";
      state[action.payload].error = null;
    },
    loadSuccess(
      state,
      action: PayloadAction<{
        key: CatalogKeyT;
        items: CatalogEntityT[];
        count: number;
      }>,
    ) {
      const bucketState = state[action.payload.key];
      bucketState.items = action.payload.items;
      bucketState.totalCount = action.payload.count;
      bucketState.status = "succeeded";
    },
    loadError(
      state,
      action: PayloadAction<{ key: CatalogKeyT; error: string }>,
    ) {
      state[action.payload.key].status = "failed";
      state[action.payload.key].error = action.payload.error;
    },
    entityCreated(
      state,
      action: PayloadAction<{ key: CatalogKeyT; item: CatalogEntityT }>,
    ) {
      state[action.payload.key].items.unshift(action.payload.item);
      state[action.payload.key].totalCount += 1;
      state[action.payload.key].status = "succeeded";
    },
    entityUpdated(
      state,
      action: PayloadAction<{ key: CatalogKeyT; item: CatalogEntityT }>,
    ) {
      const items = state[action.payload.key].items;
      const idx = items.findIndex((item) => item.id === action.payload.item.id);
      if (idx !== -1) items[idx] = action.payload.item;
      state[action.payload.key].status = "succeeded";
    },
    entityDeleted(
      state,
      action: PayloadAction<{ key: CatalogKeyT; id: number }>,
    ) {
      const bucketState = state[action.payload.key];
      bucketState.items = bucketState.items.filter(
        (item) => item.id !== action.payload.id,
      );
      bucketState.totalCount = Math.max(0, bucketState.totalCount - 1);
      bucketState.status = "succeeded";
    },
    mutationError(
      state,
      action: PayloadAction<{ key: CatalogKeyT; error: string }>,
    ) {
      state[action.payload.key].status = "failed";
      state[action.payload.key].error = action.payload.error;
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
} = catalogsSlice.actions;

export const selectCatalogBucket =
  (key: CatalogKeyT) =>
  (state: RootState): CatalogBucketStateT =>
    state.catalogs[key];

export const catalogsReducer = catalogsSlice.reducer;
export default catalogsSlice.reducer;
