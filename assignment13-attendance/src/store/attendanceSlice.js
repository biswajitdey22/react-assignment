import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { API_BASE_URL } from '../constants';
import { removeStudent, deleteStudentAsync } from './studentsSlice';
import { removeSubject, deleteSubjectAsync } from './subjectsSlice';

export const buildAttendanceId = (studentId, subjectCode, date) =>
  `${String(studentId).trim().toUpperCase()}__${String(subjectCode)
    .trim()
    .toUpperCase()}__${String(date).trim()}`;

export const fetchAttendanceAsync = createAsyncThunk(
  'attendance/fetchAttendanceAsync',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/attendance`);
      if (!response.ok) {
        return rejectWithValue(
          `Failed to fetch attendance records (HTTP ${response.status})`
        );
      }
      const data = await response.json();
      return Array.isArray(data) ? data : [];
    } catch (err) {
      return rejectWithValue(
        err.message || `Cannot reach API at ${API_BASE_URL}/attendance.`
      );
    }
  }
);

/**
 * Saves or updates a batch of attendance entries via REST API while preventing duplicates
 */
export const saveAttendanceBatchAsync = createAsyncThunk(
  'attendance/saveAttendanceBatchAsync',
  async (entries, { getState, rejectWithValue }) => {
    if (!Array.isArray(entries) || entries.length === 0) {
      return rejectWithValue('No attendance entries provided to save.');
    }

    const existingMap = new Map(
      getState().attendance.records.map((rec) => [rec.id, rec])
    );

    // Deduplicate incoming batch by composite (studentId, subjectCode, date)
    const normalizedByCompositeId = new Map();
    const now = new Date().toISOString();

    entries.forEach((entry) => {
      const compositeId = buildAttendanceId(
        entry.studentId,
        entry.subjectCode,
        entry.date
      );
      const prev = existingMap.get(compositeId);
      normalizedByCompositeId.set(compositeId, {
        id: compositeId,
        studentId: entry.studentId.trim().toUpperCase(),
        subjectCode: entry.subjectCode.trim().toUpperCase(),
        date: entry.date,
        semester: entry.semester,
        section: entry.section,
        status: entry.status,
        markedAt: prev?.markedAt || now,
        updatedAt: now,
        wasUpdated: Boolean(prev)
      });
    });

    const uniqueBatch = Array.from(normalizedByCompositeId.values());

    const results = [];
    for (const record of uniqueBatch) {
      const isExisting = existingMap.has(record.id);
      const url = isExisting
        ? `${API_BASE_URL}/attendance/${encodeURIComponent(record.id)}`
        : `${API_BASE_URL}/attendance`;
      const method = isExisting ? 'PUT' : 'POST';

      try {
        const res = await fetch(url, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(record)
        });
        if (!res.ok) {
          // If PUT returned 404 (local record wasn't on server yet), fallback to POST
          if (isExisting && res.status === 404) {
            const postRes = await fetch(`${API_BASE_URL}/attendance`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(record)
            });
            if (!postRes.ok) {
              return rejectWithValue(
                `Failed saving attendance (HTTP ${postRes.status})`
              );
            }
            results.push(await postRes.json());
          } else {
            return rejectWithValue(`Failed saving attendance (HTTP ${res.status})`);
          }
        } else {
          results.push(await res.json());
        }
      } catch {
        // Offline local fallback so state persistence still works cleanly
        results.push(record);
      }
    }

    return results;
  }
);

export const INITIAL_ATTENDANCE_STATE = {
  records: [], // Zero fake attendance entries
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  saveStatus: 'idle', // 'idle' | 'saving' | 'succeeded' | 'failed'
  error: null,
  duplicateNotice: null
};

const upsertSingleRecord = (recordsArray, payload) => {
  const compositeId = buildAttendanceId(
    payload.studentId,
    payload.subjectCode,
    payload.date
  );
  const now = new Date().toISOString();
  const existingIndex = recordsArray.findIndex(
    (r) =>
      r.id === compositeId ||
      (r.studentId.toUpperCase() === payload.studentId.trim().toUpperCase() &&
        r.subjectCode.toUpperCase() === payload.subjectCode.trim().toUpperCase() &&
        r.date === payload.date)
  );

  if (existingIndex !== -1) {
    recordsArray[existingIndex] = {
      ...recordsArray[existingIndex],
      id: compositeId,
      status: payload.status,
      semester: payload.semester || recordsArray[existingIndex].semester,
      section: payload.section || recordsArray[existingIndex].section,
      updatedAt: now
    };
    return { updated: true, compositeId };
  }

  recordsArray.push({
    id: compositeId,
    studentId: payload.studentId.trim().toUpperCase(),
    subjectCode: payload.subjectCode.trim().toUpperCase(),
    date: payload.date,
    semester: payload.semester || '',
    section: payload.section || '',
    status: payload.status,
    markedAt: now,
    updatedAt: now
  });
  return { updated: false, compositeId };
};

const attendanceSlice = createSlice({
  name: 'attendance',
  initialState: INITIAL_ATTENDANCE_STATE,
  reducers: {
    /**
     * Strict add-only reducer that rejects duplicate (studentId, subjectCode, date) entries
     */
    addAttendanceEntry: (state, action) => {
      const { studentId, subjectCode, date } = action.payload;
      const compositeId = buildAttendanceId(studentId, subjectCode, date);
      const duplicate = state.records.some((r) => r.id === compositeId);

      if (duplicate) {
        state.duplicateNotice = `Duplicate attendance prevented for student ${studentId.toUpperCase()} in ${subjectCode.toUpperCase()} on ${date}. Use update instead.`;
        return;
      }

      upsertSingleRecord(state.records, action.payload);
      state.duplicateNotice = null;
    },

    /**
     * Marks new attendance or updates existing entry in place without creating duplicates
     */
    markOrUpdateAttendance: (state, action) => {
      const outcome = upsertSingleRecord(state.records, action.payload);
      if (outcome.updated) {
        state.duplicateNotice = `Updated existing record (${outcome.compositeId}) — duplicate entry prevented.`;
      } else {
        state.duplicateNotice = null;
      }
    },

    clearDuplicateNotice: (state) => {
      state.duplicateNotice = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAttendanceAsync.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchAttendanceAsync.fulfilled, (state, action) => {
        state.status = 'succeeded';
        // Deduplicate by composite key on load
        const deduped = new Map();
        action.payload.forEach((rec) => {
          const cid =
            rec.id || buildAttendanceId(rec.studentId, rec.subjectCode, rec.date);
          deduped.set(cid, { ...rec, id: cid });
        });
        state.records = Array.from(deduped.values());
      })
      .addCase(fetchAttendanceAsync.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error?.message;
      })
      .addCase(saveAttendanceBatchAsync.pending, (state) => {
        state.saveStatus = 'saving';
        state.error = null;
      })
      .addCase(saveAttendanceBatchAsync.fulfilled, (state, action) => {
        state.saveStatus = 'succeeded';
        let updatedCount = 0;
        action.payload.forEach((savedRec) => {
          const outcome = upsertSingleRecord(state.records, savedRec);
          if (outcome.updated) updatedCount += 1;
        });
        state.duplicateNotice =
          updatedCount > 0
            ? `Updated ${updatedCount} existing attendance record(s) in place (duplicate entries prevented).`
            : null;
      })
      .addCase(saveAttendanceBatchAsync.rejected, (state, action) => {
        state.saveStatus = 'failed';
        state.error = action.payload || action.error?.message;
      })
      // Clean up orphaned attendance records when a student or subject is deleted
      .addCase(removeStudent, (state, action) => {
        state.records = state.records.filter((r) => r.studentId !== action.payload);
      })
      .addCase(deleteStudentAsync.fulfilled, (state, action) => {
        state.records = state.records.filter((r) => r.studentId !== action.payload);
      })
      .addCase(removeSubject, (state, action) => {
        state.records = state.records.filter(
          (r) => r.subjectCode !== action.payload
        );
      })
      .addCase(deleteSubjectAsync.fulfilled, (state, action) => {
        state.records = state.records.filter(
          (r) => r.subjectCode !== action.payload
        );
      });
  }
});

export const {
  addAttendanceEntry,
  markOrUpdateAttendance,
  clearDuplicateNotice
} = attendanceSlice.actions;

export default attendanceSlice.reducer;
