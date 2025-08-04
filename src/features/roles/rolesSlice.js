import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../api/axios'

export const fetchRoles = createAsyncThunk('roles/fetch', async () => {
  const res = await api.get('/roles')
  return res.data
})

export const createRole = createAsyncThunk('roles/create', async (name) => {
  const res = await api.post('/roles', { name })
  return { id: res.data.id, name }
})

export const updateRole = createAsyncThunk('roles/update', async ({ id, name }) => {
  await api.put(`/roles/${id}`, { name })
  return { id, name }
})

export const deleteRole = createAsyncThunk('roles/delete', async (id) => {
  await api.delete(`/roles/${id}`)
  return id
})

const rolesSlice = createSlice({
  name: 'roles',
  initialState: { list: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchRoles.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchRoles.fulfilled, (state, action) => {
        state.loading = false
        state.list = action.payload
      })
      .addCase(fetchRoles.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message
      })
      .addCase(createRole.fulfilled, (state, action) => {
        state.list.push(action.payload)
      })
      .addCase(updateRole.fulfilled, (state, action) => {
        const index = state.list.findIndex((r) => r.id === action.payload.id)
        if (index !== -1) state.list[index] = action.payload
      })
      .addCase(deleteRole.fulfilled, (state, action) => {
        state.list = state.list.filter((r) => r.id !== action.payload)
      })
  }
})

export default rolesSlice.reducer