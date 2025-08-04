import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchRoles, createRole, updateRole, deleteRole } from '../features/roles/rolesSlice'
import RequirePermission from '../components/RequirePermission'

const Roles = () => {
  const dispatch = useDispatch()
  const { list: roles, loading, error } = useSelector((state) => state.roles)

  const [showModal, setShowModal] = useState(false)
  const [editingRole, setEditingRole] = useState(null)
  const [roleName, setRoleName] = useState('')
  const [formError, setFormError] = useState(null)

  useEffect(() => {
    dispatch(fetchRoles())
  }, [dispatch])

  const openAddModal = () => {
    setEditingRole(null)
    setRoleName('')
    setFormError(null)
    setShowModal(true)
  }

  const openEditModal = (role) => {
    setEditingRole(role)
    setRoleName(role.name)
    setFormError(null)
    setShowModal(true)
  }

  const handleSave = () => {
    if (!roleName.trim()) {
      setFormError('Role name is required')
      return
    }

    const action = editingRole
      ? updateRole({ id: editingRole.id, name: roleName })
      : createRole(roleName)

    dispatch(action)
      .unwrap()
      .then(() => setShowModal(false))
      .catch((err) => setFormError(err.message))
  }

  const handleDelete = (id) => {
    if (confirm('Delete this role?')) {
      dispatch(deleteRole(id))
    }
  }

  return (
    <RequirePermission module="roles" action="view">
      <div className="p-6">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-semibold">Roles</h1>
          <RequirePermission module="roles" action="create">
            <button onClick={openAddModal} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
              Add Role
            </button>
          </RequirePermission>
        </div>

        {loading && <div className="text-gray-600 animate-pulse">Loading roles...</div>}
        {error && <div className="text-red-500 mb-4">Error: {error}</div>}

        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 uppercase">ID</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 uppercase">Name</th>
                <th className="px-6 py-3 text-left text-sm font-medium text-gray-700 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {roles.map((role) => (
                <tr key={role.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{role.id}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{role.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 space-x-2">
                    <RequirePermission module="roles" action="update">
                      <button onClick={() => openEditModal(role)} className="text-blue-600 hover:underline">Edit</button>
                    </RequirePermission>
                    <RequirePermission module="roles" action="delete">
                      <button onClick={() => handleDelete(role.id)} className="text-red-600 hover:underline">Delete</button>
                    </RequirePermission>
                  </td>
                </tr>
              ))}
              {roles.length === 0 && !loading && (
                <tr>
                  <td colSpan="3" className="px-6 py-4 text-center text-sm text-gray-500">No roles found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {showModal && (
          <RequirePermission module={editingRole ? "roles" : "roles"} action={editingRole ? "update" : "create"}>
            <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 shadow-md w-full max-w-md">
                <h2 className="text-lg font-semibold mb-4">{editingRole ? 'Edit Role' : 'Add Role'}</h2>

                <input
                  type="text"
                  placeholder="Role Name"
                  value={roleName}
                  onChange={(e) => setRoleName(e.target.value)}
                  className="w-full border rounded p-2 mb-2"
                />
                {formError && <div className="text-red-500 text-sm mb-2">{formError}</div>}

                <div className="flex justify-end space-x-2 mt-4">
                  <button onClick={() => setShowModal(false)} className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400">
                    Cancel
                  </button>
                  <button onClick={handleSave} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
                    {editingRole ? 'Update' : 'Create'}
                  </button>
                </div>
              </div>
            </div>
          </RequirePermission>
        )}
      </div>
    </RequirePermission>
  )
}

export default Roles