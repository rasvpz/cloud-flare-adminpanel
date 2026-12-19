"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  navigationGroups,
  pageDescriptions,
  recentActivity,
  recentBatches,
  scanChart,
  summaryStats,
} from "@/lib/dashboard-data";

function Sidebar({ activeSection, onNavigate, isOpen }) {
  return (
    <aside className={`sidebar${isOpen ? " sidebar-open" : ""}`} aria-label="Admin navigation">
      <Link className="brand" href="/" aria-label="Cloud Flare Admin home">
        <span className="brand-mark" aria-hidden="true">
          <i className="bi bi-cloud-lightning-rain-fill" />
        </span>
        <span className="brand-copy">
          <span className="brand-name">CLOUD FLARE</span>
          <span className="brand-caption">LOYALTY ADMIN</span>
        </span>
      </Link>

      {navigationGroups.map((group) => (
        <div className="nav-group" key={group.label}>
          <div className="nav-label">{group.label}</div>
          <nav className="side-nav">
            {group.items.map((item) => (
              <button
                className={`nav-item${activeSection === item.id ? " active" : ""}`}
                key={item.id}
                type="button"
                aria-current={activeSection === item.id ? "page" : undefined}
                onClick={() => onNavigate(item.id)}
              >
                <i className={`bi ${item.icon}`} aria-hidden="true" />
                <span>{item.label}</span>
                {item.id === "redemptions" && <span className="nav-count">8</span>}
              </button>
            ))}
          </nav>
        </div>
      ))}

      <div className="sidebar-spacer" />
      <div className="sidebar-note">
        <i className="bi bi-stars" aria-hidden="true" />
        <p>
          <strong>Cloud Flare Rewards</strong>
          Every scan brings members closer to their next reward.
        </p>
      </div>
      <div className="admin-profile">
        <div className="profile-avatar" aria-hidden="true">AD</div>
        <div className="profile-copy">
          <strong>Admin User</strong>
          <span>Program administrator</span>
        </div>
      </div>
    </aside>
  );
}

function StatCard({ stat }) {
  return (
    <article className="stat-card">
      <div className="stat-top">
        <span className="stat-label">{stat.label}</span>
        <span className={`stat-icon ${stat.color}`} aria-hidden="true">
          <i className={`bi ${stat.icon}`} />
        </span>
      </div>
      <div className="stat-value">{stat.value}</div>
      <div className="stat-footer">
        <span className={`stat-change${stat.id === "generated" ? " down" : ""}`}>{stat.change}</span>
        <span>{stat.context}</span>
      </div>
    </article>
  );
}

function ScanChart() {
  const maximum = Math.max(...scanChart.map((entry) => entry.count));

  return (
    <div
      className="chart-area"
      role="img"
      aria-label="QR scans per day this week: Monday 318, Tuesday 425, Wednesday 372, Thursday 560, Friday 488, Saturday 710, Sunday 602."
    >
      <div className="chart-y-axis" aria-hidden="true">
        <span>800</span>
        <span>600</span>
        <span>400</span>
        <span>200</span>
        <span>0</span>
      </div>
      <div className="chart-plot">
        <div className="chart-grid-lines" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>
        {scanChart.map((entry) => {
          const height = Math.round((entry.count / 800) * 100);
          return (
            <div className="chart-column" key={entry.day} title={`${entry.day}: ${entry.label}`}>
              <span className="chart-value" style={{ "--bar-height": `${height}%` }}>
                {entry.count}
              </span>
              <span className="chart-bar" style={{ height: `${height}%` }} />
              <span className="chart-day">{entry.day}</span>
            </div>
          );
        })}
      </div>
      <span className="visually-hidden">Highest scan day: {scanChart.find((entry) => entry.count === maximum)?.day}.</span>
    </div>
  );
}

function BatchTable() {
  return (
    <div className="batch-table-wrap">
      <table className="batch-table">
        <thead>
          <tr>
            <th scope="col">Batch / product</th>
            <th scope="col">Serial range</th>
            <th scope="col">Scanned</th>
            <th scope="col">Created</th>
          </tr>
        </thead>
        <tbody>
          {recentBatches.map((batch) => {
            const percent = Math.round((batch.scanned / batch.total) * 100);
            return (
              <tr key={batch.id}>
                <td>
                  <span className="batch-id">{batch.id}</span>
                  <br />
                  <span className="batch-product">{batch.product}</span>
                </td>
                <td>{batch.range}</td>
                <td>
                  <div className="batch-progress" aria-label={`${batch.scanned} of ${batch.total} codes scanned`}>
                    <span className="progress-track" aria-hidden="true">
                      <span className="progress-fill" style={{ width: `${percent}%` }} />
                    </span>
                    <span>{percent}%</span>
                  </div>
                </td>
                <td>{batch.date}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function ActivityPanel({ search }) {
  const visibleActivity = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return recentActivity;
    return recentActivity.filter((item) =>
      `${item.name} ${item.detail} ${item.id}`.toLowerCase().includes(query),
    );
  }, [search]);

  return (
    <section className="panel activity-panel" aria-labelledby="activity-title">
      <div className="panel-header">
        <div>
          <h2 className="panel-title" id="activity-title">Latest activity</h2>
          <p className="panel-subtitle">Recent member transactions</p>
        </div>
        <span className="activity-count">Latest 3</span>
      </div>
      {visibleActivity.length > 0 ? (
        <div className="activity-list">
          {visibleActivity.map((item) => (
            <div className="activity-item" key={item.id}>
              <span className={`activity-icon${item.kind === "redeem" ? " redeem" : ""}`} aria-hidden="true">
                <i className={`bi ${item.kind === "redeem" ? "bi-gift" : "bi-upc-scan"}`} />
              </span>
              <div className="activity-copy">
                <strong>{item.name}</strong>
                <span>{item.detail} · {item.time}</span>
              </div>
              <span className={`activity-points${item.kind === "redeem" ? " redeem" : ""}`}>{item.points}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="activity-empty">No sample activity matches that search.</div>
      )}
    </section>
  );
}

function Overview({ search, onNavigate }) {
  return (
    <>
      <div className="stats-grid">
        {summaryStats.map((stat) => <StatCard key={stat.id} stat={stat} />)}
      </div>

      <div className="content-grid">
        <section className="panel" aria-labelledby="scan-chart-title">
          <div className="panel-header">
            <div>
              <h2 className="panel-title" id="scan-chart-title">QR scans</h2>
              <p className="panel-subtitle">Member scans across the last 7 days</p>
            </div>
            <span className="chart-key">Scans</span>
          </div>
          <ScanChart />
        </section>

        <section className="panel" aria-labelledby="batch-title">
          <div className="panel-header">
            <div>
              <h2 className="panel-title" id="batch-title">Recent QR batches</h2>
              <p className="panel-subtitle">Batch performance at a glance</p>
            </div>
            <button className="button-secondary" type="button" onClick={() => onNavigate("qr-batches")}>
              All batches <i className="bi bi-arrow-right" aria-hidden="true" />
            </button>
          </div>
          <BatchTable />
        </section>
      </div>

      <ActivityPanel search={search} />
    </>
  );
}

function Placeholder({ section }) {
  const page = navigationGroups.flatMap((group) => group.items).find((item) => item.id === section);

  return (
    <section className="placeholder" aria-live="polite">
      <div>
        <span className="placeholder-icon" aria-hidden="true">
          <i className={`bi ${page?.icon || "bi-grid-1x2-fill"}`} />
        </span>
        <h2>{page?.label || "Admin workspace"}</h2>
        <p>{pageDescriptions[section] || "Manage your loyalty program from one place."}</p>
        <span className="demo-badge">
          <i className="bi bi-info-circle" aria-hidden="true" />
          Screen coming in a later milestone
        </span>
      </div>
    </section>
  );
}

export default function AdminDashboard() {
  const [activeSection, setActiveSection] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");

  const activePage = navigationGroups
    .flatMap((group) => group.items)
    .find((item) => item.id === activeSection);
  const activeLabel = activePage?.label || "Overview";

  function navigate(section) {
    setActiveSection(section);
    setSidebarOpen(false);
  }

  return (
    <div className="admin-shell">
      <Sidebar activeSection={activeSection} onNavigate={navigate} isOpen={sidebarOpen} />
      <button
        className={`mobile-overlay${sidebarOpen ? " overlay-open" : ""}`}
        type="button"
        aria-label="Close navigation menu"
        onClick={() => setSidebarOpen(false)}
        tabIndex={sidebarOpen ? 0 : -1}
      />

      <div className="workspace">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button mobile-menu"
              type="button"
              aria-label={sidebarOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen((open) => !open)}
            >
              <i className={`bi ${sidebarOpen ? "bi-x-lg" : "bi-list"}`} aria-hidden="true" />
            </button>
            <div className="breadcrumb">Cloud Flare <span> / {activeLabel}</span></div>
          </div>
          <div className="topbar-actions">
            <label className="search-wrap">
              <span className="visually-hidden">Search recent dashboard activity</span>
              <i className="bi bi-search" aria-hidden="true" />
              <input
                className="search-input"
                type="search"
                placeholder="Search recent activity"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
            <span className="icon-button" aria-hidden="true">
              <i className="bi bi-bell" aria-hidden="true" />
              <span className="notification-dot" />
            </span>
            <div className="profile-avatar" aria-label="Admin User">AD</div>
          </div>
        </header>

        <main className="admin-content">
          <div className="page-heading">
            <div>
              <div className="eyebrow">Program overview</div>
              <h1>{activeSection === "overview" ? "Good morning, Admin" : activeLabel}</h1>
              <p>
                {activeSection === "overview"
                  ? "Here’s what’s happening with your loyalty program."
                  : pageDescriptions[activeSection]}
              </p>
            </div>
            {activeSection === "overview" && (
              <button className="button-primary" type="button" onClick={() => navigate("qr-batches")}>
                <i className="bi bi-plus-lg" aria-hidden="true" />
                Generate QR batch
              </button>
            )}
          </div>

          {activeSection === "overview" ? (
            <Overview search={search} onNavigate={navigate} />
          ) : (
            <Placeholder section={activeSection} />
          )}
        </main>
      </div>
    </div>
  );
}
