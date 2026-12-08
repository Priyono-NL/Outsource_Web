import React from 'react';
import { useCrudPage } from '../utils/useCrudPage';
import PageHeader from '../components/PageHeader';
import ObEmployeeTable from '../components/obEmployee/obEmployeeTable';

const Employment = () => {
  const crud = useCrudPage();

  return (
    <div>
      <PageHeader
        title="Master Karyawan SAP"
        searchPlaceholder="Cari Nama / NRP / Card No ..."
        searchValue={crud.searchInput}
        onSearchChange={crud.setSearchInput}
        onSearch={crud.handleSearch}
      >
      </PageHeader>

      <div className="app-card">
        <ObEmployeeTable
          refreshTrigger={crud.refreshKey}
          searchTerm={crud.appliedSearch}
        />
      </div>

    </div>
  );
};
export default Employment;
