import { useEffect, useState } from 'react'
import api from '../api/axios'
import RequirePermission from '../components/RequirePermission'

export default function Permissions() {
  const [permissions, setPermissions] = useState([])
  const [modules, setModules] = useState([])
  const [form, setForm] = useState({ module_id: '', action: '' })

  useEffect(() => {
    fetchPermissions()
    fetchModules()
  }, [])

  const fetchPermissions = async () => {
    const res = await api.get('/permissions')
    setPermissions(res.data)
  }

  const fetchModules = async () => {
    const res = await api.get('/modules')
    setModules(res.data)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    await api.post('/permissions', form)
    setForm({ module_id: '', action: '' })
    fetchPermissions()
  }

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this permission?')) {
      await api.delete(`/permissions/${id}`)
      fetchPermissions()
    }
  }

  return (
    <RequirePermission module="users" action="view">
      <div className="p-8 max-w-xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold">Permissions</h1>

        <form onSubmit={handleSubmit} className="space-y-4 border p-4 rounded bg-white shadow">
          <div>
            <label className="block font-medium">Module</label>
            <select
              value={form.module_id}
              onChange={(e) => setForm({ ...form, module_id: e.target.value })}
              className="w-full border p-2 rounded"
              required
            >
              <option value="">Select Module</option>
              {modules.map((mod) => (
                <option key={mod.id} value={mod.id}>{mod.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-medium">Action</label>
            <input
              type="text"
              value={form.action}
              onChange={(e) => setForm({ ...form, action: e.target.value })}
              className="w-full border p-2 rounded"
              placeholder="e.g., view, edit"
              required
            />
          </div>
          <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">
            Add Permission
          </button>
        </form>

        <div className="bg-white shadow rounded p-4">
          <h2 className="font-semibold mb-2">Existing Permissions</h2>
          <ul className="space-y-2">
            {permissions.map((perm) => (
              <li key={perm.id} className="border p-2 rounded flex justify-between items-center">
                <div>
                  <strong>{perm.module_name}</strong>: {perm.action}
                </div>
                <button
                  onClick={() => handleDelete(perm.id)}
                  className="text-red-600 hover:underline text-sm"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </RequirePermission>
  )
}