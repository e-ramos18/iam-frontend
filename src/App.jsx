import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import PrivateRoute from './components/PrivateRoute'

import './App.css'

import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { setCredentials } from './features/auth/authSlice'
import api from './api/axios'

import Users from './pages/Users'
import Roles from './pages/Roles'
import Groups from './pages/Groups'
// import Permissions from './pages/Permissions'
import Modules from './pages/Modules'
import RolePermissions from './pages/RolePermissions'

function App() {
  const dispatch = useDispatch()

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      api.get('/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      }).then((res) => {
        const user = res.data;
        api.get(`/users/${user.id}/permissions`, {
          headers: { Authorization: `Bearer ${token}` },
        }).then((permRes) => {
          dispatch(setCredentials({
            user,
            token,
            permissions: permRes.data.permissions,
          }));
        });
      }).catch((err) => {
        console.error('Auth load error:', err);
        localStorage.removeItem('token');
      });
    }
  }, [dispatch]);

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/users" element={<PrivateRoute><Users /></PrivateRoute>} />
        <Route path="/roles" element={<PrivateRoute><Roles /></PrivateRoute>} />
        <Route path="/groups" element={<PrivateRoute><Groups /></PrivateRoute>} />
        <Route path="/permissions" element={<PrivateRoute><RolePermissions /></PrivateRoute>} />
        <Route path="/modules" element={<PrivateRoute><Modules /></PrivateRoute>} />
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        />
      </Routes>
    </Router>
  )
}

export default App