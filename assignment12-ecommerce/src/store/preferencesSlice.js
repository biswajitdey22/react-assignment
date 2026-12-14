import { createSlice } from '@reduxjs/toolkit';

export const DEFAULT_PREFERENCES = {
  selectedCategory: 'ALL',
  searchQuery: '',
  sortBy: 'featured', // 'featured' | 'price-asc' | 'price-desc' | 'rating-desc' | 'title-asc'
  minRating: 0
};

const preferencesSlice = createSlice({
  name: 'preferences',
  initialState: DEFAULT_PREFERENCES,
  reducers: {
    setSelectedCategory: (state, action) => {
      state.selectedCategory = action.payload;
    },
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },
    setSortBy: (state, action) => {
      state.sortBy = action.payload;
    },
    setMinRating: (state, action) => {
      state.minRating = Number(action.payload) || 0;
    },
    resetPreferences: () => ({ ...DEFAULT_PREFERENCES })
  }
});

export const {
  setSelectedCategory,
  setSearchQuery,
  setSortBy,
  setMinRating,
  resetPreferences
} = preferencesSlice.actions;

export default preferencesSlice.reducer;
