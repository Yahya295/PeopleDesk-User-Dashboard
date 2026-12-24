import { useMemo, useState } from 'react';
import { useUsers } from '../hooks/useUsers';
import type { User } from '../types/user';
import { UserFormModal } from './UserFormModal';
import './UserDashboard.css';

type PhoneFilter = 'all' | 'with-phone' | 'without-phone';

function formatDate(value: string): string {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? '—'
    : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(parsed);
}

export function UserDashboard() {
  const { users, isLoading, pendingMutation, notice, mutationError, loadUsers, createUser, updateUser, deleteUser, dismissNotice } = useUsers();
  const [query, setQuery] = useState('');
  const [phoneFilter, setPhoneFilter] = useState<PhoneFilter>('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const visibleUsers = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return users.filter((user) => {
      const matchesText = !normalizedQuery || [user.username, user.email, user.phone ?? '']
        .some((value) => value.toLocaleLowerCase().includes(normalizedQuery));
      const matchesPhone = phoneFilter === 'all'
        || (phoneFilter === 'with-phone' && Boolean(user.phone))
        || (phoneFilter === 'without-phone' && !user.phone);
      return matchesText && matchesPhone;
    });
  }, [phoneFilter, query, users]);

  const isSavingForm = pendingMutation?.kind === 'create' || pendingMutation?.kind === 'update';

  function openCreateForm() {
    dismissNotice();
    setEditingUser(null);
    setFormOpen(true);
  }

  function openEditForm(user: User) {
    dismissNotice();
    setEditingUser(user);
    setFormOpen(true);
  }

  async function submitUser(values: Parameters<typeof createUser>[0]) {
    return editingUser ? updateUser(editingUser.id, values) : createUser(values);
  }

  async function confirmDelete(user: User) {
    const confirmed = window.confirm(`Delete ${user.username}? This action cannot be undone.`);
    if (confirmed) await deleteUser(user.id);
  }

  function closeForm() {
    if (isSavingForm) return;
    setFormOpen(false);
    setEditingUser(null);
  }

  return (
    <main className="dashboard-shell">
      <header className="topbar">
        <a className="brand" href="#users" aria-label="People operations home">
          <span className="brand-mark" aria-hidden="true">p</span>
          <span>people<span className="brand-light">desk</span></span>
        </a>
        <div className="topbar-meta">
          <span className="status-dot" aria-hidden="true" />
          <span>Directory management</span>
          <span className="avatar" aria-label="Administrator">AD</span>
        </div>
      </header>

      <section className="dashboard-content" id="users" aria-labelledby="page-title">
        <div className="page-heading">
          <div>
            <p className="eyebrow">WORKSPACE / PEOPLE</p>
            <h1 id="page-title">Users</h1>
            <p className="page-subtitle">Manage account details and directory access.</p>
          </div>
          <button className="button button-primary add-button" type="button" onClick={openCreateForm} disabled={Boolean(pendingMutation)}>
            <span className="plus-symbol" aria-hidden="true">+</span> Add user
          </button>
        </div>

        {notice && (
          <div className={`notice notice-${notice.kind}`} role={notice.kind === 'error' ? 'alert' : 'status'}>
            <span>{notice.message}</span>
            <button className="notice-dismiss" type="button" onClick={dismissNotice} aria-label="Dismiss message">×</button>
          </div>
        )}

        <section className="users-card" aria-label="User directory">
          <div className="table-toolbar">
            <div className="table-title-group">
              <h2>All users</h2>
              <span className="count-pill">{users.length}</span>
            </div>
            <div className="table-controls">
              <label className="search-box">
                <span className="search-icon" aria-hidden="true">⌕</span>
                <span className="sr-only">Search users</span>
                <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search users…" />
                {query && <button type="button" aria-label="Clear search" onClick={() => setQuery('')}>×</button>}
              </label>
              <label className="filter-select-wrap">
                <span className="sr-only">Filter by phone number</span>
                <select value={phoneFilter} onChange={(event) => setPhoneFilter(event.target.value as PhoneFilter)}>
                  <option value="all">All users</option>
                  <option value="with-phone">Has phone</option>
                  <option value="without-phone">No phone</option>
                </select>
              </label>
              <button className="button button-secondary refresh-button" type="button" onClick={() => void loadUsers()} disabled={isLoading || Boolean(pendingMutation)}>
                <span aria-hidden="true">↻</span> Refresh
              </button>
            </div>
          </div>

          {isLoading ? (
            <div className="loading-state" role="status"><span className="spinner" />Loading users…</div>
          ) : users.length === 0 && notice?.source === 'load' ? (
            <div className="empty-state">
              <span className="empty-icon" aria-hidden="true">!</span>
              <h3>Users could not be loaded</h3>
              <p>Check the Supabase connection and access policies, then retry.</p>
              <button className="button button-secondary" type="button" onClick={() => void loadUsers()}>Try again</button>
            </div>
          ) : users.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon" aria-hidden="true">◎</span>
              <h3>No users yet</h3>
              <p>Add a user to start building your directory.</p>
              <button className="button button-secondary" type="button" onClick={openCreateForm}>Add first user</button>
            </div>
          ) : visibleUsers.length === 0 ? (
            <div className="empty-state compact-empty">
              <h3>No matching users</h3>
              <p>Try a different search or phone filter.</p>
            </div>
          ) : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th scope="col">User</th>
                    <th scope="col">Phone</th>
                    <th scope="col">Added</th>
                    <th scope="col" className="actions-heading">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleUsers.map((user) => {
                    const isDeleting = pendingMutation?.kind === 'delete' && pendingMutation.userId === user.id;
                    return (
                      <tr key={user.id}>
                        <td>
                          <div className="user-cell">
                            <span className="user-avatar" aria-hidden="true">{user.username.trim().slice(0, 2).toUpperCase()}</span>
                            <span className="user-info"><strong>{user.username}</strong><span>{user.email}</span></span>
                          </div>
                        </td>
                        <td>{user.phone || <span className="muted-cell">Not provided</span>}</td>
                        <td>{formatDate(user.created_at)}</td>
                        <td>
                          <div className="row-actions">
                            <button className="text-action" type="button" onClick={() => openEditForm(user)} disabled={Boolean(pendingMutation)}>
                              Edit
                            </button>
                            <span className="action-divider" aria-hidden="true" />
                            <button className="text-action text-danger" type="button" onClick={() => void confirmDelete(user)} disabled={Boolean(pendingMutation)}>
                              {isDeleting ? 'Deleting…' : 'Delete'}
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

          {!isLoading && users.length > 0 && (
            <footer className="table-footer">
              <span>Showing <strong>{visibleUsers.length}</strong> of <strong>{users.length}</strong> users</span>
              <span>Changes save directly to Supabase</span>
            </footer>
          )}
        </section>
        <p className="security-note"><span aria-hidden="true">◈</span> Access is controlled by your Supabase Row Level Security policies.</p>
      </section>

      <UserFormModal
        open={formOpen}
        initialUser={editingUser}
        isSubmitting={Boolean(isSavingForm)}
        submitError={mutationError}
        onClose={closeForm}
        onSubmit={submitUser}
      />
    </main>
  );
}
