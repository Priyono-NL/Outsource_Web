import React, { useState, useEffect, useCallback } from 'react';
import api from '../../api/api';
import { Toast, Confirm } from '../../utils/sweetalert';
import PageNav from '../PageNav';

export default function AppMenuTable({
  refreshTrigger,
  searchTerm,
  groupFilter,
  onEditClick,
  onParentOptionsLoaded,
}) {
  const [menus, setMenus] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(20);
  const [totalPages, setTotalPages] = useState(1);

  const fetchMenus = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(currentPage),
        pageSize: String(itemsPerPage),
        search: searchTerm || '',
        group_no: groupFilter || '',
      });
      const res = await api.get(`/api/app-menus?${params.toString()}`);
      if (res.data.success) {
        setMenus(res.data.data.menus || []);
        setTotalPages(res.data.data.pagination?.total_page || 1);
        onParentOptionsLoaded?.(res.data.data.parent_options || []);
      }
    } catch (err) {
      Toast.fire({
        icon: 'error',
        title: 'Gagal memuat daftar menu',
        text: err.response?.data?.message || err.message,
      });
    } finally {
      setLoading(false);
    }
  }, [currentPage, itemsPerPage, searchTerm, groupFilter, onParentOptionsLoaded]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, groupFilter]);

  useEffect(() => {
    fetchMenus();
  }, [fetchMenus, refreshTrigger]);

  const handleDelete = (item) => {
    Confirm.fire({
      title: 'Hapus Menu?',
      text: `Apakah Anda yakin ingin menghapus menu "${item.title}"?`,
      icon: 'warning',
      confirmButtonText: 'Ya, Hapus!',
      cancelButtonText: 'Batal',
    }).then(async (result) => {
      if (!result.isConfirmed) return;
      try {
        const res = await api.delete(`/api/app-menus/${item.id}`);
        if (res.data.success) {
          Toast.fire({ icon: 'success', title: res.data.message || 'Menu dihapus' });
          fetchMenus();
        }
      } catch (err) {
        Toast.fire({
          icon: 'error',
          title: 'Gagal menghapus menu',
          text: err.response?.data?.message || err.message,
        });
      }
    });
  };

  return (
    <>
      <div className="table-responsive">
        <table className="app-table">
          <thead>
            <tr>
              <th>No</th>
              <th>Title</th>
              <th>Path</th>
              <th>Icon</th>
              <th>Group</th>
              <th>Parent</th>
              <th>Order</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="8" className="text-center py-4 text-muted">
                  <div className="spinner-border spinner-border-sm me-2" />
                  Memuat data menu...
                </td>
              </tr>
            ) : menus.length > 0 ? (
              menus.map((item, idx) => (
                <tr key={item.id}>
                  <td>{(currentPage - 1) * itemsPerPage + idx + 1}</td>
                  <td className="fw-semibold">
                    {item.title}{' '}
                    {!item.path && (
                      <span className="badge bg-secondary-subtle text-secondary border ms-1">
                        Folder
                      </span>
                    )}
                  </td>
                  <td>
                    {item.path ? (
                      <code>{item.path}</code>
                    ) : (
                      <span className="text-muted">-</span>
                    )}
                  </td>
                  <td>
                    <i className={`bi ${item.icon || 'bi-circle'} me-2 text-primary`} />
                    <span className="text-muted" style={{ fontSize: '12px' }}>
                      {item.icon || '-'}
                    </span>
                  </td>
                  <td>
                    <span className="badge bg-light text-dark border">
                      Group {item.group_no}
                    </span>
                  </td>
                  <td>{item.parent_title || <span className="text-muted">Root</span>}</td>
                  <td>{item.order_no}</td>
                  <td>
                    <button
                      type="button"
                      className="btn-app btn-ghost-app btn-sm-app me-1"
                      onClick={() => onEditClick(item)}
                      title="Edit Menu"
                    >
                      <i className="bi bi-pencil-square" />
                    </button>
                    <button
                      type="button"
                      className="btn-app btn-danger-app btn-sm-app"
                      onClick={() => handleDelete(item)}
                      title="Hapus Menu"
                    >
                      <i className="bi bi-trash" />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className="text-center py-4 text-muted">
                  Tidak ada data app menu ditemukan.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <PageNav
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={(page) => setCurrentPage(page)}
      />
    </>
  );
}