import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_BASE_URL = 'http://127.0.0.1:8000/api';

// Initial Mock Data to wow the user on first load
const INITIAL_INVOICES = [
  { id: 'INV-001', client: 'Acme Corp', amount: 1250.00, status: 'paid', date: '2026-05-15' },
  { id: 'INV-002', client: 'Stark Industries', amount: 4800.00, status: 'pending', date: '2026-05-20' },
  { id: 'INV-003', client: 'Oscorp Industries', amount: 950.00, status: 'overdue', date: '2026-04-10' },
  { id: 'INV-004', client: 'Wayne Enterprises', amount: 7500.00, status: 'paid', date: '2026-05-01' },
];

const INITIAL_EXPENSES = [
  { id: 'EXP-001', category: 'Cloud Hosting', amount: 320.00, note: 'AWS monthly charges', date: '2026-05-01' },
  { id: 'EXP-002', category: 'Software Licences', amount: 89.00, note: 'SaaS tools subscription', date: '2026-05-05' },
  { id: 'EXP-003', category: 'Marketing', amount: 1200.00, note: 'Social media campaign', date: '2026-05-12' },
  { id: 'EXP-004', category: 'Office Supplies', amount: 45.50, note: 'Stationery and supplies', date: '2026-05-18' },
];

function App() {
  const [activeTab, setActiveTab] = useState('invoices'); // 'invoices' or 'expenses'
  const [invoices, setInvoices] = useState(() => {
    const saved = localStorage.getItem('invoices');
    return saved ? JSON.parse(saved) : INITIAL_INVOICES;
  });
  const [expenses, setExpenses] = useState(() => {
    const saved = localStorage.getItem('expenses');
    return saved ? JSON.parse(saved) : INITIAL_EXPENSES;
  });

  const [backendOnline, setBackendOnline] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  
  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Form states
  const [invoiceForm, setInvoiceForm] = useState({ client: '', amount: '', status: 'pending', date: '' });
  const [expenseForm, setExpenseForm] = useState({ category: '', amount: '', note: '', date: '' });

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('invoices', JSON.stringify(invoices));
  }, [invoices]);

  useEffect(() => {
    localStorage.setItem('expenses', JSON.stringify(expenses));
  }, [expenses]);

  // Check Backend Connection
  useEffect(() => {
    const checkConnection = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/health`, { timeout: 2000 });
        if (response.status === 200) {
          setBackendOnline(true);
          // If backend is online, fetch fresh data
          const invRes = await axios.get(`${API_BASE_URL}/invoices`);
          const expRes = await axios.get(`${API_BASE_URL}/expenses`);
          setInvoices(invRes.data);
          setExpenses(expRes.data);
        }
      } catch (err) {
        setBackendOnline(false);
      }
    };
    checkConnection();
    // Periodically ping backend
    const interval = setInterval(checkConnection, 10000);
    return () => clearInterval(interval);
  }, []);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  // Form Submit Handlers
  const handleAddInvoice = async (e) => {
    e.preventDefault();
    if (!invoiceForm.client || !invoiceForm.amount || !invoiceForm.date) {
      triggerToast('⚠️ Please fill out all fields');
      return;
    }

    const newInvoice = {
      id: `INV-00${invoices.length + 1}`,
      client: invoiceForm.client,
      amount: parseFloat(invoiceForm.amount),
      status: invoiceForm.status,
      date: invoiceForm.date
    };

    if (backendOnline) {
      try {
        const res = await axios.post(`${API_BASE_URL}/invoices`, newInvoice);
        setInvoices([...invoices, res.data]);
        triggerToast('✅ Invoice added to database!');
      } catch (err) {
        triggerToast('❌ Backend error, saving locally');
        setInvoices([...invoices, newInvoice]);
      }
    } else {
      setInvoices([...invoices, newInvoice]);
      triggerToast('💾 Invoice saved locally!');
    }

    // Reset Form
    setInvoiceForm({ client: '', amount: '', status: 'pending', date: '' });
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    if (!expenseForm.category || !expenseForm.amount || !expenseForm.date) {
      triggerToast('⚠️ Please fill out all fields');
      return;
    }

    const newExpense = {
      id: `EXP-00${expenses.length + 1}`,
      category: expenseForm.category,
      amount: parseFloat(expenseForm.amount),
      note: expenseForm.note,
      date: expenseForm.date
    };

    if (backendOnline) {
      try {
        const res = await axios.post(`${API_BASE_URL}/expenses`, newExpense);
        setExpenses([...expenses, res.data]);
        triggerToast('✅ Expense added to database!');
      } catch (err) {
        triggerToast('❌ Backend error, saving locally');
        setExpenses([...expenses, newExpense]);
      }
    } else {
      setExpenses([...expenses, newExpense]);
      triggerToast('💾 Expense saved locally!');
    }

    // Reset Form
    setExpenseForm({ category: '', amount: '', note: '', date: '' });
  };

  // Delete Handlers
  const handleDeleteInvoice = async (id) => {
    if (backendOnline) {
      try {
        await axios.delete(`${API_BASE_URL}/invoices/${id}`);
        setInvoices(invoices.filter(item => item.id !== id));
        triggerToast('🗑️ Invoice deleted from database');
      } catch (err) {
        triggerToast('❌ Backend error, deleting locally');
        setInvoices(invoices.filter(item => item.id !== id));
      }
    } else {
      setInvoices(invoices.filter(item => item.id !== id));
      triggerToast('🗑️ Invoice deleted locally');
    }
  };

  const handleDeleteExpense = async (id) => {
    if (backendOnline) {
      try {
        await axios.delete(`${API_BASE_URL}/expenses/${id}`);
        setExpenses(expenses.filter(item => item.id !== id));
        triggerToast('🗑️ Expense deleted from database');
      } catch (err) {
        triggerToast('❌ Backend error, deleting locally');
        setExpenses(expenses.filter(item => item.id !== id));
      }
    } else {
      setExpenses(expenses.filter(item => item.id !== id));
      triggerToast('🗑️ Expense deleted locally');
    }
  };

  // Computations
  const totalInvoices = invoices.reduce((acc, curr) => acc + curr.amount, 0);
  const paidInvoices = invoices.filter(i => i.status === 'paid').reduce((acc, curr) => acc + curr.amount, 0);
  const pendingInvoices = invoices.filter(i => i.status === 'pending').reduce((acc, curr) => acc + curr.amount, 0);
  const totalExpenses = expenses.reduce((acc, curr) => acc + curr.amount, 0);

  // Filters and Searches
  const filteredInvoices = invoices.filter(inv => {
    const matchesSearch = inv.client.toLowerCase().includes(searchQuery.toLowerCase()) || inv.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || inv.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredExpenses = expenses.filter(exp => {
    const matchesSearch = exp.category.toLowerCase().includes(searchQuery.toLowerCase()) || exp.note.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  return (
    <div className="app-container">
      {/* Toast Notification */}
      {toastMessage && <div className="toast">{toastMessage}</div>}

      {/* Header */}
      <header className="app-header">
        <div className="brand-section">
          <div className="logo-icon">$</div>
          <div>
            <h1 className="brand-name">InvoTrack</h1>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>FASTAPI DEMO INTEGRATION</span>
          </div>
        </div>

        <div className="connection-status">
          <span className={`status-indicator ${backendOnline ? 'online' : 'offline'}`}></span>
          <span>{backendOnline ? 'FastAPI Connected' : 'Local Storage Mode'}</span>
        </div>
      </header>

      {/* Stats Cards Grid */}
      <section className="stats-grid">
        <div className="stat-card total">
          <div className="stat-label">Total Invoiced</div>
          <div className="stat-value">${totalInvoices.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
          <div className="stat-sub">{invoices.length} Invoices issued</div>
        </div>
        <div className="stat-card paid">
          <div className="stat-label">Paid Invoices</div>
          <div className="stat-value">${paidInvoices.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
          <div className="stat-sub">Received revenue</div>
        </div>
        <div className="stat-card pending">
          <div className="stat-label">Outstanding</div>
          <div className="stat-value">${pendingInvoices.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
          <div className="stat-sub">Awaiting payments</div>
        </div>
        <div className="stat-card expenses">
          <div className="stat-label">Total Expenses</div>
          <div className="stat-value">${totalExpenses.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
          <div className="stat-sub">{expenses.length} Expense logs</div>
        </div>
      </section>

      {/* Main Dashboard Content */}
      <div className="dashboard-content">
        {/* Left Side Panel - Table List */}
        <div className="panel-card">
          <div className="panel-header">
            <h2 className="panel-title">{activeTab === 'invoices' ? 'Invoices' : 'Expenses'} Directory</h2>
            
            {/* View Switching Tab Button */}
            <div className="view-tabs">
              <button 
                className={`tab-btn ${activeTab === 'invoices' ? 'active' : ''}`}
                onClick={() => setActiveTab('invoices')}
              >
                Invoices
              </button>
              <button 
                className={`tab-btn ${activeTab === 'expenses' ? 'active' : ''}`}
                onClick={() => setActiveTab('expenses')}
              >
                Expenses
              </button>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="panel-controls">
            <div className="search-input-wrapper">
              <input 
                type="text" 
                placeholder={activeTab === 'invoices' ? 'Search client or invoice ID...' : 'Search category or notes...'} 
                className="search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            {activeTab === 'invoices' && (
              <select 
                className="filter-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Statuses</option>
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
                <option value="overdue">Overdue</option>
              </select>
            )}
          </div>

          {/* Tables */}
          {activeTab === 'invoices' ? (
            <div className="table-wrapper">
              {filteredInvoices.length > 0 ? (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Client</th>
                      <th>Amount</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredInvoices.map((inv) => (
                      <tr key={inv.id}>
                        <td style={{ fontWeight: '600', color: 'var(--primary)' }}>{inv.id}</td>
                        <td>{inv.client}</td>
                        <td style={{ fontWeight: '500' }}>${inv.amount.toFixed(2)}</td>
                        <td>{inv.date}</td>
                        <td>
                          <span className={`badge ${inv.status}`}>{inv.status}</span>
                        </td>
                        <td className="actions-cell">
                          <button onClick={() => handleDeleteInvoice(inv.id)} className="btn-icon" title="Delete">
                            🗑️
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="empty-state">
                  <div className="empty-state-icon">🔍</div>
                  <p>No invoices found matching criteria</p>
                </div>
              )}
            </div>
          ) : (
            <div className="table-wrapper">
              {filteredExpenses.length > 0 ? (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Category</th>
                      <th>Notes</th>
                      <th>Amount</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredExpenses.map((exp) => (
                      <tr key={exp.id}>
                        <td style={{ fontWeight: '600', color: 'var(--danger)' }}>{exp.id}</td>
                        <td>{exp.category}</td>
                        <td style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{exp.note || 'No notes'}</td>
                        <td style={{ fontWeight: '500' }}>${exp.amount.toFixed(2)}</td>
                        <td>{exp.date}</td>
                        <td className="actions-cell">
                          <button onClick={() => handleDeleteExpense(exp.id)} className="btn-icon" title="Delete">
                            🗑️
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="empty-state">
                  <div className="empty-state-icon">🔍</div>
                  <p>No expense logs found matching criteria</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Side Panel - Add Item Form */}
        <div className="panel-card" style={{ height: 'fit-content' }}>
          <h2 className="panel-title" style={{ marginBottom: '1.5rem' }}>
            Add New {activeTab === 'invoices' ? 'Invoice' : 'Expense'}
          </h2>

          {activeTab === 'invoices' ? (
            <form onSubmit={handleAddInvoice}>
              <div className="form-group">
                <label className="form-label">Client Name</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. Wayne Enterprises" 
                  value={invoiceForm.client}
                  onChange={(e) => setInvoiceForm({...invoiceForm, client: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Amount ($)</label>
                <input 
                  type="number" 
                  step="0.01" 
                  className="form-input" 
                  placeholder="0.00" 
                  value={invoiceForm.amount}
                  onChange={(e) => setInvoiceForm({...invoiceForm, amount: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Status</label>
                <select 
                  className="form-select"
                  value={invoiceForm.status}
                  onChange={(e) => setInvoiceForm({...invoiceForm, status: e.target.value})}
                >
                  <option value="pending">Pending</option>
                  <option value="paid">Paid</option>
                  <option value="overdue">Overdue</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Issue Date</label>
                <input 
                  type="date" 
                  className="form-input" 
                  value={invoiceForm.date}
                  onChange={(e) => setInvoiceForm({...invoiceForm, date: e.target.value})}
                  required
                />
              </div>

              <button type="submit" className="btn-submit">Generate Invoice</button>
            </form>
          ) : (
            <form onSubmit={handleAddExpense}>
              <div className="form-group">
                <label className="form-label">Category</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="e.g. Cloud Hosting" 
                  value={expenseForm.category}
                  onChange={(e) => setExpenseForm({...expenseForm, category: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Amount ($)</label>
                <input 
                  type="number" 
                  step="0.01" 
                  className="form-input" 
                  placeholder="0.00" 
                  value={expenseForm.amount}
                  onChange={(e) => setExpenseForm({...expenseForm, amount: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Note / Description</label>
                <textarea 
                  className="form-input" 
                  rows="3" 
                  placeholder="Details of expense..."
                  value={expenseForm.note}
                  onChange={(e) => setExpenseForm({...expenseForm, note: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Date</label>
                <input 
                  type="date" 
                  className="form-input" 
                  value={expenseForm.date}
                  onChange={(e) => setExpenseForm({...expenseForm, date: e.target.value})}
                  required
                />
              </div>

              <button type="submit" className="btn-submit" style={{ background: 'linear-gradient(135deg, var(--danger), #dc2626)', boxShadow: '0 4px 15px rgba(239, 68, 68, 0.3)' }}>
                Log Expense
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
