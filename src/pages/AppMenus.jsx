import React, { useState } from 'react';
import { useAuth } from '../utils/useAuth';
import { useCrudPage } from '../utils/useCrudPage';
import PageHeader from '../components/PageHeader';
import AppMenuTable from '../components/app-menu/AppMenuTable';
import AppMenuForm from '../components/app-menu/AppMenuForm';

export default function AppMenus() {
  const { user, role, refreshMenus } = useAuth();
  const crud = useCrudPage();
  const [groupFilter, setGroupFilter] = useState('');
  const [parentOptions, setParentOptions] = useState([]);

  const isSuperAdmin =
    (role || '').toLowerCase() === 'superadmin' ||
    (user?.role_app || '').toLowerCase() === 'superadmin';

  const handleMenuSaved = async () => {
    crud.handleRefresh();
    if (typeof refreshMenus === 'function') {
      await refreshMenus();
    }
  };

  if (!isSuperAdmin) {
    return (
      <div className="app-card p-5 text-center">
        <i className="bi bi-shield-exclamation text-danger fs-1 d-block mb-2" />
        <h5 className="fw-bold mb-1">Akses Khusus Superadmin</h5>
        <p className="text-muted mb-0">
          Halaman pengaturan App Menu hanya dapat diakses oleh akun dengan role Superadmin.
        </p>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="App Menu Management"
        searchPlaceholder="Cari title, path, atau icon..."
        searchValue={crud.searchInput}
        onSearchChange={crud.setSearchInput}
        onSearch={crud.handleSearch}
      >
        <button
          type="button"
          className="btn-app btn-primary-app"
          onClick={crud.handleAdd}
        >
          <i className="bi bi-plus-lg" /> Tambah Menu
        </button>
      </PageHeader>

      {crud.showForm && (
        <AppMenuForm
          onClose={crud.handleClose}
          onSuccess={handleMenuSaved}
          initialData={crud.editingData}
          parentOptions={parentOptions}
        />
      )}

      <div className="app-card mt-3">
        <div className="filter-bar">
          <div className="filter-group">
            <label htmlFor="groupFilterSelect">Filter Group</label>
            <select
              id="groupFilterSelect"
              value={groupFilter}
              onChange={(e) => setGroupFilter(e.target.value)}
            >
              <option value="">Semua Group</option>
              <option value="1">Group 1</option>
              <option value="2">Group 2</option>
              <option value="3">Group 3</option>
            </select>
          </div>
        </div>

        <AppMenuTable
          refreshTrigger={crud.refreshKey}
          searchTerm={crud.appliedSearch}
          groupFilter={groupFilter}
          onEditClick={crud.handleEdit}
          onParentOptionsLoaded={setParentOptions}
        />
      </div>
    </div>
  );
}