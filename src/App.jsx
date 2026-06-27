import { useState, useEffect } from "react";
import Reports from "./Reports"; 
import "./App.css";

function App() {
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("Income");
  const [category, setCategory] = useState("Food");
  const [date, setDate] = useState("");
  const [editIndex, setEditIndex] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [activeMenu, setActiveMenu] = useState("Dashboard");
  
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 5;
  const [toastMessage, setToastMessage] = useState("");

  const [budgetInput, setBudgetInput] = useState("");
  const [budget, setBudget] = useState(() => {
    const savedBudget = localStorage.getItem("monthly_budget");
    return savedBudget ? Number(savedBudget) : 25000;
  });

  const [transactions, setTransactions] = useState(() => {
    const savedTransactions = localStorage.getItem("transactions");
    return savedTransactions ? JSON.parse(savedTransactions) : [
      { title: "Software Engineering Salary", amount: 95000, type: "Income", category: "Salary", date: "2026-06-01" },
      { title: "Weekly Groceries", amount: 3200, type: "Expense", category: "Food", date: "2026-06-03" },
      { title: "Home Internet Bill", amount: 2400, type: "Expense", category: "Bills", date: "2026-06-05" },
      { title: "Freelance UI/UX Design", amount: 18000, type: "Income", category: "Freelance", date: "2026-06-06" },
    ];
  });

  useEffect(() => { localStorage.setItem("transactions", JSON.stringify(transactions)); }, [transactions]);
  useEffect(() => { localStorage.setItem("monthly_budget", budget); }, [budget]);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3000);
  };

  const income = transactions.filter((item) => item.type === "Income").reduce((sum, item) => sum + item.amount, 0);
  const expenses = transactions.filter((item) => item.type === "Expense").reduce((sum, item) => sum + item.amount, 0);
  const balance = income - expenses;
  const savings = balance;

  const remainingBudget = budget - expenses;
  const budgetUsedPercentage = budget > 0 ? (expenses / budget) * 100 : 0;

  let progressColorClass = "";
  if (budgetUsedPercentage >= 100) progressColorClass = "danger";
  else if (budgetUsedPercentage >= 80) progressColorClass = "warning";

  const handleBudgetSubmit = (e) => {
    e.preventDefault();
    if (!budgetInput || isNaN(budgetInput) || Number(budgetInput) <= 0) return;
    setBudget(Number(budgetInput));
    setBudgetInput("");
    triggerToast("Budget limits updated successfully");
  };

  const filteredTransactions = transactions.filter((item) => {
    const matchesSearch = item.title.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "All" || item.type === filter;
    return matchesSearch && matchesFilter;
  });

  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = filteredTransactions.slice(indexOfFirstRow, indexOfLastRow);
  const recentRows = filteredTransactions.slice(0, 5);
  const totalPages = Math.ceil(filteredTransactions.length / rowsPerPage);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title || !amount || !date) return;

    const newTransaction = { title, amount: Number(amount), type, category, date };

    if (editIndex !== null) {
      const updatedTransactions = [...transactions];
      updatedTransactions[editIndex] = newTransaction;
      setTransactions(updatedTransactions);
      setEditIndex(null);
      triggerToast("Transaction updated successfully");
    } else {
      setTransactions([newTransaction, ...transactions]);
      triggerToast("Transaction recorded successfully");
    }

    setTitle(""); setAmount(""); setType("Income"); setCategory("Food"); setDate("");
  };

  const handleEdit = (index, isDashboardRef = false) => {
    const sourceArray = isDashboardRef ? recentRows : currentRows;
    const actualIndex = transactions.findIndex(t => t === sourceArray[index]);
    const transaction = transactions[actualIndex];
    setTitle(transaction.title);
    setAmount(transaction.amount.toString());
    setType(transaction.type);
    setCategory(transaction.category || "Food");
    setDate(transaction.date);
    setEditIndex(actualIndex);
    setActiveMenu("Transactions");
  };

  const handleDelete = (index, isDashboardRef = false) => {
    const sourceArray = isDashboardRef ? recentRows : currentRows;
    const actualIndex = transactions.findIndex(t => t === sourceArray[index]);
    if (window.confirm("Delete this transaction permanently?")) {
      const updatedTransactions = transactions.filter((_, i) => i !== actualIndex);
      setTransactions(updatedTransactions);
      triggerToast("Transaction deleted successfully");
    }
  };

  const exportToCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,Title,Amount,Type,Category,Date\n";
    transactions.forEach(t => {
      csvContent += `"${t.title}",${t.amount},"${t.type}","${t.category}",${t.date}\n`;
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Ledger_Transactions.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerToast("CSV File Exported");
  };

  const renderSummaryCards = () => (
    <div className="summary-grid">
      <div className="metric-card">
        <div className="metric-card-details"><p>Total Balance</p><h2>₹{balance.toLocaleString()}</h2></div>
        <div className="metric-icon-box accent-blue">💳</div>
      </div>
      <div className="metric-card">
        <div className="metric-card-details"><p>Total Income</p><h2>₹{income.toLocaleString()}</h2></div>
        <div className="metric-icon-box accent-green">📈</div>
      </div>
      <div className="metric-card">
        <div className="metric-card-details"><p>Total Expenses</p><h2>₹{expenses.toLocaleString()}</h2></div>
        <div className="metric-icon-box accent-red">📉</div>
      </div>
      <div className="metric-card">
        <div className="metric-card-details"><p>Savings</p><h2>₹{savings.toLocaleString()}</h2></div>
        <div className="metric-icon-box accent-purple">🛡️</div>
      </div>
    </div>
  );

  const renderBudgetPlanner = () => (
    <div className="premium-panel">
      <div className="panel-header">
        <h3>Monthly Budget Tracker</h3>
        <form onSubmit={handleBudgetSubmit} className="budget-form">
          <input type="number" placeholder="Enter budget limit..." value={budgetInput} onChange={(e) => setBudgetInput(e.target.value)} />
          <button type="submit">Update</button>
        </form>
      </div>
      <div className="budget-display-grid">
        <div className="budget-mini-card"><p>Budget Limit</p><h4>₹{budget.toLocaleString()}</h4></div>
        <div className="budget-mini-card"><p>Amount Spent</p><h4 style={{ color: "#dc2626" }}>₹{expenses.toLocaleString()}</h4></div>
        <div className="budget-mini-card"><p>Remaining Budget</p><h4 style={{ color: remainingBudget >= 0 ? "#16a34a" : "#dc2626" }}>₹{remainingBudget.toLocaleString()}</h4></div>
        <div className="budget-mini-card"><p>Budget Usage</p><h4>{budgetUsedPercentage.toFixed(1)}%</h4></div>
      </div>
      <div className="master-progress-track">
        <div className={`master-progress-fill ${progressColorClass}`} style={{ width: `${Math.min(budgetUsedPercentage, 100)}%` }} ></div>
      </div>
      {budgetUsedPercentage >= 100 ? (
        <div className="alert-callout-banner danger">⚠️ Danger: Monthly allocation threshold exceeded!</div>
      ) : budgetUsedPercentage >= 80 ? (
        <div className="alert-callout-banner warning">⚠️ Notice: Spending usage has surpassed 80% boundary limits!</div>
      ) : null}
    </div>
  );

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div style={{ width: "24px", height: "24px", background: "var(--primary)", borderRadius: "6px" }}></div>
          <h2>EXPENSE TRACKER</h2>
        </div>
        <ul className="sidebar-menu">
          <li className={activeMenu === "Dashboard" ? "active" : ""} onClick={() => setActiveMenu("Dashboard")}>📊 Dashboard</li>
          <li className={activeMenu === "Transactions" ? "active" : ""} onClick={() => setActiveMenu("Transactions")}>📝 Transactions</li>
          <li className={activeMenu === "Reports" ? "active" : ""} onClick={() => setActiveMenu("Reports")}>📈 Reports</li>
          <li className={activeMenu === "Settings" ? "active" : ""} onClick={() => setActiveMenu("Settings")}>⚙️ Settings</li>
        </ul>
      </aside>

      <div className="main-layout">
        <header className="primary-header">
          <h1>{activeMenu === "Dashboard" ? "Dashboard" : activeMenu === "Transactions" ? "Transactions" : activeMenu === "Reports" ? "Reports" : "Settings"}</h1>
          <p>Friday, June 26, 2026</p>
        </header>

        <main className="view-viewspace">
          {activeMenu === "Dashboard" && (
            <>
              {renderSummaryCards()}
              {renderBudgetPlanner()}
              
              <div className="premium-panel">
                <div className="panel-header"><h3>Recent Activity</h3></div>
                <div className="table-scroll-container">
                  <table className="premium-table">
                    <thead>
                      <tr><th>Title</th><th>Amount</th><th>Type</th><th>Category</th><th>Date</th><th>Actions</th></tr>
                    </thead>
                    <tbody>
                      {recentRows.map((item, index) => (
                        <tr key={index}>
                          <td style={{ fontWeight: "600" }}>{item.title}</td>
                          <td>₹{item.amount.toLocaleString()}</td>
                          <td><span className={`badge ${item.type === "Income" ? "badge-income" : "badge-expense"}`}>{item.type}</span></td>
                          <td><span className={`category-badge cat-${item.category}`}>{item.category || "Others"}</span></td>
                          <td>{item.date}</td>
                          <td>
                            <button className="edit-btn" onClick={() => handleEdit(index, true)}>✏️</button>
                            <button className="delete-btn" onClick={() => handleDelete(index, true)}>🗑️</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <Reports transactions={transactions} income={income} expenses={expenses} />
            </>
          )}

          {activeMenu === "Transactions" && (
            <div className="split-dashboard-grid">
              <div className="premium-panel">
                <h3>{editIndex !== null ? "Edit Log" : "Add Transaction"}</h3>
                <form onSubmit={handleSubmit} className="clean-form">
                  <div className="input-field-group"><label>Transaction Title</label><input type="text" placeholder="e.g., Office Supplies" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
                  <div className="input-field-group"><label>Amount (₹)</label><input type="number" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} /></div>
                  <div className="input-field-group"><label>Transaction Type</label><select value={type} onChange={(e) => setType(e.target.value)}><option value="Income">Income (+)</option><option value="Expense">Expense (-)</option></select></div>
                  <div className="input-field-group"><label>Category</label><select value={category} onChange={(e) => setCategory(e.target.value)}><option value="Food">Food</option><option value="Travel">Travel</option><option value="Shopping">Shopping</option><option value="Bills">Bills & Utilities</option><option value="Entertainment">Entertainment</option><option value="Salary">Salary</option><option value="Freelance">Freelance</option><option value="Others">Others</option></select></div>
                  <div className="input-field-group"><label>Date</label><input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
                  <button type="submit" className="full-width-action-btn">{editIndex !== null ? "Save Changes" : "Add Transaction"}</button>
                </form>
              </div>

              <div className="premium-panel">
                <div className="panel-header">
                  <h3>Transaction History</h3>
                  <div className="table-controls">
                    <input type="text" placeholder="Search transactions..." value={search} onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }} />
                    <select value={filter} onChange={(e) => { setFilter(e.target.value); setCurrentPage(1); }}>
                      <option value="All">All Types</option><option value="Income">Income Only</option><option value="Expense">Expenses Only</option>
                    </select>
                  </div>
                </div>
                <div className="table-scroll-container">
                  <table className="premium-table">
                    <thead>
                      <tr><th>Title</th><th>Amount</th><th>Type</th><th>Category</th><th>Date</th><th>Actions</th></tr>
                    </thead>
                    <tbody>
                      {currentRows.map((item, index) => (
                        <tr key={index}>
                          <td style={{ fontWeight: "600" }}>{item.title}</td>
                          <td>₹{item.amount.toLocaleString()}</td>
                          <td><span className={`badge ${item.type === "Income" ? "badge-income" : "badge-expense"}`}>{item.type}</span></td>
                          <td><span className={`category-badge cat-${item.category}`}>{item.category || "Others"}</span></td>
                          <td>{item.date}</td>
                          <td>
                            <button className="edit-btn" onClick={() => handleEdit(index, false)}>✏️</button>
                            <button className="delete-btn" onClick={() => handleDelete(index, false)}>🗑️</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {totalPages > 1 && (
                  <div className="pagination-controls-bar">
                    <button className="pagination-btn" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}>Previous</button>
                    <span style={{ fontSize: "13px", fontWeight: "600" }}>Page {currentPage} of {totalPages}</span>
                    <button className="pagination-btn" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}>Next</button>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeMenu === "Reports" && <Reports transactions={transactions} income={income} expenses={expenses} />}

          {activeMenu === "Settings" && (
            <div className="premium-panel" style={{ maxWidth: "500px" }}>
              <h3>Preferences & Data</h3>
              <p style={{ color: "var(--text-muted)", fontSize: "13px" }}>Manage localized standard data arrays securely.</p>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "8px" }}>
                <button onClick={exportToCSV} className="full-width-action-btn" style={{ background: "#0f172a" }}>Export CSV</button>
                <button onClick={() => { if(confirm("Are you sure you want to completely clear application states? This cannot be undone.")) { setTransactions([]); setBudget(25000); localStorage.clear(); triggerToast("Data matrices cleared"); }}} className="full-width-action-btn" style={{ background: "#dc2626" }}>Reset Data</button>
              </div>
            </div>
          )}
        </main>
      </div>

      {toastMessage && <div className="toast-notification-layer">{toastMessage}</div>}
    </div>
  );
}

export default App;