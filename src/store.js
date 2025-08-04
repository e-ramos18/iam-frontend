import { configureStore } from '@reduxjs/toolkit'
import authReducer from './features/auth/authSlice'
import rolesReducer from './features/roles/rolesSlice'
import groupsReducer from './features/groups/groupsSlice'
import modulesReducer from './features/modules/modulesSlice';

const store = configureStore({
  reducer: {
    auth: authReducer,
    roles: rolesReducer,
    groups: groupsReducer,
    modules: modulesReducer,
  },
})

export default store