import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import api from '../../api/axios'

export const fetchGroups = createAsyncThunk('groups/fetchGroups', async () => {
  const res = await api.get('/groups')
  return res.data
})

export const createGroup = createAsyncThunk('groups/createGroup', async (name, { dispatch }) => {
  await api.post('/groups', { name })
  dispatch(fetchGroups())
})

export const updateGroup = createAsyncThunk('groups/updateGroup', async ({ id, name }, { dispatch }) => {
  await api.put(`/groups/${id}`, { name })
  dispatch(fetchGroups())
})

export const deleteGroup = createAsyncThunk('groups/deleteGroup', async (id, { dispatch }) => {
  await api.delete(`/groups/${id}`)
  dispatch(fetchGroups())
})

const groupsSlice = createSlice({
  name: 'groups',
  initialState: {
    list: [],
    loading: false,
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchGroups.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchGroups.fulfilled, (state, action) => {
        state.loading = false
        state.list = action.payload
      })
      .addCase(fetchGroups.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message
      })
  }
})

export default groupsSlice.reducer