import { useState, useEffect, useCallback } from 'react';
import './css/bootstrap.min.css';
import './css/theme.css';

import Navbar from './components/Navbar';
import AuthPanel from './components/AuthPanel';
import HeroStele from './components/HeroStele';
import CasteOverview from './components/CasteOverview';
import JudgeSimulator from './components/JudgeSimulator';
import LawForm from './components/LawForm';
import LawList from './components/LawList';
import LawEditModal from './components/LawEditModal';
import ScrollFeatures from './components/ScrollFeatures';
import { lawsApi } from './api/lawsApi';
import { authApi } from './api/authApi';
import { clearToken, getToken, setToken as setStoredToken } from './api/client';

const BACKEND_URL = 'http://localhost:3002';

export default function App() {
  const [laws, setLaws] = useState([]);
  const [loading, setLoading] = useState(false);
  const [backendError, setBackendError] = useState(null);
  const [notification, setNotification] = useState(null);

  // State untuk modal edit (PATCH)
  const [selectedLawForEdit, setSelectedLawForEdit] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // State autentikasi JWT
  const [token, setToken] = useState(() => getToken());
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [authNotice, setAuthNotice] = useState('');

  const showToast = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification((curr) => (curr?.message === message ? null : curr));
    }, 4000);
  };

  // Muat data dari NestJS backend (GET /laws)
  const reloadLaws = useCallback(async () => {
    setLoading(true);
    setBackendError(null);
    try {
      const data = await lawsApi.getAll();
      setLaws(data);
    } catch (err) {
      setBackendError(err.message || 'Gagal tersambung ke backend NestJS (port 3002)');
    } finally {
      setLoading(false);
    }
  }, []);

  // Periksa token tersimpan di browser (localStorage) saat aplikasi dibuka
  useEffect(() => {
    const handleExpired = () => {
      setToken(null);
      setUser(null);
      setLaws([]);
      setAuthNotice('Sesi berakhir atau token tidak valid. Silakan masuk kembali.');
    };
    window.addEventListener('auth:expired', handleExpired);

    const stored = getToken();
    if (!stored) {
      setAuthReady(true);
      return () => window.removeEventListener('auth:expired', handleExpired);
    }

    authApi
      .me()
      .then((me) => {
        setUser(me);
        setToken(stored);
      })
      .catch(() => {
        clearToken();
        setToken(null);
        setUser(null);
        setAuthNotice('Sesi berakhir atau token tidak valid. Silakan masuk kembali.');
      })
      .finally(() => setAuthReady(true));

    return () => window.removeEventListener('auth:expired', handleExpired);
  }, []);

  // Muat daftar titah hanya setelah sesi terverifikasi
  useEffect(() => {
    if (!authReady || !token) {
      if (!token) setLaws([]);
      return;
    }

    let ignore = false;
    setLoading(true);
    setBackendError(null);

    lawsApi
      .getAll()
      .then((data) => {
        if (!ignore) {
          setLaws(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setBackendError(err.message || 'Gagal tersambung ke backend NestJS (port 3002)');
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [token, authReady]);

  // Masuk / daftar berhasil: simpan token JWT dan data pengguna
  const handleAuth = (userData, accessToken) => {
    setStoredToken(accessToken); // simpan JWT agar /laws bisa mengirim Authorization
    setToken(accessToken);
    setUser(userData);
    setAuthNotice('');
    setBackendError(null);
  };

  const handleLogout = () => {
    clearToken();
    setToken(null);
    setUser(null);
    setLaws([]);
    setNotification(null);
    setAuthNotice('Anda telah keluar. Silakan masuk kembali.');
  };

  // Tambah titah (POST /laws)
  const handleAddLaw = async (newLawData) => {
    const created = await lawsApi.create(newLawData);
    setLaws((prev) => [created, ...prev.filter((l) => l.id !== created.id)]);
    showToast(`Titah Pasal ${created.pasalNum} berhasil ditambahkan ke prasasti (POST 201 Created)!`);
    return created;
  };

  // Buka modal edit
  const handleOpenEdit = (law) => {
    setSelectedLawForEdit(law);
    setIsEditModalOpen(true);
  };

  // Simpan pembaharuan (PATCH /laws/:id)
  const handleSaveUpdate = async (id, updatePayload) => {
    const updated = await lawsApi.update(id, updatePayload);
    setLaws((prev) => prev.map((law) => (law.id === id ? updated : law)));
    showToast(`Titah Pasal ${updated.pasalNum} berhasil diperbarui (PATCH 200 OK)!`);
    return updated;
  };

  // Hapus titah (DELETE /laws/:id)
  const handleDeleteLaw = async (id) => {
    const target = laws.find((l) => l.id === id);
    const confirmDelete = window.confirm(
      `Apakah Anda yakin ingin menghapus Titah Pasal ${target?.pasalNum || id} dari prasasti monolit?`
    );
    if (!confirmDelete) return;

    try {
      await lawsApi.remove(id);
      setLaws((prev) => prev.filter((law) => law.id !== id));
      showToast(`Titah Pasal ${target?.pasalNum || id} berhasil dihapus dari prasasti (DELETE 200 OK)!`, 'warning');
    } catch (err) {
      alert(`Gagal menghapus: ${err.message}`);
    }
  };

  const awilumCount = laws.filter((l) => l.caste === 'Awilum').length;
  const mushkenumCount = laws.filter((l) => l.caste === 'Mushkenum').length;
  const wardumCount = laws.filter((l) => l.caste === 'Wardum').length;

  if (!authReady) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center">
        <div className="text-center">
          <div className="spinner-border text-gold mb-3" role="status" />
          <p className="text-sandstone font-monospace mb-0">Memeriksa sesi...</p>
        </div>
      </div>
    );
  }

  if (!token || !user) {
    return <AuthPanel onAuth={handleAuth} notice={authNotice} />;
  }

  return (
    <>
      <ScrollFeatures />
      <Navbar user={user} onLogout={handleLogout} />

      {/* Bar Notifikasi / Toast */}
      {notification && (
        <div
          className={`position-fixed top-0 end-0 p-3 m-3 alert alert-${notification.type} shadow font-monospace`}
          style={{ zIndex: 9999, maxWidth: '420px', border: '1px solid var(--gold)' }}
        >
          <div className="d-flex justify-content-between align-items-center">
            <span>{notification.message}</span>
            <button
              type="button"
              className="btn-close ms-2"
              onClick={() => setNotification(null)}
              aria-label="Tutup"
            />
          </div>
        </div>
      )}

      <main className="py-5">
        <div className="container">
          {/* Status Koneksi Backend Banner */}
          <div className="mb-4 d-flex justify-content-between align-items-center p-3 card-babylon border-gold flex-wrap gap-2">
            <div className="d-flex align-items-center gap-2">
              <span
                className="badge rounded-circle p-2"
                style={{ backgroundColor: backendError ? '#e74c3c' : '#2ecc71' }}
              />
              <span className="font-monospace small text-sandstone">
                Status Backend:{' '}
                {backendError ? (
                  <strong className="text-danger">Terputus ({backendError})</strong>
                ) : (
                  <strong className="text-success">
                    Terhubung ke NestJS API ({BACKEND_URL}/laws)
                  </strong>
                )}
              </span>
            </div>
            <button
              type="button"
              onClick={reloadLaws}
              className="btn btn-sm btn-hammurabi-outline py-1 px-3"
            >
              🔄 Sinkronkan Ulang Data
            </button>
          </div>

          <HeroStele />

          <CasteOverview
            total={laws.length}
            awilumCount={awilumCount}
            mushkenumCount={mushkenumCount}
            wardumCount={wardumCount}
          />

          <JudgeSimulator onAdoptVerdict={handleAddLaw} />

          <LawForm onAddLaw={handleAddLaw} />

          {loading ? (
            <div className="card-babylon text-center py-5 mb-5">
              <div className="spinner-border text-gold mb-3" role="status" />
              <p className="text-sandstone font-monospace mb-0">
                Memuat prasasti hukum dari NestJS backend...
              </p>
            </div>
          ) : (
            <LawList
              laws={laws}
              onDeleteLaw={handleDeleteLaw}
              onEditLaw={handleOpenEdit}
            />
          )}
        </div>
      </main>

      {isEditModalOpen && selectedLawForEdit && (
        <LawEditModal
          key={selectedLawForEdit.id}
          law={selectedLawForEdit}
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setSelectedLawForEdit(null);
          }}
          onSave={handleSaveUpdate}
        />
      )}

      <footer className="site-footer py-4 mt-5 border-top border-secondary text-center small text-muted">
        <div className="container">
          <p className="mb-1 text-sandstone font-monospace">
            The Code of Hammurabi · Fullstack NestJS + React · JWT Auth &amp; RESTful CRUD
          </p>
          <p className="mb-0 text-muted" style={{ fontSize: '0.8rem' }}>
            Prasasti Diorit Hitam Abad ke-18 SM · R.F. Harper Translation &amp; Analisis Sosial Babilonia
          </p>
        </div>
      </footer>
    </>
  );
}
