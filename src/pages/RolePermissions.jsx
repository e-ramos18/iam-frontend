import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import RequirePermission from '../components/RequirePermission';

const RolePermissions = () => {
  const [roles, setRoles] = useState([]);
  const [selectedRole, setSelectedRole] = useState('');
  const [permissions, setPermissions] = useState([]);
  const [assignedPermissionIds, setAssignedPermissionIds] = useState(new Set());

  useEffect(() => {
    fetchRoles();
    fetchPermissions();
  }, []);

  useEffect(() => {
    if (selectedRole) {
      fetchAssignedPermissions(selectedRole);
    } else {
      setAssignedPermissionIds(new Set());
    }
  }, [selectedRole]);

  const fetchRoles = async () => {
    try {
      const res = await api.get('/roles');
      setRoles(res.data);
    } catch (err) {
      console.error('Error fetching roles:', err);
    }
  };

  const fetchPermissions = async () => {
    try {
      const res = await api.get('/permissions');
      setPermissions(res.data);
    } catch (err) {
      console.error('Error fetching permissions:', err);
    }
  };

  const fetchAssignedPermissions = async (roleId) => {
    try {
      const res = await api.get(`/rolesPermissions/${roleId}/permissions`);
      const ids = res.data.map((p) => p.id);
      setAssignedPermissionIds(new Set(ids));
    } catch (err) {
      console.error('Error fetching assigned permissions:', err);
    }
  };

  const handleCheckboxChange = (permissionId) => {
    setAssignedPermissionIds((prev) => {
      const updated = new Set(prev);
      updated.has(permissionId) ? updated.delete(permissionId) : updated.add(permissionId);
      return updated;
    });
  };

  const handleSelectAll = (modulePermissions, isChecked) => {
    setAssignedPermissionIds((prev) => {
      const updated = new Set(prev);
      modulePermissions.forEach((perm) => {
        isChecked ? updated.add(perm.id) : updated.delete(perm.id);
      });
      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRole) return;

    try {
      await api.post(`/rolesPermissions/${selectedRole}/permissions`, {
        permissionIds: Array.from(assignedPermissionIds),
      });
      alert('Permissions updated successfully');
    } catch (err) {
      console.error('Error updating permissions:', err);
      alert('Failed to update permissions');
    }
  };

  const groupedPermissions = permissions.reduce((acc, perm) => {
    if (!acc[perm.module_name]) {
      acc[perm.module_name] = [];
    }
    acc[perm.module_name].push(perm);
    return acc;
  }, {});

  return (
    <RequirePermission module="modules" action="view">
      <div className="max-w-4xl mx-auto p-6 space-y-6 bg-white rounded shadow">
        <h1 className="text-2xl font-semibold">Assign Permissions to Role</h1>

        <div>
          <label className="block font-medium mb-2">Select Role:</label>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="w-full p-2 border rounded"
          >
            <option value="">-- Select a role --</option>
            {roles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </select>
        </div>

        {selectedRole && (
          <form onSubmit={handleSubmit} className="space-y-6">
            <h2 className="text-lg font-medium">Permissions</h2>
            <div className="space-y-4">
              {Object.entries(groupedPermissions).map(([moduleName, modulePerms]) => {
                const allSelected = modulePerms.every((perm) =>
                  assignedPermissionIds.has(perm.id)
                );

                return (
                  <div key={moduleName} className="border p-4 rounded bg-gray-50">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold capitalize">{moduleName}</h3>
                      <RequirePermission module="modules" action="update">
                        <label className="text-sm flex items-center gap-1">
                          <input
                            type="checkbox"
                            checked={allSelected}
                            onChange={(e) => handleSelectAll(modulePerms, e.target.checked)}
                          />
                          Select All
                        </label>
                      </RequirePermission>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {modulePerms.map((perm) => (
                        <label
                          key={perm.id}
                          className="flex items-center gap-2 text-sm"
                        >
                          <RequirePermission module="modules" action="update">
                            <input
                              type="checkbox"
                              checked={assignedPermissionIds.has(perm.id)}
                              onChange={() => handleCheckboxChange(perm.id)}
                            />
                          </RequirePermission>
                          {perm.action}
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <RequirePermission module="modules" action="update">
              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                Save Permissions
              </button>
            </RequirePermission>
          </form>
        )}
      </div>
    </RequirePermission>
  );
};

export default RolePermissions;