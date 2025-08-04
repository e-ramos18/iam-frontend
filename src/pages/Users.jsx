import { useEffect, useState } from 'react'
import api from '../api/axios'
import RequirePermission from '../components/RequirePermission'

export default function Users() {
  const [users, setUsers] = useState([])
  const [roles, setRoles] = useState([])
  const [groups, setGroups] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [editUserId, setEditUserId] = useState(null)
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', roles: [], groups: [] })
  const [formErrors, setFormErrors] = useState({})

  const fetchUsers = () => {
    api.get('/users')
      .then((res) => {
        setUsers(res.data)
        setLoading(false)
      })
      .catch(() => {
        setError('Failed to load users')
        setLoading(false)
      })
  }

  const fetchRolesAndGroups = async () => {
    try {
      const [rolesRes, groupsRes] = await Promise.all([
        api.get('/roles'),
        api.get('/groups')
      ])
      setRoles(rolesRes.data)
      setGroups(groupsRes.data)
    } catch (err) {
      console.error('Failed to fetch roles/groups:', err)
    }
  }

  useEffect(() => {
    fetchUsers()
    fetchRolesAndGroups()
  }, [])

  const validateForm = () => {
    const errors = {}
    if (!newUser.name.trim()) errors.name = 'Name is required'
    if (!newUser.email.trim()) errors.email = 'Email is required'
    if (!editUserId && !newUser.password.trim()) errors.password = 'Password is required for new users'
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleAddOrUpdateUser = () => {
    if (!validateForm()) return

    const payload = {
      name: newUser.name,
      email: newUser.email,
      password: newUser.password || undefined,
      roles: newUser.roles,
      groups: newUser.groups
    }

    const request = editUserId
      ? api.put(`/users/${editUserId}`, payload)
      : api.post('/auth/register', payload)

    request
      .then(() => {
        setShowAddModal(false)
        setEditUserId(null)
        setNewUser({ name: '', email: '', password: '', roles: [], groups: [] })
        setFormErrors({})
        fetchUsers()
      })
      .catch(err => alert('Error saving user: ' + err.message))
  }

  const handleEdit = (user) => {
    setEditUserId(user.id)
    setNewUser({
      name: user.name,
      email: user.email,
      password: '',
      roles: user.roles?.map(r => r.id) || [],
      groups: user.groups?.map(g => g.id) || []
    })
    setFormErrors({})
    setShowAddModal(true)
  }

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to delete this user?')) {
      api.delete(`/users/${id}`)
        .then(() => fetchUsers())
        .catch(err => alert('Failed to delete user: ' + err.message))
    }
  }

  const handleSelectChange = (e, field) => {
    const selected = Array.from(e.target.selectedOptions).map(opt => Number(opt.value))
    setNewUser(prev => ({ ...prev, [field]: selected }))
  }

  return (
    <RequirePermission module="users" action="view">
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-semibold">Users</h1>
          <RequirePermission module="users" action="create">
            <button
                onClick={() => {
                setShowAddModal(true)
                setEditUserId(null)
                setNewUser({ name: '', email: '', password: '', roles: [], groups: [] })
                setFormErrors({})
                }}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
                Add User
            </button>
          </RequirePermission>
        </div>

        {loading && <div className="text-gray-600 animate-pulse">Loading users...</div>}
        {error && <div className="text-red-500 mb-4">{error}</div>}

        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 uppercase tracking-wider">Email</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 uppercase tracking-wider">Roles</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 uppercase tracking-wider">Groups</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {users.map((user) => (
                <tr key={user.id}>
                  <td className="px-6 py-4 text-sm text-gray-900">{user.name}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{user.email}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{user.roles?.map(r => r.name).join(', ') || 'None'}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{user.groups?.map(g => g.name).join(', ') || 'None'}</td>
                  <td className="px-6 py-4 text-sm text-gray-700 space-x-2">
                    <RequirePermission module="users" action="update">
                        <button onClick={() => handleEdit(user)} className="text-blue-600 hover:underline">Edit</button>
                    </RequirePermission>
                    <RequirePermission module="users" action="delete">
                        <button onClick={() => handleDelete(user.id)} className="text-red-600 hover:underline">Delete</button>
                    </RequirePermission>
                  </td>
                </tr>
              ))}
              {users.length === 0 && !loading && (
                <tr>
                  <td colSpan="5" className="px-6 py-4 text-center text-sm text-gray-500">No users found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 shadow-md w-full max-w-md">
              <h2 className="text-lg font-semibold mb-4">{editUserId ? 'Edit User' : 'Add New User'}</h2>

              <input
                type="text"
                placeholder="Name"
                value={newUser.name}
                onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                className="w-full border rounded p-2 mb-1"
              />
              {formErrors.name && <p className="text-sm text-red-600 mb-1">{formErrors.name}</p>}

              <input
                type="email"
                placeholder="Email"
                value={newUser.email}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                className="w-full border rounded p-2 mb-1"
              />
              {formErrors.email && <p className="text-sm text-red-600 mb-1">{formErrors.email}</p>}

              <input
                type="password"
                placeholder="Password (leave blank to keep unchanged)"
                value={newUser.password}
                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                className="w-full border rounded p-2 mb-1"
              />
              {formErrors.password && <p className="text-sm text-red-600 mb-1">{formErrors.password}</p>}

              <label className="block text-sm font-medium text-gray-700 mt-2 mb-1">Roles</label>
              <select
                multiple
                value={newUser.roles}
                onChange={(e) => handleSelectChange(e, 'roles')}
                className="w-full border rounded p-2 mb-2"
              >
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>{role.name}</option>
                ))}
              </select>

              <label className="block text-sm font-medium text-gray-700 mt-2 mb-1">Groups</label>
              <select
                multiple
                value={newUser.groups}
                onChange={(e) => handleSelectChange(e, 'groups')}
                className="w-full border rounded p-2 mb-4"
              >
                {groups.map((group) => (
                  <option key={group.id} value={group.id}>{group.name}</option>
                ))}
              </select>

              <div className="flex justify-end space-x-2">
                <button
                  onClick={() => {
                    setShowAddModal(false)
                    setEditUserId(null)
                  }}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddOrUpdateUser}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  {editUserId ? 'Update' : 'Create'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </RequirePermission>
  )
}