import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { API_BASE_URL } from '../constants';

export const fetchStudentsAsync = createAsyncThunk(
  'students/fetchStudentsAsync',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/students`);
      if (!response.ok) {
        return rejectWithValue(`Failed to fetch students (HTTP ${response.status})`);
      }
      const data = await response.json();
      return Array.isArray(data) ? data : [];
    } catch (err) {
      return rejectWithValue(
        err.message || `Cannot reach API at ${API_BASE_URL}/students.`
      );
    }
  }
);

export const createStudentAsync = createAsyncThunk(
  'students/createStudentAsync',
  async (studentPayload, { getState, rejectWithValue }) => {
    const normalizedId = studentPayload.studentId.trim().toUpperCase();
    const existing = getState().students.list.find(
      (s) => s.studentId.toUpperCase() === normalizedId
    );
    if (existing) {
      return rejectWithValue(`Student ID "${normalizedId}" is already registered.`);
    }

    const record = {
      id: normalizedId,
      studentId: normalizedId,
      name: studentPayload.name.trim(),
      department: studentPayload.department,
      semester: studentPayload.semester,
      section: studentPayload.section,
      email: studentPayload.email.trim(),
      createdAt: new Date().toISOString()
    };

    try {
      const response = await fetch(`${API_BASE_URL}/students`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record)
      });
      if (!response.ok) {
        return rejectWithValue(`API failed to save student (HTTP ${response.status})`);
      }
      return await response.json();
    } catch {
      // If REST server is offline, still allow local Redux + localStorage persistence
      return record;
    }
  }
);

export const updateStudentAsync = createAsyncThunk(
  'students/updateStudentAsync',
  async (studentPayload, { rejectWithValue }) => {
    const normalizedId = studentPayload.studentId.trim().toUpperCase();
    const updated = {
      ...studentPayload,
      id: studentPayload.id || normalizedId,
      studentId: normalizedId,
      name: studentPayload.name.trim(),
      email: studentPayload.email.trim(),
      updatedAt: new Date().toISOString()
    };

    try {
      const response = await fetch(
        `${API_BASE_URL}/students/${encodeURIComponent(updated.id)}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updated)
        }
      );
      if (!response.ok) {
        return rejectWithValue(`API failed to update student (HTTP ${response.status})`);
      }
      return await response.json();
    } catch {
      return updated;
    }
  }
);

export const deleteStudentAsync = createAsyncThunk(
  'students/deleteStudentAsync',
  async (studentRecord, { rejectWithValue }) => {
    const recordId = studentRecord.id || studentRecord.studentId;
    try {
      const response = await fetch(
        `${API_BASE_URL}/students/${encodeURIComponent(recordId)}`,
        { method: 'DELETE' }
      );
      if (!response.ok && response.status !== 404) {
        return rejectWithValue(`API failed to delete student (HTTP ${response.status})`);
      }
      return studentRecord.studentId;
    } catch {
      return studentRecord.studentId;
    }
  }
);

export const INITIAL_STUDENTS_STATE = {
  list: [], // Zero fake data - starts clean
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null
};

const studentsSlice = createSlice({
  name: 'students',
  initialState: INITIAL_STUDENTS_STATE,
  reducers: {
    addStudent: (state, action) => {
      const normalizedId = action.payload.studentId.trim().toUpperCase();
      const duplicate = state.list.some(
        (s) => s.studentId.toUpperCase() === normalizedId
      );
      if (duplicate) {
        state.error = `Student ID "${normalizedId}" already exists.`;
        return;
      }
      state.list.push({
        id: normalizedId,
        studentId: normalizedId,
        name: action.payload.name.trim(),
        department: action.payload.department,
        semester: action.payload.semester,
        section: action.payload.section,
        email: action.payload.email.trim(),
        createdAt: new Date().toISOString()
      });
      state.error = null;
    },
    editStudent: (state, action) => {
      const idx = state.list.findIndex(
        (s) => s.studentId === action.payload.studentId || s.id === action.payload.id
      );
      if (idx !== -1) {
        state.list[idx] = {
          ...state.list[idx],
          ...action.payload,
          name: action.payload.name.trim(),
          email: action.payload.email.trim()
        };
      }
    },
    removeStudent: (state, action) => {
      const targetId = action.payload;
      state.list = state.list.filter(
        (s) => s.studentId !== targetId && s.id !== targetId
      );
    },
    clearStudentsError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStudentsAsync.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchStudentsAsync.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.list = action.payload;
        state.error = null;
      })
      .addCase(fetchStudentsAsync.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error?.message || 'API error';
      })
      .addCase(createStudentAsync.pending, (state) => {
        state.error = null;
      })
      .addCase(createStudentAsync.fulfilled, (state, action) => {
        const exists = state.list.some(
          (s) => s.studentId === action.payload.studentId
        );
        if (!exists) {
          state.list.push(action.payload);
        }
      })
      .addCase(createStudentAsync.rejected, (state, action) => {
        state.error = action.payload || action.error?.message;
      })
      .addCase(updateStudentAsync.fulfilled, (state, action) => {
        const idx = state.list.findIndex(
          (s) =>
            s.studentId === action.payload.studentId || s.id === action.payload.id
        );
        if (idx !== -1) {
          state.list[idx] = action.payload;
        }
      })
      .addCase(deleteStudentAsync.fulfilled, (state, action) => {
        state.list = state.list.filter((s) => s.studentId !== action.payload);
      });
  }
});

export const {
  addStudent,
  editStudent,
  removeStudent,
  clearStudentsError
} = studentsSlice.actions;

export default studentsSlice.reducer;
