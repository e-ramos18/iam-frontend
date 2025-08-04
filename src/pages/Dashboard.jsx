import { useSelector, useDispatch } from 'react-redux'
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { logout } from '../features/auth/authSlice'
import { hasPermission } from '../utils/permissions'

export default function Dashboard() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user, loading, permissions } = useSelector((state) => state.auth)

  console.log({ user, loading, permissions });

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login')
    }
  }, [user, loading, navigate])

  const handleLogout = () => {
    dispatch(logout())
    navigate('/login')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    )
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Dashboard</h1>

      {user ? (
        <div className="space-y-4">
          <div>
            <p><strong>Email:</strong> {user.email}</p>
            <p><strong>Roles:</strong> {user.roles?.join(', ') || 'N/A'}</p>
            <p><strong>Groups:</strong> {user.groups?.join(', ') || 'N/A'}</p>
          </div>

          <div className="flex gap-4 flex-wrap">
            {hasPermission(permissions, 'users', 'view') && (
              <button onClick={() => navigate('/users')} className="bg-blue-600 text-white px-4 py-2 rounded">
                Manage Users
              </button>
            )}
            {hasPermission(permissions, 'roles', 'view') && (
              <button onClick={() => navigate('/roles')} className="bg-green-600 text-white px-4 py-2 rounded">
                Manage Roles
              </button>
            )}
            {hasPermission(permissions, 'groups', 'view') && (
              <button onClick={() => navigate('/groups')} className="bg-purple-600 text-white px-4 py-2 rounded">
                Manage Groups
              </button>
            )}
            {hasPermission(permissions, 'permissions', 'view') && (
              <button onClick={() => navigate('/permissions')} className="bg-purple-600 text-white px-4 py-2 rounded">
                Manage Permissions
              </button>
            )}
            {hasPermission(permissions, 'modules', 'view') && (
              <button onClick={() => navigate('/modules')} className="bg-yellow-600 text-white px-4 py-2 rounded">
                Manage Modules
              </button>
            )}
          </div>

          <button onClick={handleLogout} className="mt-6 text-red-600 underline">
            Logout
          </button>
        </div>
      ) : (
        <p>No user data found.</p>
      )}
    </div>
  )
}