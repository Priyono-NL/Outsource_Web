import React, { useEffect, useState } from 'react';
import Select from 'react-select';
import { Toast } from '../../utils/sweetalert';
import LoadingButton from '../LoadingButton';

const GENDER_OPTIONS = [
  { value: 'L', label: 'Laki-laki' },
  { value: 'P', label: 'Perempuan' },
];

const EDUCATION_OPTIONS = [
  { value: 'SMK/SMA', label: 'SMA / SMK' },
  { value: 'D3', label: 'Diploma (D3)' },
  { value: 'S1', label: 'Sarjana (S1)' },
  { value: 'S2', label: 'Magister (S2)' },
];

const INITIAL_CANDIDATE = {
  full_name: '',
  nik: '',
  gender: null,
  birth_date: '',
  phone: '',
  email: '',
  education: null,
  applied_position: '',
  expected_salary: '',
  address: '',
  notes: '',
};

const mapInitialToState = (data) => {
  if (!data) return INITIAL_CANDIDATE;
  return {
    full_name: data.full_name || '',
    nik: data.nik || '',
    gender: GENDER_OPTIONS.find((opt) => opt.value === data.gender) || null,
    birth_date: data.birth_date || '',
    phone: data.phone || '',
    email: data.email || '',
    education: EDUCATION_OPTIONS.find((opt) => opt.value === data.education) || null,
    applied_position: data.applied_position || '',
    expected_salary:
      data.expected_salary !== null && data.expected_salary !== undefined
        ? String(data.expected_salary)
        : '',
    address: data.address || '',
    notes: data.notes || '',
  };
};

export default function AddCandidateForm({
  onSubmitForm,
  initialData = null,
  onCancelEdit,
}) {
  const isEditing = Boolean(initialData?.id);
  const [form, setForm] = useState(() => mapInitialToState(initialData));
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setForm(mapInitialToState(initialData));
  }, [initialData]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleReset = () => {
    setForm(mapInitialToState(initialData));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.full_name.trim() || !form.phone.trim()) {
      Toast.fire({
        icon: 'warning',
        title: 'Nama lengkap dan nomor HP wajib diisi!',
      });
      return;
    }

    const payload = {
      ...(initialData?.id ? { id: initialData.id } : {}),
      full_name: form.full_name.trim(),
      nik: form.nik.trim(),
      gender: form.gender?.value || '',
      birth_date: form.birth_date,
      phone: form.phone.trim(),
      email: form.email.trim(),
      education: form.education?.value || '',
      applied_position: form.applied_position.trim(),
      expected_salary:
        form.expected_salary !== '' ? Number(form.expected_salary) : null,
      address: form.address.trim(),
      notes: form.notes.trim(),
    };

    setSubmitting(true);
    try {
      if (onSubmitForm) {
        await onSubmitForm(payload);
      } else {
        Toast.fire({
          icon: 'success',
          title: `Biodata kandidat "${payload.full_name}" siap diproses (Mock Up)`,
        });
      }
    } catch (err) {
      Toast.fire({
        icon: 'error',
        title: err?.message || 'Gagal menyimpan data kandidat',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="p-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h6 className="fw-bold text-dark mb-0">
            <i className="bi bi-person-vcard me-2 text-primary" />
            {isEditing
              ? `Edit Biodata Kandidat: ${initialData.full_name}`
              : 'Identitas & Kontak Kandidat'}
          </h6>
          {isEditing && (
            <span className="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle">
              Mode Edit
            </span>
          )}
        </div>

        <div className="row g-3 mb-4">
          <div className="col-md-6">
            <label className="form-label">
              Nama Lengkap <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              name="full_name"
              className="form-control"
              placeholder="Masukkan nama lengkap sesuai KTP"
              value={form.full_name}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="col-md-6">
            <label className="form-label">NIK (KTP)</label>
            <input
              type="text"
              name="nik"
              className="form-control"
              placeholder="16 digit NIK"
              maxLength={16}
              value={form.nik}
              onChange={handleInputChange}
            />
          </div>

          <div className="col-md-4">
            <label className="form-label">Jenis Kelamin</label>
            <Select
              options={GENDER_OPTIONS}
              value={form.gender}
              onChange={(val) => setForm((prev) => ({ ...prev, gender: val }))}
              placeholder="Pilih jenis kelamin..."
              isClearable
            />
          </div>

          <div className="col-md-4">
            <label className="form-label">Tanggal Lahir</label>
            <input
              type="date"
              name="birth_date"
              className="form-control"
              value={form.birth_date}
              onChange={handleInputChange}
            />
          </div>

          <div className="col-md-4">
            <label className="form-label">Pendidikan Terakhir</label>
            <Select
              options={EDUCATION_OPTIONS}
              value={form.education}
              onChange={(val) => setForm((prev) => ({ ...prev, education: val }))}
              placeholder="Pilih pendidikan..."
              isClearable
            />
          </div>

          <div className="col-md-6">
            <label className="form-label">
              No. HP / WhatsApp <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              name="phone"
              className="form-control"
              placeholder="Contoh: 081234567890"
              value={form.phone}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="col-md-6">
            <label className="form-label">Email</label>
            <input
              type="email"
              name="email"
              className="form-control"
              placeholder="nama@email.com"
              value={form.email}
              onChange={handleInputChange}
            />
          </div>
        </div>

        <hr className="my-4" />

        <h6 className="fw-bold text-dark mb-3">
          <i className="bi bi-briefcase me-2 text-primary" />
          Alamat &amp; Domisili
        </h6>

        <div className="row g-3">
          
          <div className="col-12">
            <label className="form-label">Alamat Domisili</label>
            <textarea
              name="address"
              rows="2"
              className="form-control"
              placeholder="Alamat lengkap tempat tinggal saat ini..."
              value={form.address}
              onChange={handleInputChange}
            />
          </div>

          <div className="col-12">
            <label className="form-label">Catatan Tambahan</label>
            <textarea
              name="notes"
              rows="2"
              className="form-control"
              placeholder="Catatan wawancara, pengalaman kerja, atau informasi lain..."
              value={form.notes}
              onChange={handleInputChange}
            />
          </div>
        </div>
      </div>

      <div className="d-flex justify-content-end gap-2 px-4 py-3 border-top bg-light">
        {isEditing ? (
          onCancelEdit && (
            <button
              type="button"
              className="btn-app btn-ghost-app"
              onClick={onCancelEdit}
              disabled={submitting}
            >
              <i className="bi bi-x-lg" /> Batal
            </button>
          )
        ) : (
          <button
            type="button"
            className="btn-app btn-ghost-app"
            onClick={handleReset}
            disabled={submitting}
          >
            <i className="bi bi-arrow-counterclockwise" /> Reset
          </button>
        )}

        <LoadingButton
          type="submit"
          loading={submitting}
          loadingText="Menyimpan..."
          icon="bi-check-lg"
        >
          {isEditing ? 'Simpan Perubahan' : 'Simpan Kandidat'}
        </LoadingButton>
      </div>
    </form>
  );
}