import React, { Fragment, useState, useMemo, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../utils/useAuth';

const normalizePath = (p = '') => {
  if (!p) return '';
  const clean = String(p).trim();
  if (!clean) return '';
  const withSlash = clean.startsWith('/') ? clean : `/${clean}`;
  return withSlash.length > 1 && withSlash.endsWith('/')
    ? withSlash.slice(0, -1)
    : withSlash;
};

const checkHasActiveChild = (children = [], currentPathname) => {
  const target = normalizePath(currentPathname);
  return (children || []).some((child) => {
    const childPath = normalizePath(child?.path);
    if (childPath && childPath === target) {
      return true;
    }
    if (Array.isArray(child?.children) && child.children.length > 0) {
      return checkHasActiveChild(child.children, target);
    }
    return false;
  });
};

/* ── Reusable nav item (Link Tunggal) ── */
const NavItem = ({ route, isExpanded }) => {
  const menuTitle = route.title || route.label || route.name;

  if (!route.path) return null;

  return (
    <li>
      <NavLink
        to={route.path}
        end={route.path === '/'}
        title={isExpanded ? undefined : menuTitle}
        className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
      >
        <i className={`bi ${route.icon || 'bi-circle'} sidebar-icon`} />
        {isExpanded && <span className="sidebar-label">{menuTitle}</span>}
      </NavLink>
    </li>
  );
};

/* ── Komponen Folder (Dropdown) ── */
const NavFolder = ({ route, isExpanded }) => {
  const { pathname } = useLocation();
  const menuTitle = route.title || route.label || route.name;

  const hasActiveChild = useMemo(
    () => checkHasActiveChild(route.children, pathname),
    [route.children, pathname]
  );

  const [isOpen, setIsOpen] = useState(hasActiveChild);

  useEffect(() => {
    if (hasActiveChild) {
      setIsOpen(true);
    }
  }, [hasActiveChild]);

  const handleToggleFolder = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.nativeEvent && e.nativeEvent.stopImmediatePropagation) {
      e.nativeEvent.stopImmediatePropagation();
    }
    setIsOpen((prev) => !prev);
  };

  return (
    <div className="sidebar-folder-wrapper" style={{ display: 'block', width: '100%' }}>
      <button
        type="button"
        className={`sidebar-folder-btn${hasActiveChild ? ' active' : ''}`}
        title={isExpanded ? undefined : menuTitle}
        onClickCapture={handleToggleFolder}
        style={{
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: isExpanded ? 'flex-start' : 'center',
          padding: isExpanded ? '0.625rem 1.625rem' : '0.625rem 0',
          color: '#e9ecef',
          background: 'transparent',
          border: 'none',
          width: '100%',
          textAlign: isExpanded ? 'left' : 'center',
        }}
      >
        <i
          className={`bi ${route.icon || 'bi-folder'} sidebar-icon`}
          style={{ marginRight: isExpanded ? '10px' : '0' }}
        />
        {isExpanded && (
          <>
            <span className="sidebar-label">{menuTitle}</span>
            <i className={`bi bi-chevron-${isOpen ? 'down' : 'right'} ms-auto`} />
          </>
        )}
      </button>

      {isOpen && (
        <ul
          className="sidebar-sub-nav"
          style={{
            listStyle: 'none',
            margin: isExpanded ? '5px 0' : '8px 6px',
            padding: isExpanded ? '0 0 0 1.5rem' : '6px 0',
            textAlign: isExpanded ? 'left' : 'center',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
            backgroundColor: isExpanded ? 'transparent' : 'rgba(255, 255, 255, 0.05)',
            borderRadius: '8px',
          }}
        >
          {(route.children || []).map((child) => (
            <NavItem key={child.id || child.path} route={child} isExpanded={isExpanded} />
          ))}
        </ul>
      )}
    </div>
  );
};

/* ── Komponen Utama Sidebar ── */
const Sidebar = ({ isExpanded = true }) => {
  const { user } = useAuth();

  const groupedRoutes = useMemo(() => {
    const dynamicRoutes = user?.menus || [];
    const groups = [...new Set(dynamicRoutes.map((r) => r.group_no ?? r.group ?? 1))].sort(
      (a, b) => Number(a) - Number(b)
    );
    return groups.map((g) => ({
      group: g,
      routes: dynamicRoutes.filter((r) => (r.group_no ?? r.group ?? 1) === g),
    }));
  }, [user?.menus]);

  return (
    <ul className="sidebar-nav">
      {groupedRoutes.map(({ group, routes }, gi) => (
        <Fragment key={`group-${group}`}>
          {gi > 0 && (
            <li>
              <div className="sidebar-divider" />
            </li>
          )}

          {routes.map((route, index) =>
            route.children && route.children.length > 0 ? (
              <NavFolder
                key={`folder-${route.id || index}`}
                route={route}
                isExpanded={isExpanded}
              />
            ) : (
              <NavItem key={route.id || route.path} route={route} isExpanded={isExpanded} />
            )
          )}
        </Fragment>
      ))}
    </ul>
  );
};

export default Sidebar;