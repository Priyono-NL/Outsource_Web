import React, { useState, useEffect } from 'react';
import api from '../../api/api';
import { Toast } from '../../utils/sweetalert';
import LoadingButton from '../LoadingButton';

const INITIAL_STATE = {
  title: '',
  path: '',
  icon: 'bi-circle',
  group_no: 1,
  parent_id: '',
  order_no: 0,
};

export default function AppMenuForm({ onClose, onSuccess, initialData, parentOptions = [] }) {
  const isEdit = Boolean(initialData?.id);
  const [form, setForm] = useState(INITIAL_STATE);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialData) {
      setForm({
        title: initialData.title || '',
        path: initialData.path || '',
        icon: initialData.icon || '',
        group_no: initialData.group_no ?? 1,
        parent_id: initialData.parent_id ?? '',
        order_no: initialData.order_no ?? 0,
      });
    } else {
      setForm(INITIAL_STATE);
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      Toast.fire({ icon: 'warning', title: 'Title menu wajib diisi!' });
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title: form.title.trim(),
        path: form.path.trim() || null,
        icon: form.icon.trim() || null,
        group_no: Number(form.group_no) || 1,
        parent_id: form.parent_id ? Number(form.parent_id) : null,
        order_no: Number(form.order_no) || 0,
      };

      const res = isEdit
        ? await api.put(`/api/app-menus/${initialData.id}`, payload)
        : await api.post('/api/app-menus', payload);

      if (res.data.success) {
        Toast.fire({
          icon: 'success',
          title: res.data.message || (isEdit ? 'Menu diperbarui' : 'Menu ditambahkan'),
        });
        onSuccess?.();
        onClose?.();
      }
    } catch (err) {
      Toast.fire({
        icon: 'error',
        title: err.response?.data?.message || 'Gagal menyimpan menu',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const availableParents = parentOptions.filter((opt) => opt.id !== initialData?.id);

  return (
    <>
      <div
        className="modal-backdrop fade show"
        style={{ zIndex: 1050, backgroundColor: 'rgba(0,0,0,0.5)' }}
        onClick={onClose}
      />
      <div className="modal fade show d-block" tabIndex="-1" style={{ zIndex: 1055 }}>
        <div className="modal-dialog modal-lg modal-dialog-centered">
          <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '12px', overflow: 'hidden' }}>
            <div className="d-flex justify-content-between align-items-center p-3 border-bottom bg-white">
              <h6 className="fw-bold mb-0 text-primary">
                <i className="bi bi-menu-button-wide-fill me-2" />
                {isEdit ? 'Edit App Menu' : 'Tambah App Menu Baru'}
              </h6>
              <button type="button" className="btn-close" onClick={onClose} />
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body p-3 bg-light">
                <div className="bg-white p-3 rounded border shadow-sm">
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label">
                        Title Menu <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        name="title"
                        className="form-control"
                        placeholder="Contoh: App Menu"
                        value={form.title}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">Path Route</label>
                      <input
                        type="text"
                        name="path"
                        className="form-control"
                        placeholder="Contoh: /app-menus (kosongkan jika Folder)"
                        value={form.path}
                        onChange={handleChange}
                      />
                      <small className="text-muted" style={{ fontSize: '11px' }}>
                        Kosongkan <code>path</code> jika menu ini berfungsi sebagai Folder dropdown.
                      </small>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">Bootstrap Icon</label>
                      <div className="input-group">
                        <span className="input-group-text bg-light">
                          <i className={`bi ${form.icon || 'bi-circle'}`} />
                        </span>
                        <input
                          type="text"
                          name="icon"
                          className="form-control"
                          placeholder="Contoh: bi-grid, bi-people"
                          value={form.icon}
                          onChange={handleChange}
                        />
                      </div>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">Parent Menu</label>
                      <select
                        name="parent_id"
                        className="form-select"
                        value={form.parent_id}
                        onChange={handleChange}
                      >
                        <option value="">-- Tidak Ada (Root / Top Level) --</option>
                        {availableParents.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.title} {p.path ? `(${p.path})` : '[Folder]'}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">Group No</label>
                      <input
                        type="number"
                        name="group_no"
                        className="form-control"
                        min="1"
                        value={form.group_no}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label">Order No</label>
                      <input
                        type="number"
                        name="order_no"
                        className="form-control"
                        value={form.order_no}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="modal-footer bg-white border-top p-2 px-3">
                <button type="button" className="btn-app btn-ghost-app" onClick={onClose}>
                  Batal
                </button>
                <LoadingButton
                  type="submit"
                  loading={submitting}
                  loadingText="Menyimpan..."
                  icon="bi-check-lg"
                >
                  {isEdit ? 'Simpan Perubahan' : 'Simpan Menu'}
                </LoadingButton>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}