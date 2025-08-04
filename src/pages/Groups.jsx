import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchGroups,
  createGroup,
  updateGroup,
  deleteGroup
} from '../features/groups/groupsSlice';
import { hasPermission } from '../utils/permissions';

export default function Groups() {
  const dispatch = useDispatch();
  const { list: groups = [], loading, error } = useSelector((state) => state.groups);
  const permissions = useSelector((state) => state.auth.user?.permissions || []);

  const [editingGroup, setEditingGroup] = useState(null);
  const [newGroupName, setNewGroupName] = useState('');

  useEffect(() => {
    if (hasPermission(permissions, 'groups', 'view')) {
      dispatch(fetchGroups());
    }
  }, [dispatch, permissions]);

  if (!hasPermission(permissions, 'groups', 'view')) {
    return <div className="p-6 text-red-600">You do not have permission to view groups.</div>;
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingGroup) {
      dispatch(updateGroup({ id: editingGroup.id, name: newGroupName }));
    } else {
      dispatch(createGroup(newGroupName));
    }
    setNewGroupName('');
    setEditingGroup(null);
  };

  const handleEdit = (group) => {
    setEditingGroup(group);
    setNewGroupName(group.name);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this group?')) {
      dispatch(deleteGroup(id));
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">Manage Groups</h1>

      {hasPermission(permissions, 'groups', 'create') && (
        <form onSubmit={handleSubmit} className="mb-6 flex gap-4 items-end">
          <div>
            <label className="block text-sm mb-1">
              {editingGroup ? 'Edit Group' : 'New Group'}
            </label>
            <input
              type="text"
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              required
              className="border px-3 py-2 rounded-md w-64"
            />
          </div>
          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded-md"
          >
            {editingGroup ? 'Update' : 'Create'}
          </button>
          {editingGroup && (
            <button
              type="button"
              onClick={() => {
                setEditingGroup(null);
                setNewGroupName('');
              }}
              className="text-gray-500 hover:underline"
            >
              Cancel
            </button>
          )}
        </form>
      )}

      {loading && <div className="text-gray-500">Loading groups...</div>}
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
            {groups.map((group) => (
              <tr key={group.id} className="border-t">
                <td className="px-6 py-4 text-sm">{group.id}</td>
                <td className="px-6 py-4 text-sm">{group.name}</td>
                <td className="px-6 py-4 text-sm text-right space-x-2">
                  {hasPermission(permissions, 'groups', 'update') && (
                    <button
                      onClick={() => handleEdit(group)}
                      className="text-blue-600 hover:underline"
                    >
                      Edit
                    </button>
                  )}
                  {hasPermission(permissions, 'groups', 'delete') && (
                    <button
                      onClick={() => handleDelete(group.id)}
                      className="text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {groups.length === 0 && !loading && (
              <tr>
                <td colSpan="3" className="text-center px-6 py-4 text-gray-500">No groups found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}