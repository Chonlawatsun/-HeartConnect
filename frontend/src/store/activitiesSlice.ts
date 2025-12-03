// src/store/activitiesSlice.ts
import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from '@reduxjs/toolkit';
import type { Activity } from '../types/activity';
import { getActivities } from '../services/activityApi';

interface ActivitiesState {
  items: Activity[];
  loading: boolean;
  error: string | null;
}

const initialState: ActivitiesState = {
  items: [],
  loading: false,
  error: null,
};

export const fetchActivities = createAsyncThunk(
  'activities/fetchAll',
  async () => {
    const data = await getActivities();
    return data as Activity[];
  },
);

const activitiesSlice = createSlice({
  name: 'activities',
  initialState,
  reducers: {
    setActivities(state, action: PayloadAction<Activity[]>) {
      state.items = action.payload;
    },
    setActivitiesLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
    setActivitiesError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchActivities.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchActivities.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchActivities.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? 'โหลดกิจกรรมไม่สำเร็จ';
      });
  },
});

export const {
  setActivities,
  setActivitiesLoading,
  setActivitiesError,
} = activitiesSlice.actions;

export default activitiesSlice.reducer;
