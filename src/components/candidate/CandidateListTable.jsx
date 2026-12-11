import React, { useMemo, useState } from 'react';
import { Confirm, Toast } from '../../utils/sweetalert';

export default function CandidateListTable({ candidates = [], onEditCandidate, onDeleteCandidate }) {
  const [search, setSearch] = useState('');

  const filteredCandidates = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return candidates;
    return candidates.filter(
      (item) =>
        (item.full_name || '').toLowerCase().includes(q) ||
        (item.nik || '').toLowerCase().includes(q) ||
        (item.phone || '').toLowerCase().includes(q) ||
        (item.applied_position || '').toLowerCase().includes(q)
    );
  }, [candidates, search]);

  const handleDelete = (item) => {
    Confirm.fire({
      title: 'Hapus Data Kandidat?',
      text: `Hapus data "${item.full_name}" dari daftar?`,
      icon: 'warning',
      confirmButtonText: 'Ya, Hapus',
      cancelButtonText: 'Batal',
    }).then((res) => {
      if (res.isConfirmed) {
        onDeleteCandidate?.(item.id);
        Toast.fire({ icon: 'success', title: 'Data kandidat dihapus' });
      }
    });
  };

  return (
    <div className="p-4">
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h6 className="fw-bold text-dark mb-0">
          <i className="bi bi-people me-2 text-primary" />
          Daftar Kandidat ({filteredCandidates.length})
        </h6>

        <div style={{ minWidth: '240px' }}>
          <input
            type="text"
            className="form-control form-control-sm"
            placeholder="Cari nama, NIK, HP, posisi..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="table-responsive">
        <table className="app-table">
          <thead>
            <tr>
              <th>No</th>
              <th>Nama Lengkap</th>
              <th>NIK</th>
              <th>No. HP</th>
              <th>Pendidikan</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filteredCandidates.length > 0 ? (
              filteredCandidates.map((item, index) => (
                <tr key={item.id || index}>
                  <td>{index + 1}</td>
                  <td className="fw-semibold">{item.full_name}</td>
                  <td>{item.nik || '-'}</td>
                  <td>{item.phone || '-'}</td>
                  <td>
                    <span className="badge bg-light text-dark border">
                      {item.education || '-'}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn-app btn-ghost-app btn-sm-app me-1"
                      onClick={() => onEditCandidate?.(item)}
                      title="Edit Kandidat"
                    >
                      <i className="bi bi-pencil-square" />
                    </button>
                    <button
                      type="button"
                      className="btn-app btn-danger-app btn-sm-app"
                      onClick={() => handleDelete(item)}
                      title="Hapus Kandidat"
                    >
                      <i className="bi bi-trash" />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="text-center py-4 text-muted">
                  Belum ada data kandidat yang tersimpan.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}