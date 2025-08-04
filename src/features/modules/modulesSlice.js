import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios'

export const fetchModules = createAsyncThunk('modules/fetchModules', async () => {
  const res = await api.get('/modules');
  return res.data;
});

export const createModule = createAsyncThunk('modules/createModule', async (name) => {
  const res = await api.post('/modules', { name });
  return { id: res.data.id, name };
});

export const updateModule = createAsyncThunk('modules/updateModule', async ({ id, name }) => {
  await api.put(`/modules/${id}`, { name });
  return { id, name };
});

export const deleteModule = createAsyncThunk('modules/deleteModule', async (id) => {
  await api.delete(`/modules/${id}`);
  return id;
});

const modulesSlice = createSlice({
  name: 'modules',
  initialState: {
    list: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchModules.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchModules.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchModules.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(createModule.fulfilled, (state, action) => {
        state.list.push(action.payload);
      })
      .addCase(updateModule.fulfilled, (state, action) => {
        const index = state.list.findIndex(m => m.id === action.payload.id);
        if (index !== -1) state.list[index] = action.payload;
      })
      .addCase(deleteModule.fulfilled, (state, action) => {
        state.list = state.list.filter(m => m.id !== action.payload);
      });
  },
});

export default modulesSlice.reducer;