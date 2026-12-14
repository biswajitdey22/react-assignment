import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export const INITIAL_AUTH_STATE = {
  user: null,
  token: null,
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null
};

export const loginUserAsync = createAsyncThunk(
  'auth/loginUserAsync',
  async ({ username, password }, { rejectWithValue }) => {
    const cleanUser = String(username || '').trim();
    const cleanPass = String(password || '');

    await new Promise((resolve) => setTimeout(resolve, 350));

    if (!cleanUser) {
      return rejectWithValue('Username or email is required.');
    }
    if (cleanPass.length < 4) {
      return rejectWithValue('Password must be at least 4 characters.');
    }

    const issuedAt = Math.floor(Date.now() / 1000);
    const payload = {
      sub: cleanUser,
      iat: issuedAt,
      exp: issuedAt + 86400
    };
    const encodedToken = `rtk_sim_${btoa(JSON.stringify(payload))}`;

    return {
      user: {
        username: cleanUser,
        loggedInAt: new Date().toISOString()
      },
      token: encodedToken
    };
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState: INITIAL_AUTH_STATE,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.status = 'idle';
      state.error = null;
    },
    clearAuthError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUserAsync.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loginUserAsync.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.error = null;
      })
      .addCase(loginUserAsync.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error?.message || 'Sign-in failed.';
      });
  }
});

export const { logout, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
