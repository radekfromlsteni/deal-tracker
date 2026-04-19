import { useEffect, useState } from 'react';
import './App.css';

const STATUS_OPTIONS = ['Lead', 'Offer', 'Won', 'Lost'];
const STORAGE_KEY = 'deal-tracker-deals';

function loadDealsFromStorage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function App() {
  const [deals, setDeals] = useState(loadDealsFromStorage);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(deals));
  }, [deals]);
  const [dealName, setDealName] = useState('');
  const [client, setClient] = useState('');
  const [value, setValue] = useState('');
  const [status, setStatus] = useState('Lead');
  const [statusFilter, setStatusFilter] = useState('All');
  const [editingId, setEditingId] = useState(null);

  const isEditing = editingId !== null;

  function resetForm() {
    setEditingId(null);
    setDealName('');
    setClient('');
    setValue('');
    setStatus('Lead');
  }

  function handleStartEdit(deal) {
    setEditingId(deal.id);
    setDealName(deal.name);
    setClient(deal.client ?? '');
    setValue(deal.value ?? '');
    setStatus(
      STATUS_OPTIONS.includes(deal.status) ? deal.status : 'Lead'
    );
  }

  function handleSubmitDeal(event) {
    event.preventDefault();
    const name = dealName.trim();
    if (!name) return;

    if (isEditing) {
      setDeals((prev) =>
        prev.map((deal) =>
          deal.id === editingId
            ? {
                ...deal,
                name,
                client: client.trim(),
                value: value.trim(),
                status,
              }
            : deal
        )
      );
    } else {
      const newDeal = {
        id: crypto.randomUUID(),
        name,
        client: client.trim(),
        value: value.trim(),
        status,
      };
      setDeals((prev) => [...prev, newDeal]);
    }

    resetForm();
  }

  function handleCancelEdit() {
    resetForm();
  }

  function handleDeleteDeal(id) {
    setDeals((prev) => prev.filter((deal) => deal.id !== id));
    if (id === editingId) {
      resetForm();
    }
  }

  const visibleDeals =
    statusFilter === 'All'
      ? deals
      : deals.filter((deal) => deal.status === statusFilter);

  return (
    <div className="app">
      <main className="app-inner">
        <header className="app-header">
          <h1>Deal Tracker</h1>
          <p className="app-subtitle">Add deals and filter by status.</p>
        </header>

        <section className="card">
          <div className="card-header">
            <h2>{isEditing ? 'Edit deal' : 'New deal'}</h2>
          </div>
          <form className="deal-form" onSubmit={handleSubmitDeal}>
            <div className="form-grid">
              <label className="field">
                <span>Deal name</span>
                <input
                  type="text"
                  value={dealName}
                  onChange={(e) => setDealName(e.target.value)}
                  placeholder="e.g. Website redesign"
                  required
                />
              </label>

              <label className="field">
                <span>Client</span>
                <input
                  type="text"
                  value={client}
                  onChange={(e) => setClient(e.target.value)}
                  placeholder="Company or contact"
                />
              </label>

              <label className="field">
                <span>Value</span>
                <input
                  type="text"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder="e.g. 5000 or $5,000"
                />
              </label>

              <label className="field">
                <span>Status</span>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="form-actions">
              <button className="btn btn-primary" type="submit">
                {isEditing ? 'Update deal' : 'Add deal'}
              </button>
              {isEditing && (
                <button
                  className="btn btn-secondary"
                  type="button"
                  onClick={handleCancelEdit}
                >
                  Cancel edit
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="card">
          <div className="deals-toolbar">
            <h2>Your deals</h2>
            <label className="field field-inline">
              <span>Filter by status</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All</option>
                {STATUS_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {visibleDeals.length === 0 ? (
            <p className="empty-state">
              {deals.length === 0
                ? 'No deals yet. Add one above.'
                : 'No deals match this filter.'}
            </p>
          ) : (
            <ul className="deal-list">
              {visibleDeals.map((deal) => (
                <li key={deal.id} className="deal-card">
                  <div className="deal-info">
                    <div className="deal-top">
                      <strong>{deal.name}</strong>
                      <span
                        className={`status-pill status-${deal.status.toLowerCase()}`}
                      >
                        {deal.status}
                      </span>
                    </div>
                    <p className="deal-sub">
                      {deal.client || '—'}
                      <span className="sep">·</span>
                      {deal.value || '—'}
                    </p>
                  </div>
                  <div className="deal-actions">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => handleStartEdit(deal)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={() => handleDeleteDeal(deal.id)}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
