import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { API_BASE_URL } from '../constants';

export const fetchSubjectsAsync = createAsyncThunk(
  'subjects/fetchSubjectsAsync',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/subjects`);
      if (!response.ok) {
        return rejectWithValue(`Failed to fetch subjects (HTTP ${response.status})`);
      }
      const data = await response.json();
      return Array.isArray(data) ? data : [];
    } catch (err) {
      return rejectWithValue(
        err.message || `Cannot reach API at ${API_BASE_URL}/subjects.`
      );
    }
  }
);

export const createSubjectAsync = createAsyncThunk(
  'subjects/createSubjectAsync',
  async (subjectPayload, { getState, rejectWithValue }) => {
    const code = subjectPayload.code.trim().toUpperCase();
    const exists = getState().subjects.list.some(
      (sub) => sub.code.toUpperCase() === code
    );
    if (exists) {
      return rejectWithValue(`Subject code "${code}" already exists.`);
    }

    const newSubject = {
      id: code,
      code,
      name: subjectPayload.name.trim(),
      department: subjectPayload.department,
      semester: subjectPayload.semester
    };

    try {
      const response = await fetch(`${API_BASE_URL}/subjects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSubject)
      });
      if (!response.ok) {
        return rejectWithValue(`Failed to save subject (HTTP ${response.status})`);
      }
      return await response.json();
    } catch {
      return newSubject;
    }
  }
);

export const deleteSubjectAsync = createAsyncThunk(
  'subjects/deleteSubjectAsync',
  async (subjectCode) => {
    try {
      await fetch(`${API_BASE_URL}/subjects/${encodeURIComponent(subjectCode)}`, {
        method: 'DELETE'
      });
    } catch {
      // Allow local removal when offline
    }
    return subjectCode;
  }
);

export const INITIAL_SUBJECTS_STATE = {
  list: [], // Zero fake subjects - user adds real subjects
  status: 'idle',
  error: null
};

const subjectsSlice = createSlice({
  name: 'subjects',
  initialState: INITIAL_SUBJECTS_STATE,
  reducers: {
    addSubject: (state, action) => {
      const code = action.payload.code.trim().toUpperCase();
      if (state.list.some((s) => s.code.toUpperCase() === code)) {
        state.error = `Subject code "${code}" already exists.`;
        return;
      }
      state.list.push({
        id: code,
        code,
        name: action.payload.name.trim(),
        department: action.payload.department,
        semester: action.payload.semester
      });
      state.error = null;
    },
    removeSubject: (state, action) => {
      state.list = state.list.filter((s) => s.code !== action.payload);
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSubjectsAsync.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchSubjectsAsync.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.list = action.payload;
        state.error = null;
      })
      .addCase(fetchSubjectsAsync.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error?.message;
      })
      .addCase(createSubjectAsync.fulfilled, (state, action) => {
        if (!state.list.some((s) => s.code === action.payload.code)) {
          state.list.push(action.payload);
        }
        state.error = null;
      })
      .addCase(createSubjectAsync.rejected, (state, action) => {
        state.error = action.payload || action.error?.message;
      })
      .addCase(deleteSubjectAsync.fulfilled, (state, action) => {
        state.list = state.list.filter((s) => s.code !== action.payload);
      });
  }
});

export const { addSubject, removeSubject } = subjectsSlice.actions;
export default subjectsSlice.reducer;
