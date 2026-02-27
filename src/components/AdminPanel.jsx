import React, { useEffect, useMemo, useState } from 'react';
import '../style/AdminPanel.css';
import '../style/AdminPanelToast.css';
import { FaTimes, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';

const ADMIN_API = 'http://172.20.10.2:8080/api/admin';

const AdminPanel = ({ currentUser }) => {
  const [loading, setLoading] = useState(false);
  const [usersLoading, setUsersLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [recentUsers, setRecentUsers] = useState([]);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [publicFilter, setPublicFilter] = useState('');
  const [sortField, setSortField] = useState('createdAt');
  const [sortDirection, setSortDirection] = useState('desc');

  const adminId = currentUser?.id;

  const [activeAdminTab, setActiveAdminTab] = useState("users");
  const [logLevel, setLogLevel] = useState("INFO");
  const [logLines, setLogLines] = useState(300);
  const [logText, setLogText] = useState("");
  const [logLoading, setLogLoading] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);

  const [logSearch, setLogSearch] = useState("");
  const [logWrap, setLogWrap] = useState(true);

  const [toast, setToast] = useState({ open: false, type: 'success', message: '' });
  const [highlightUsers, setHighlightUsers] = useState({});
  const [panelShake, setPanelShake] = useState(false);

  const anyLoading = useMemo(
    () => loading || usersLoading || logLoading,
    [loading, usersLoading, logLoading]
  );

  const showToast = (type, message) => {
    setToast({ open: true, type, message });
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => {
      setToast((t) => ({ ...t, open: false }));
    }, 3500);
  };

  const shakePanel = () => {
    setPanelShake(true);
    window.setTimeout(() => setPanelShake(false), 450);
  };

  const pulseUserRow = (userId, type = 'success') => {
    setHighlightUsers((prev) => ({ ...prev, [userId]: type }));
    window.setTimeout(() => {
      setHighlightUsers((prev) => {
        const next = { ...prev };
        delete next[userId];
        return next;
      });
    }, 1200);
  };

  const buildUsersUrl = () => {
    const params = new URLSearchParams();
    params.append('adminId', adminId);

    if (searchQuery.trim()) params.append('q', searchQuery.trim());
    if (roleFilter) params.append('role', roleFilter);
    if (publicFilter) params.append('isPublic', publicFilter);
    if (sortField) params.append('sort', sortField);
    if (sortDirection) params.append('direction', sortDirection);

    return `${ADMIN_API}/users?${params.toString()}`;
  };

  const loadLogs = async () => {
    if (!adminId) return;
    try {
      setLogLoading(true);
      const res = await fetch(
        `${ADMIN_API}/logs?adminId=${adminId}&level=${logLevel}&lines=${logLines}`
      );
      const text = await res.text();
      if (!res.ok) {
        shakePanel();
        showToast('error', text || "Логты оқу қатесі");
        return;
      }
      setLogText(text);
      showToast('success', 'Лог жаңартылды');
    } catch (e) {
      shakePanel();
      showToast('error', "Серверге қосылу мүмкін болмады");
    } finally {
      setLogLoading(false);
    }
  };

  const displayedLogs = useMemo(() => {
    if (!logSearch.trim()) return logText;
    const q = logSearch.toLowerCase();
    return (logText || "")
      .split("\n")
      .filter(line => line.toLowerCase().includes(q))
      .join("\n");
  }, [logText, logSearch]);

  const copyLogs = async () => {
    try {
      await navigator.clipboard.writeText(displayedLogs || "");
      showToast('success', "Лог көшірілді");
    } catch {
      shakePanel();
      showToast('error', "Көшіру мүмкін болмады");
    }
  };

  const downloadLogs = () => {
    const blob = new Blob([displayedLogs || ""], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `logs-${logLevel.toLowerCase()}-${Date.now()}.log`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('success', 'Жүктеу басталды');
  };

  const loadStats = async () => {
    if (!adminId) return;
    try {
      setLoading(true);
      setError('');
      const [overviewRes, recentRes] = await Promise.all([
        fetch(`${ADMIN_API}/stats/overview?adminId=${adminId}`),
        fetch(`${ADMIN_API}/stats/recent-users?adminId=${adminId}`)
      ]);

      if (overviewRes.ok) {
        const overview = await overviewRes.json();
        setStats(overview);
      } else {
        const errText = await overviewRes.text();
        console.error('Overview stats error:', errText);
        shakePanel();
        showToast('error', errText || 'Статистиканы оқу қатесі');
      }

      if (recentRes.ok) {
        const recent = await recentRes.json();
        setRecentUsers(recent);
      } else {
        const errText = await recentRes.text();
        console.error('Recent users error:', errText);
        shakePanel();
        showToast('error', errText || 'Соңғы пайдаланушыларды оқу қатесі');
      }
    } catch (e) {
      console.error('Stats loading error:', e);
      setError('Статистиканы жүктеу кезінде қате пайда болды.');
      shakePanel();
      showToast('error', 'Статистиканы жүктеу кезінде қате пайда болды');
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    if (!adminId) return;
    try {
      setUsersLoading(true);
      setError('');
      const url = buildUsersUrl();
      const res = await fetch(url);

      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      } else if (res.status === 403) {
        const errText = await res.text();
        setError(errText || 'Сізде админ құқығы жоқ');
        shakePanel();
        showToast('error', errText || 'Сізде админ құқығы жоқ');
      } else {
        const errText = await res.text();
        setError(errText || 'Пайдаланушылар тізімін жүктеу кезінде қате');
        shakePanel();
        showToast('error', errText || 'Пайдаланушылар тізімін жүктеу қатесі');
      }
    } catch (e) {
      console.error('Users loading error:', e);
      setError('Пайдаланушыларды жүктеу кезінде қате пайда болды.');
      shakePanel();
      showToast('error', 'Пайдаланушыларды жүктеу кезінде қате пайда болды');
    } finally {
      setUsersLoading(false);
    }
  };

  useEffect(() => {
    if (!adminId) return;
    loadStats();
    loadUsers();
  }, [adminId]);

  useEffect(() => {
    if (!autoRefresh || activeAdminTab !== "logs") return;
    const t = setInterval(() => loadLogs(), 3000);
    return () => clearInterval(t);
  }, [autoRefresh, activeAdminTab, logLevel, logLines]);

  useEffect(() => {
    if (!adminId) return;
    loadUsers();
  }, [searchQuery, roleFilter, publicFilter, sortField, sortDirection]);

  useEffect(() => {
    if (!adminId) return;
    if (activeAdminTab === "logs") loadLogs();
  }, [activeAdminTab, adminId, logLevel, logLines]);

  const handleChangeRole = async (userId, newRole) => {
    if (!adminId) return;

    const confirm = window.confirm(
      `Осы пайдаланушының ролін "${newRole}" етуге сенімдісіз бе?`
    );
    if (!confirm) return;

    try {
      const res = await fetch(`${ADMIN_API}/users/${userId}/role?adminId=${adminId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: newRole })
      });

      if (res.ok) {
        const updated = await res.json();
        setUsers(prev => prev.map(u => (u.id === updated.id ? updated : u)));
        pulseUserRow(userId, 'success');
        showToast('success', 'Роль сәтті өзгертілді');
      } else {
        const errText = await res.text();
        pulseUserRow(userId, 'error');
        shakePanel();
        showToast('error', errText || 'Рольді өзгерту сәтсіз аяқталды');
      }
    } catch (e) {
      console.error('Change role error:', e);
      pulseUserRow(userId, 'error');
      shakePanel();
      showToast('error', 'Рольді өзгерту кезінде сервер қатесі шықты');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!adminId) return;

    const confirm = window.confirm('Осы пайдаланушыны админ ретінде толық жойғыңыз келе ме?');
    if (!confirm) return;

    try {
      const res = await fetch(`${ADMIN_API}/users/${userId}?adminId=${adminId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setUsers(prev => prev.filter(u => u.id !== userId));
        showToast('success', 'Пайдаланушы сәтті жойылды');
      } else {
        const errText = await res.text();
        pulseUserRow(userId, 'error');
        shakePanel();
        showToast('error', errText || 'Пайдаланушыны жою сәтсіз аяқталды');
      }
    } catch (e) {
      console.error('Delete user error:', e);
      pulseUserRow(userId, 'error');
      shakePanel();
      showToast('error', 'Пайдаланушыны жою кезінде сервер қатесі шықты');
    }
  };

  return (
    <div className={`admin-panel ${panelShake ? 'admin-shake' : ''}`}>
      {toast.open && (
        <div className={`toast ${toast.type}`}>
          <div className="toast-icon">
            {toast.type === 'success' ? <FaCheckCircle /> : <FaExclamationTriangle />}
          </div>
          <div className="toast-message">{toast.message}</div>
          <button className="toast-close" onClick={() => setToast((t) => ({ ...t, open: false }))}>
            <FaTimes />
          </button>
        </div>
      )}

      <div className="admin-panel-inner">
        <header className="admin-header">
          <div className="admin-header-left">
            <h2 className="admin-title">Админ панель</h2>
            <p className="admin-subtitle">
              Пайдаланушыларды, ролдерді және жалпы статистиканы басқару
            </p>
          </div>

          <div className="admin-header-right">
            <button
              type="button"
              className="admin-refresh-btn"
              onClick={() => {
                loadStats();
                loadUsers();
                showToast('success', 'Қайта жүктеу орындалды');
              }}
              disabled={anyLoading}
            >
              Қайта жүктеу
            </button>
          </div>
        </header>

        {error && (
          <div className="admin-error-banner">
            {error}
          </div>
        )}

        <div className="admin-layout">
          <section className="admin-stats-section">
            <h3 className="admin-section-title">Жалпы статистика</h3>

            {loading && !stats && (
              <div className="admin-loading-text">Статистика жүктелуде...</div>
            )}

            {stats && (
              <div className="admin-stats-grid">
                <div className="admin-stat-card">
                  <div className="admin-stat-label">Барлық пайдаланушылар</div>
                  <div className="admin-stat-value">{stats.totalUsers}</div>
                </div>

                <div className="admin-stat-card">
                  <div className="admin-stat-label">Ашық (public) аккаунттар</div>
                  <div className="admin-stat-value">{stats.publicUsers}</div>
                </div>

                <div className="admin-stat-card">
                  <div className="admin-stat-label">Жабық (private) аккаунттар</div>
                  <div className="admin-stat-value">{stats.privateUsers}</div>
                </div>

                <div className="admin-stat-card">
                  <div className="admin-stat-label">Админдер саны</div>
                  <div className="admin-stat-value">{stats.adminCount}</div>
                </div>
              </div>
            )}

            <div className="admin-recent-users">
              <h4 className="admin-subsection-title">Соңғы тіркелген пайдаланушылар</h4>
              {recentUsers.length === 0 && (
                <div className="admin-empty-text">
                  Соңғы уақытта тіркелген пайдаланушылар жоқ
                </div>
              )}
              {recentUsers.length > 0 && (
                <ul className="admin-recent-users-list">
                  {recentUsers.map(u => (
                    <li key={u.id} className="admin-recent-user-item">
                      <div className="admin-recent-user-main">
                        <span className="admin-recent-user-name">
                          {u.name || u.username || 'Аты жоқ'}
                        </span>
                        {u.email && (
                          <span className="admin-recent-user-email">
                            {u.email}
                          </span>
                        )}
                      </div>
                      <div className="admin-recent-user-meta">
                        <span className="admin-badge admin-badge-role">
                          {u.role || 'USER'}
                        </span>
                        {u.isPublic ? (
                          <span className="admin-badge admin-badge-public">
                            PUBLIC
                          </span>
                        ) : (
                          <span className="admin-badge admin-badge-private">
                            PRIVATE
                          </span>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          <section className="admin-users-section">
            <div className="admin-users-header-row">
              <h3 className="admin-section-title">Пайдаланушылар</h3>
            </div>

            <div className="admin-filters-row">
              <div className="admin-filter-group">
                <label className="admin-filter-label">Іздеу</label>
                <input
                  type="text"
                  className="admin-input"
                  placeholder="Аты, логин немесе email бойынша"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="admin-filter-group">
                <label className="admin-filter-label">Роль</label>
                <select
                  className="admin-select"
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                >
                  <option value="">Барлығы</option>
                  <option value="ADMIN">ADMIN</option>
                  <option value="USER">USER</option>
                </select>
              </div>

              <div className="admin-filter-group">
                <label className="admin-filter-label">Көрінуі</label>
                <select
                  className="admin-select"
                  value={publicFilter}
                  onChange={(e) => setPublicFilter(e.target.value)}
                >
                  <option value="">Барлығы</option>
                  <option value="true">Public</option>
                  <option value="false">Private</option>
                </select>
              </div>

              <div className="admin-filter-group">
                <label className="admin-filter-label">Сорттау</label>
                <select
                  className="admin-select"
                  value={sortField}
                  onChange={(e) => setSortField(e.target.value)}
                >
                  <option value="createdAt">Тіркелген уақыты</option>
                  <option value="username">Username</option>
                  <option value="email">Email</option>
                </select>
              </div>

              <div className="admin-filter-group">
                <label className="admin-filter-label">Бағыт</label>
                <select
                  className="admin-select"
                  value={sortDirection}
                  onChange={(e) => setSortDirection(e.target.value)}
                >
                  <option value="desc">Кемуі (жаңа → ескі)</option>
                  <option value="asc">Өсуі (ескі → жаңа)</option>
                </select>
              </div>
            </div>

            <div className="admin-tabs">
              <button
                className={`admin-tab-btn ${activeAdminTab === "users" ? "active" : ""}`}
                onClick={() => setActiveAdminTab("users")}
              >
                Users
              </button>
              <button
                className={`admin-tab-btn ${activeAdminTab === "logs" ? "active" : ""}`}
                onClick={() => setActiveAdminTab("logs")}
              >
                Logs
              </button>
            </div>

            {activeAdminTab === "logs" && (
              <div className="admin-logs">
                <div className="admin-logs-toolbar">
                  <div className="admin-logs-left">
                    <div className="admin-pill-group">
                      <button className={`admin-pill ${logLevel==="INFO"?"active":""}`} onClick={()=>setLogLevel("INFO")}>INFO</button>
                      <button className={`admin-pill ${logLevel==="DEBUG"?"active":""}`} onClick={()=>setLogLevel("DEBUG")}>DEBUG</button>
                      <button className={`admin-pill ${logLevel==="ERROR"?"active":""}`} onClick={()=>setLogLevel("ERROR")}>ERROR</button>
                    </div>

                    <label className="admin-logs-label">
                      Lines
                      <input
                        className="admin-input admin-input-sm"
                        type="number"
                        min={50}
                        max={2000}
                        value={logLines}
                        onChange={(e) => setLogLines(Number(e.target.value))}
                      />
                    </label>

                    <label className="admin-logs-label">
                      Search
                      <input
                        className="admin-input admin-input-sm"
                        type="text"
                        placeholder="error, userId, rid..."
                        value={logSearch}
                        onChange={(e) => setLogSearch(e.target.value)}
                      />
                    </label>

                    <label className="admin-logs-checkbox">
                      <input type="checkbox" checked={autoRefresh} onChange={(e)=>setAutoRefresh(e.target.checked)} />
                      Auto
                    </label>

                    <label className="admin-logs-checkbox">
                      <input type="checkbox" checked={logWrap} onChange={(e)=>setLogWrap(e.target.checked)} />
                      Wrap
                    </label>
                  </div>

                  <div className="admin-logs-right">
                    <button className="admin-btn" onClick={copyLogs}>Copy</button>
                    <button className="admin-btn" onClick={downloadLogs}>Download</button>
                    <button className="admin-refresh-btn" onClick={loadLogs} disabled={logLoading}>
                      {logLoading ? "..." : "Жаңарту"}
                    </button>
                  </div>
                </div>

                <pre className={`admin-logs-viewer ${logWrap ? "wrap" : "nowrap"}`}>
                  {displayedLogs || "Лог жоқ немесе жүктелмеген"}
                </pre>
              </div>
            )}

            {usersLoading && (
              <div className="admin-loading-text">
                Пайдаланушылар жүктелуде...
              </div>
            )}

            {!usersLoading && users.length === 0 && (
              <div className="admin-empty-text">
                Сүзгі бойынша пайдаланушылар табылмады
              </div>
            )}

            {!usersLoading && users.length > 0 && (
              <div className="admin-users-table-wrapper">
                <table className="admin-users-table">
                  <thead>
                    <tr>
                      <th className="admin-users-th">Аты / Логин</th>
                      <th className="admin-users-th">Email</th>
                      <th className="admin-users-th">Университет / Тақырып</th>
                      <th className="admin-users-th">Роль</th>
                      <th className="admin-users-th">Көрінуі</th>
                      <th className="admin-users-th">Әрекеттер</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => {
                      const isSelf = user.id === currentUser.id;
                      const hl = highlightUsers[user.id];
                      return (
                        <tr key={user.id} className={`admin-users-tr ${hl ? `row-highlight-${hl}` : ''}`}>
                          <td className="admin-users-td">
                            <div className="admin-user-main">
                              <div className="admin-user-name">{user.name || user.username}</div>
                              <div className="admin-user-username">@{user.username}</div>
                            </div>
                          </td>

                          <td className="admin-users-td">
                            <div className="admin-user-email">{user.email}</div>
                          </td>

                          <td className="admin-users-td">
                            <div className="admin-user-meta">
                              <div className="admin-user-title">{user.title || '-'}</div>
                              <div className="admin-user-university">{user.university || '-'}</div>
                            </div>
                          </td>

                          <td className="admin-users-td">
                            <select
                              className="admin-select admin-select-role"
                              value={user.role || "USER"}
                              disabled={isSelf}
                              title={isSelf ? "Өзіңіз өз роліңізді өзгерте алмайсыз" : ""}
                              onChange={(e) => handleChangeRole(user.id, e.target.value)}
                            >
                              <option value="USER">USER</option>
                              <option value="ADMIN">ADMIN</option>
                            </select>
                          </td>

                          <td className="admin-users-td">
                            <span className={`admin-badge ${user.isPublic ? "admin-badge-public" : "admin-badge-private"}`}>
                              {user.isPublic ? "PUBLIC" : "PRIVATE"}
                            </span>
                          </td>

                          <td className="admin-users-td">
                            <div className="admin-actions">
                              <button
                                className="admin-action-btn admin-action-delete"
                                disabled={isSelf}
                                title={isSelf ? "Өзіңізді жоя алмайсыз" : "Жою"}
                                onClick={() => handleDeleteUser(user.id)}
                              >
                                Жою
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
