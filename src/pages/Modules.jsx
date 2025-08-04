import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchModules,
  createModule,
  updateModule,
  deleteModule
} from '../features/modules/modulesSlice';
import { hasPermission } from '../utils/permissions';

export default function Modules() {
  const dispatch = useDispatch();
  const { list: modules = [], loading, error } = useSelector((state) => state.modules);
  const permissions = useSelector((state) => state.auth.user?.permissions || []);

  const [editing, setEditing] = useState(null);
  const [moduleName, setModuleName] = useState('');

  useEffect(() => {
    if (hasPermission(permissions, 'modules', 'view')) {
      dispatch(fetchModules());
    }
  }, [dispatch, permissions]);

  if (!hasPermission(permissions, 'modules', 'view')) {
    return <div className="p-6 text-red-600">You do not have permission to view modules.</div>;
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editing) {
      dispatch(updateModule({ id: editing.id, name: moduleName }));
    } else {
      dispatch(createModule(moduleName));
    }
    setModuleName('');
    setEditing(null);
  };

  const handleEdit = (mod) => {
    setEditing(mod);
    setModuleName(mod.name);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure?')) {
      dispatch(deleteModule(id));
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">Manage Modules</h1>

      {hasPermission(permissions, 'modules', 'create') && (
        <form onSubmit={handleSubmit} className="mb-6 flex gap-4 items-end">
          <div>
            <label className="block text-sm mb-1">
              {editing ? 'Edit Module' : 'New Module'}
            </label>
            <input
              type="text"
              value={moduleName}
              onChange={(e) => setModuleName(e.target.value)}
              required
              className="border px-3 py-2 rounded-md w-64"
            />
          </div>
          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded-md"
          >
            {editing ? 'Update' : 'Create'}
          </button>
          {editing && (
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setModuleName('');
              }}
              className="text-gray-500 hover:underline"
            >
              Cancel
            </button>
          )}
        </form>
      )}

      {loading && <div>Loading modules...</div>}
      {error && <div className="text-red-500">Error: {error}</div>}

      <div className="bg-white shadow rounded-md overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-100">
            <tr>
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-700">ID</th>
              <th className="text-left px-6 py-3 text-sm font-medium text-gray-700">Name</th>
              <th className="text-right px-6 py-3 text-sm font-medium text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {modules.map((mod) => (
              <tr key={mod.id} className="border-t">
                <td className="px-6 py-4 text-sm">{mod.id}</td>
                <td className="px-6 py-4 text-sm">{mod.name}</td>
                <td className="px-6 py-4 text-sm text-right space-x-2">
                  {hasPermission(permissions, 'modules', 'update') && (
                    <button
                      onClick={() => handleEdit(mod)}
                      className="text-blue-600 hover:underline"
                    >
                      Edit
                    </button>
                  )}
                  {hasPermission(permissions, 'modules', 'delete') && (
                    <button
                      onClick={() => handleDelete(mod.id)}
                      className="text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {modules.length === 0 && !loading && (
              <tr>
                <td colSpan="3" className="text-center px-6 py-4 text-gray-500">No modules found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}