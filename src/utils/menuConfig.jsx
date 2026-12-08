import React, { lazy, Suspense, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from './useAuth';

const pageModules = import.meta.glob('../pages/**/*.jsx');

export const normalizeRoutePath = (p = '') => {
  if (!p) return '/';
  const clean = String(p).trim();
  if (!clean) return '/';
  const withSlash = clean.startsWith('/') ? clean : `/${clean}`;
  return withSlash.length > 1 && withSlash.endsWith('/')
    ? withSlash.slice(0, -1)
    : withSlash;
};

// Mengubah nama file menjadi kebab-case lowercase (contoh: OsActive.jsx -> /os-active)
const filePathToRoutePath = (filePath) => {
  const relative = filePath
    .replace(/^\.\.\/pages\//, '')
    .replace(/\.jsx$/i, '');

  if (relative.toLowerCase() === 'dashboard' || relative.toLowerCase() === 'index') {
    return '/';
  }

  const segments = relative.split('/').map((seg) =>
    seg
      .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
      .replace(/[\s_]+/g, '-')
      .toLowerCase()
  );

  return normalizeRoutePath(`/${segments.join('/')}`);
};

const buildRegistryFromPages = () => {
  const registry = {};
  const paths = [];

  Object.entries(pageModules).forEach(([filePath, loader]) => {
    const fileName = filePath.split('/').pop() || '';
    if (fileName.startsWith('_')) return;

    const routePath = filePathToRoutePath(filePath);
    const LazyPage = lazy(loader);
    registry[routePath] = <LazyPage />;
    paths.push(routePath);
  });

  paths.sort((a, b) => a.localeCompare(b));
  return { registry, paths };
};

const { registry: autoRegistry, paths: autoPaths } = buildRegistryFromPages();

export const detectedPagePaths = autoPaths;

const flattenMenus = (menus = []) => {
  const result = [];
  const walk = (items) => {
    for (const item of items || []) {
      result.push(item);
      if (Array.isArray(item.children) && item.children.length > 0) {
        walk(item.children);
      }
    }
  };
  walk(menus);
  return result;
};

export const DynamicDbPage = () => {
  const { pathname } = useLocation();
  const { user } = useAuth();

  const matchedMenu = useMemo(() => {
    const current = normalizeRoutePath(pathname);
    const allMenus = flattenMenus(user?.menus || []);
    return allMenus.find((m) => m.path && normalizeRoutePath(m.path) === current) || null;
  }, [pathname, user?.menus]);

  const title = matchedMenu?.title || 'Halaman Modul';
  const icon = matchedMenu?.icon || 'bi-ui-checks-grid';

  return (
    <div className="app-card p-4">
      <div className="d-flex align-items-center justify-content-between border-bottom pb-3 mb-3">
        <div className="d-flex align-items-center gap-3">
          <div
            className="d-inline-flex align-items-center justify-content-center rounded-3 bg-primary-subtle text-primary"
            style={{ width: 42, height: 42, fontSize: 18 }}
          >
            <i className={`bi ${icon}`} />
          </div>
          <div>
            <h5 className="fw-bold mb-0">{title}</h5>
            <small className="text-muted">
              Path DB: <code>{pathname}</code>
            </small>
          </div>
        </div>
        <span className="badge bg-info-subtle text-info-emphasis border border-info-subtle">
          Belum Ada File Page
        </span>
      </div>

      <p className="text-muted mb-0">
        Buat file di <code>src/pages/</code> sesuai path ini agar halaman aslinya terpanggil otomatis.
      </p>
    </div>
  );
};

export const componentRegistry = {
  ...autoRegistry,
};

export const resolveRouteElement = (path) => {
  // Cek kecocokan persis (case-sensitive untuk path camelCase seperti /reportHarian)
  if (componentRegistry[path]) {
    return componentRegistry[path];
  }
  const cleanPath = normalizeRoutePath(path).toLowerCase();
  const matchedKey = Object.keys(componentRegistry).find(
    (k) => normalizeRoutePath(k).toLowerCase() === cleanPath
  );
  if (matchedKey) {
    return componentRegistry[matchedKey];
  }
  return <DynamicDbPage />;
};

export const renderRegisteredElement = (element) => (
  <Suspense
    fallback={
      <div className="d-flex justify-content-center align-items-center py-5 w-100">
        <div className="spinner-border text-primary" role="status" />
      </div>
    }
  >
    {element}
  </Suspense>
);