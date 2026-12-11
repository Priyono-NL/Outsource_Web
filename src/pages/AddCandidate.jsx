import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import AddCandidateForm from '../components/candidate/AddCandidateForm';
import CandidateListTable from '../components/candidate/CandidateListTable';
import { Toast } from '../utils/sweetalert';

const STORAGE_KEY = 'mockup_candidates_list';

export default function AddCandidate() {
  const [activeTab, setActiveTab] = useState('form'); // 'form' | 'list'
  const [editingCandidate, setEditingCandidate] = useState(null);
  const [candidates, setCandidates] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(candidates));
  }, [candidates]);

  const handleSaveCandidate = async (payload) => {
    if (payload.id) {
      setCandidates((prev) =>
        prev.map((item) => (item.id === payload.id ? { ...item, ...payload } : item))
      );
      setEditingCandidate(null);
      Toast.fire({
        icon: 'success',
        title: `Data kandidat "${payload.full_name}" berhasil diperbarui`,
      });
    } else {
      const newRecord = {
        ...payload,
        id: Date.now(),
      };
      setCandidates((prev) => [newRecord, ...prev]);
      Toast.fire({
        icon: 'success',
        title: `Kandidat "${newRecord.full_name}" berhasil ditambahkan ke daftar`,
      });
    }
    setActiveTab('list');
  };

  const handleStartEdit = (item) => {
    setEditingCandidate(item);
    setActiveTab('form');
  };

  const handleCancelEdit = () => {
    setEditingCandidate(null);
  };

  const handleDeleteCandidate = (id) => {
    setCandidates((prev) => prev.filter((item) => item.id !== id));
    if (editingCandidate?.id === id) {
      setEditingCandidate(null);
    }
  };

  const handleSwitchToNewForm = () => {
    setEditingCandidate(null);
    setActiveTab('form');
  };

  return (
    <div>
      <PageHeader title="Candidate">
        <div className="d-flex gap-2">
          <button
            type="button"
            className={`btn-app ${activeTab === 'form' ? 'btn-primary-app' : 'btn-ghost-app'}`}
            onClick={handleSwitchToNewForm}
          >
            <i className="bi bi-person-plus" />
            {editingCandidate ? 'Edit Kandidat' : 'Form Kandidat'}
          </button>

          <button
            type="button"
            className={`btn-app ${activeTab === 'list' ? 'btn-primary-app' : 'btn-ghost-app'}`}
            onClick={() => setActiveTab('list')}
          >
            <i className="bi bi-list-ul" /> Daftar Kandidat
            <span className="badge bg-dark text-white ms-1">{candidates.length}</span>
          </button>

          <Link to="/" className="btn-app btn-ghost-app">
            <i className="bi bi-arrow-left" /> Dashboard
          </Link>
        </div>
      </PageHeader>

      <div className="app-card">
        {activeTab === 'form' ? (
          <AddCandidateForm
            initialData={editingCandidate}
            onSubmitForm={handleSaveCandidate}
            onCancelEdit={handleCancelEdit}
          />
        ) : (
          <CandidateListTable
            candidates={candidates}
            onEditCandidate={handleStartEdit}
            onDeleteCandidate={handleDeleteCandidate}
          />
        )}
      </div>
    </div>
  );
}