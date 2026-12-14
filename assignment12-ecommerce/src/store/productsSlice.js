import {
  createSlice,
  createAsyncThunk,
  createEntityAdapter
} from '@reduxjs/toolkit';

export const FAKE_STORE_API_BASE = 'https://fakestoreapi.com';

// Normalized product entity adapter
export const productsAdapter = createEntityAdapter({
  selectId: (product) => product.id
});

export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch(`${FAKE_STORE_API_BASE}/products`);
      if (!response.ok) {
        return rejectWithValue(`Failed to fetch products (HTTP ${response.status})`);
      }
      const data = await response.json();
      if (!Array.isArray(data)) {
        return rejectWithValue('Unexpected API payload format from Fake Store API.');
      }
      return data;
    } catch (err) {
      return rejectWithValue(
        err.message || 'Network error while connecting to Fake Store REST API.'
      );
    }
  }
);

export const fetchCategories = createAsyncThunk(
  'products/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch(`${FAKE_STORE_API_BASE}/products/categories`);
      if (!response.ok) {
        return rejectWithValue(`Failed to fetch categories (HTTP ${response.status})`);
      }
      const data = await response.json();
      return Array.isArray(data) ? data : [];
    } catch (err) {
      return rejectWithValue(err.message || 'Unable to load product categories.');
    }
  }
);

export const fetchProductById = createAsyncThunk(
  'products/fetchProductById',
  async (productId, { rejectWithValue }) => {
    try {
      const response = await fetch(`${FAKE_STORE_API_BASE}/products/${productId}`);
      if (!response.ok) {
        return rejectWithValue(`Product #${productId} could not be retrieved.`);
      }
      const text = await response.text();
      if (!text) {
        return rejectWithValue(`Product #${productId} was not found.`);
      }
      return JSON.parse(text);
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to load product details.');
    }
  }
);

const initialState = productsAdapter.getInitialState({
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
  categories: [],
  categoriesStatus: 'idle',
  detailStatus: 'idle',
  detailError: null
});

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    clearProductsError: (state) => {
      state.error = null;
      state.detailError = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // fetchProducts lifecycle
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        productsAdapter.setAll(state, action.payload);
        // Derive unique categories automatically if categories haven't loaded yet
        if (state.categories.length === 0) {
          const unique = Array.from(
            new Set(action.payload.map((p) => p.category).filter(Boolean))
          );
          state.categories = unique;
        }
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.error =
          action.payload || action.error?.message || 'Failed to load catalog.';
      })
      // fetchCategories lifecycle
      .addCase(fetchCategories.pending, (state) => {
        state.categoriesStatus = 'loading';
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categoriesStatus = 'succeeded';
        if (action.payload.length > 0) {
          state.categories = action.payload;
        }
      })
      .addCase(fetchCategories.rejected, (state) => {
        state.categoriesStatus = 'failed';
      })
      // fetchProductById lifecycle
      .addCase(fetchProductById.pending, (state) => {
        state.detailStatus = 'loading';
        state.detailError = null;
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.detailStatus = 'succeeded';
        productsAdapter.upsertOne(state, action.payload);
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.detailStatus = 'failed';
        state.detailError =
          action.payload || action.error?.message || 'Product details failed to load.';
      });
  }
});

export const { clearProductsError } = productsSlice.actions;

export const {
  selectAll: selectAllProducts,
  selectById: selectProductById,
  selectIds: selectProductIds,
  selectEntities: selectProductEntities,
  selectTotal: selectTotalProducts
} = productsAdapter.getSelectors((state) => state.products);

export default productsSlice.reducer;
