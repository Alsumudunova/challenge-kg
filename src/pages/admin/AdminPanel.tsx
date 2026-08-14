import { useEffect, useState } from "react";
import {
  listAllUsers,
  setUserRole,
  listAllChallenges,
  adminDeleteChallenge,
  listReports,
  resolveReport,
  getPlatformStats,
  type PlatformStats,
} from "../../services/admin.service";
import type { AppUser, Challenge, Report } from "../../types";
import PageLoading from "../../components/ui/PageLoading";
import EmptyState from "../../components/ui/EmptyState";
import "./AdminPanel.css";

type Tab = "stats" | "users" | "challenges" | "reports";

export default function AdminPanel() {
  const [tab, setTab] = useState<Tab>("stats");

  return (
    <div className="container section admin-panel">
      <h1 className="section-title">Admin Panel</h1>
      <div className="sort-row">
        <button className={`chip${tab === "stats" ? " active" : ""}`} onClick={() => setTab("stats")}>
          📊 Статистика
        </button>
        <button className={`chip${tab === "users" ? " active" : ""}`} onClick={() => setTab("users")}>
          👥 Колдонуучулар
        </button>
        <button className={`chip${tab === "challenges" ? " active" : ""}`} onClick={() => setTab("challenges")}>
          🔥 Challenge'дер
        </button>
        <button className={`chip${tab === "reports" ? " active" : ""}`} onClick={() => setTab("reports")}>
          🚩 Даттануулар
        </button>
      </div>

      {tab === "stats" && <StatsTab />}
      {tab === "users" && <UsersTab />}
      {tab === "challenges" && <ChallengesTab />}
      {tab === "reports" && <ReportsTab />}
    </div>
  );
}

function StatsTab() {
  const [stats, setStats] = useState<PlatformStats | null>(null);

  useEffect(() => {
    getPlatformStats().then(setStats);
  }, []);

  if (!stats) return <PageLoading />;

  return (
    <div className="admin-stats-grid">
      <div className="card admin-stat-card">
        <strong>{stats.usersCount}</strong>
        <span>колдонуучу</span>
      </div>
      <div className="card admin-stat-card">
        <strong>{stats.challengesCount}</strong>
        <span>challenge</span>
      </div>
      <div className="card admin-stat-card">
        <strong>{stats.activeParticipationsCount}</strong>
        <span>активдүү катышуу</span>
      </div>
    </div>
  );
}

function UsersTab() {
  const [users, setUsers] = useState<AppUser[] | null>(null);

  async function load() {
    setUsers(await listAllUsers());
  }

  useEffect(() => {
    load();
  }, []);

  async function toggleRole(u: AppUser) {
    await setUserRole(u.id, u.role === "admin" ? "user" : "admin");
    load();
  }

  if (users === null) return <PageLoading />;
  if (users.length === 0) return <EmptyState icon="👥" title="Колдонуучу жок" />;

  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Аты</th>
            <th>Email</th>
            <th>XP</th>
            <th>Ролу</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.name}</td>
              <td>{u.email}</td>
              <td>{u.points}</td>
              <td>
                <span className={`badge ${u.role === "admin" ? "badge-orange" : "badge-navy"}`}>{u.role}</span>
              </td>
              <td>
                <button className="btn btn-outline btn-sm" onClick={() => toggleRole(u)}>
                  {u.role === "admin" ? "Adminдиктен алуу" : "Admin кылуу"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ChallengesTab() {
  const [challenges, setChallenges] = useState<Challenge[] | null>(null);

  async function load() {
    setChallenges(await listAllChallenges());
  }

  useEffect(() => {
    load();
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("Бул challenge'ди өчүрөсүзбү?")) return;
    await adminDeleteChallenge(id);
    load();
  }

  if (challenges === null) return <PageLoading />;
  if (challenges.length === 0) return <EmptyState icon="🔥" title="Challenge жок" />;

  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Аталышы</th>
            <th>Автор</th>
            <th>Катышуучу</th>
            <th>Статус</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {challenges.map((c) => (
            <tr key={c.id}>
              <td>{c.title}</td>
              <td>{c.authorName}</td>
              <td>{c.participantsCount}</td>
              <td>{c.status}</td>
              <td>
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c.id)}>
                  Өчүрүү
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ReportsTab() {
  const [reports, setReports] = useState<Report[] | null>(null);

  async function load() {
    setReports(await listReports());
  }

  useEffect(() => {
    load();
  }, []);

  async function handleResolve(id: string) {
    await resolveReport(id);
    load();
  }

  if (reports === null) return <PageLoading />;
  if (reports.length === 0) return <EmptyState icon="🚩" title="Даттануу жок" description="Азырынча эч ким эч нерсеге даттанган жок." />;

  return (
    <div className="stack">
      {reports.map((r) => (
        <div key={r.id} className="card admin-report-row">
          <div>
            <strong>{r.targetType}</strong> — {r.reason}
            <p className="admin-report-status">{r.status === "resolved" ? "✅ Чечилди" : "⏳ Ачык"}</p>
          </div>
          {r.status === "open" && (
            <button className="btn btn-primary btn-sm" onClick={() => handleResolve(r.id)}>
              Чечилди деп белгилөө
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
