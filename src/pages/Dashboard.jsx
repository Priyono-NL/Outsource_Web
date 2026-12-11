import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../utils/useAuth';

const TILE_PALETTE = [
  { accentBg: 'rgba(59, 130, 246, 0.12)', accentColor: '#2563eb' },
  { accentBg: 'rgba(245, 158, 11, 0.14)', accentColor: '#d97706' },
  { accentBg: 'rgba(34, 197, 94, 0.12)', accentColor: '#16a34a' },
  { accentBg: 'rgba(139, 92, 246, 0.12)', accentColor: '#7c3aed' },
  { accentBg: 'rgba(239, 68, 68, 0.12)', accentColor: '#dc2626' },
  { accentBg: 'rgba(14, 165, 233, 0.12)', accentColor: '#0284c7' },
];

const MODULE_META = {
  'master os': {
    code: 'MASTER OS',
    description: 'Dashboard OS, employment OS, kartu absen, cost center, dan data personil.',
    footerLabel: 'Master OS',
  },
  'karyawan tetap/kontrak': {
    code: 'KARYAWAN',
    description: 'Data dan pengelolaan karyawan tetap maupun kontrak.',
    footerLabel: 'Employment',
  },
  'transaksional': {
    code: 'TRANSAKSIONAL',
    description: 'Alokasi kantin, medical, training, BAC OS, dan guest list.',
    footerLabel: 'Transaksional',
  },
  'report': {
    code: 'REPORT',
    description: 'Laporan data OS aktif, absensi, summary harian, dan manpower.',
    footerLabel: 'Laporan',
  },
  'vendor/kontraktor': {
    code: 'VENDOR',
    description: 'Monitoring absensi vendor dan laporan absensi vendor/kontraktor.',
    footerLabel: 'Vendor / Kontraktor',
  },
  'master data': {
    code: 'MASTER DATA',
    description: 'Master cost center, kantin, sub company, training, medical, dan terminal.',
    footerLabel: 'Master Data',
  },
  'attendance': {
    code: 'ATTENDANCE',
    description: 'Rekap dan laporan kehadiran / BAC attendance.',
    footerLabel: 'Attendance',
  },
  'recruitment': {
    code: 'RECRUITMENT',
    description: 'Form isian biodata kandidat, verifikasi, pengajuan, dan konversi.',
    footerLabel: 'Recruitment',
  },
  'app menus': {
    code: 'SYSTEM MENU',
    description: 'Pengaturan struktur menu aplikasi dan pengelompokan navigasi.',
    footerLabel: 'App Menus',
  },
  'user access': {
    code: 'USER ACCESS',
    description: 'Pengaturan role dan hak akses pengguna aplikasi.',
    footerLabel: 'User Access',
  },
  'hak akses & role': {
    code: 'ROLE PERMISSION',
    description: 'Matriks hak akses menu dan izin CRUD per role.',
    footerLabel: 'Role Permission',
  },
};

const toRoutePath = (p) => {
  if (!p) return null;
  const trimmed = String(p).trim();
  if (!trimmed) return null;
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
};

const findFirstChildPath = (children = []) => {
  for (const child of children || []) {
    const childPath = toRoutePath(child?.path);
    if (childPath && childPath !== '/') {
      return childPath;
    }
    if (Array.isArray(child?.children) && child.children.length > 0) {
      const nested = findFirstChildPath(child.children);
      if (nested) return nested;
    }
  }
  return null;
};

const findDashboardChildPath = (children = []) => {
  for (const child of children || []) {
    const childPath = toRoutePath(child?.path);
    const titleLower = (child?.title || '').toLowerCase();
    if (childPath === '/os-dashboard' || titleLower.includes('dashboard')) {
      return childPath || '/os-dashboard';
    }
    if (Array.isArray(child?.children) && child.children.length > 0) {
      const nested = findDashboardChildPath(child.children);
      if (nested) return nested;
    }
  }
  return null;
};

const resolveModuleTargetPath = (menu) => {
  const directPath = toRoutePath(menu?.path);
  if (directPath && directPath !== '/') {
    return directPath;
  }

  const children = Array.isArray(menu?.children) ? menu.children : [];
  const dashboardChild = findDashboardChildPath(children);
  if (dashboardChild) {
    return dashboardChild;
  }

  return findFirstChildPath(children) || '/os-dashboard';
};

const Dashboard = () => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');

  const moduleTiles = useMemo(() => {
    const rawMenus = Array.isArray(user?.menus)
      ? user.menus.filter((m) => {
          const p = toRoutePath(m?.path);
          const hasChildren = Array.isArray(m?.children) && m.children.length > 0;
          return p !== '/' || hasChildren;
        })
      : [];

    return rawMenus.map((menu, index) => {
      const palette = TILE_PALETTE[index % TILE_PALETTE.length];
      const titleKey = (menu.title || '').trim().toLowerCase();
      const meta = MODULE_META[titleKey];
      const targetPath = resolveModuleTargetPath(menu);

      return {
        id: menu.id || `mod-${index}`,
        title: menu.title || 'Modul',
        code: meta?.code || (menu.title || 'MODUL').toUpperCase(),
        description: meta?.description || `Buka modul ${menu.title}.`,
        path: targetPath,
        icon: menu.icon || 'bi-grid',
        footerLabel: meta?.footerLabel || menu.title || 'Buka Modul',
        ...palette,
      };
    });
  }, [user?.menus]);

  const filteredTiles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return moduleTiles;
    return moduleTiles.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q)
    );
  }, [moduleTiles, searchQuery]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">HALAMAN UTAMA</h1>
          <div className="text-muted" style={{ fontSize: '12.5px', marginTop: '2px' }}>
            Selamat datang, <strong>{user?.nama || user?.email || 'User'}</strong> — pilih modul yang ingin diakses.
          </div>
        </div>

        <div className="page-search">
          <i className="bi bi-search search-icon" />
          <input
            type="text"
            placeholder="Cari modul..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {filteredTiles.length === 0 ? (
        <div className="app-card empty-state">
          <i className="bi bi-grid" style={{ fontSize: 28, display: 'block', marginBottom: 8 }} />
          Tidak ada modul yang cocok dengan kata kunci &ldquo;{searchQuery}&rdquo;.
        </div>
      ) : (
        <div className="row g-3">
          {filteredTiles.map((tile) => (
            <div key={tile.id} className="col-12 col-sm-6 col-lg-4">
              <Link to={tile.path} className="form-tile-card text-decoration-none">
                <div>
                  <div className="form-tile-top mb-3">
                    <div
                      className="form-tile-icon"
                      style={{
                        backgroundColor: tile.accentBg,
                        color: tile.accentColor,
                      }}
                    >
                      <i className={`bi ${tile.icon}`} />
                    </div>
                    <span className="badge bg-light text-secondary border">
                      {tile.code}
                    </span>
                  </div>

                  <h2 className="form-tile-title">{tile.title}</h2>
                  <p className="form-tile-desc">{tile.description}</p>
                </div>

                <div className="form-tile-footer">
                  <span>
                    <i className="bi bi-arrow-right-circle me-1" />
                    Buka Modul
                  </span>
                  <span className="text-muted fw-normal" style={{ fontSize: '11px' }}>
                    {tile.footerLabel}
                  </span>
                </div>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;