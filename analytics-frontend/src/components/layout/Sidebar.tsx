import React from "react";
import type { TabKey } from "../../types";
import { I } from "../icons";
import { useAuth } from "../../features/auth/AuthContext";
import { initials, avatarColor } from "../../lib/format";

interface SidebarProps {
  tab: TabKey;
  setTab: (t: TabKey) => void;
  openNewSale: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ tab, setTab, openNewSale, isOpen, onClose }: SidebarProps) {
  const { user, logout, isAdmin } = useAuth();
  const username = user?.sub ?? "user";

  const handleNav = (key: TabKey) => {
    setTab(key);
    onClose();
  };

  const items: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: "dashboard", label: "Dashboard", icon: I.home },
    { key: "sales", label: "Sales", icon: I.list },
    { key: "insights", label: "Insights", icon: I.chart },
    { key: "customers", label: "Customers", icon: I.users },
    { key: "products", label: "Products", icon: I.tag },
  ];

  const admin: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    ...(isAdmin
      ? [{ key: "admin" as TabKey, label: "Admin Panel", icon: I.shield }]
      : []),
    // { key: "settings", label: "Settings", icon: I.settings },
  ];

  const NavItem = ({
    it,
  }: {
    it: { key: TabKey; label: string; icon: React.ReactNode };
  }) => (
    <div
      className={"nav-item" + (tab === it.key ? " active" : "")}
      onClick={() => handleNav(it.key)}
    >
      <span className="nav-icon">{it.icon}</span>
      <span>{it.label}</span>
    </div>
  );

  return (
    <>
    <div className={"sidebar-scrim" + (isOpen ? " on" : "")} onClick={onClose} />
    <aside className={"sidebar" + (isOpen ? " mob-open" : "")}>
      <div className="brand">
        <div className="brand-mark">O</div>
        <div>
          <div className="brand-name">Opzin</div>
          <div className="brand-sub">Analytics</div>
        </div>
      </div>
      <div className="nav-section">Workspace</div>
      {items.map((it) => (
        <NavItem key={it.key} it={it} />
      ))}
      {isAdmin && <div className="nav-section">Admin</div>}
      {admin.map((it) => (
        <NavItem key={it.key} it={it} />
      ))}
      <div style={{ marginTop: 16, padding: "10px 8px" }}>
        <button
          className="btn btn-primary"
          style={{ width: "100%", justifyContent: "center" }}
          onClick={() => { openNewSale(); onClose(); }}
        >
          {I.plus} New sale
        </button>
      </div>
      <div className="sidebar-footer">
        <div className="avatar" style={{ background: avatarColor(username) }}>
          {initials(username)}
        </div>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div
            style={{
              fontSize: 13,
              fontWeight: 500,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {username}
          </div>
          <div style={{ fontSize: 11.5, color: "var(--muted)" }}>
            {isAdmin ? "Admin" : "User"} · Opzin Co.
          </div>
        </div>
        <button
          className="btn btn-ghost"
          style={{ padding: "0 6px", flexShrink: 0 }}
          onClick={logout}
          title="Logout"
        >
          {I.arrowRight}
        </button>
      </div>
    </aside>
    </>
  );
}
