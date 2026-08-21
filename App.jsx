import { useState, useEffect } from "react";
import "./App.css";

const SHOPS = { UPPER: "Upper Shop (Wholesale)", LOWER: "Lower Shop (Retail)" };

const initialProducts = [
  { id: 1, name: "Men's Brief", category: "Undergarments", wholesalePrice: 120, retailPrice: 180, stock: 240, unit: "piece", lowStockAt: 24 },
  { id: 2, name: "Women's Panty", category: "Undergarments", wholesalePrice: 100, retailPrice: 160, stock: 180, unit: "piece", lowStockAt: 24 },
  { id: 3, name: "Men's Vest", category: "Undergarments", wholesalePrice: 140, retailPrice: 220, stock: 120, unit: "piece", lowStockAt: 12 },
  { id: 4, name: "Ankle Socks", category: "Hosiery", wholesalePrice: 60, retailPrice: 100, stock: 360, unit: "pair", lowStockAt: 48 },
  { id: 5, name: "Knee High Socks", category: "Hosiery", wholesalePrice: 80, retailPrice: 130, stock: 18, unit: "pair", lowStockAt: 24 },
];

const initialCustomers = [
  { id: 1, name: "Malik Traders", phone: "0300-1234567", address: "Hall Road", creditLimit: 50000, balance: 12500 },
  { id: 2, name: "Ahmed & Sons", phone: "0321-9876543", address: "Anarkali", creditLimit: 30000, balance: 0 },
];

const generateId = () => Date.now() + Math.random();
const formatPKR = (amount) => "₨ " + Number(amount).toLocaleString("en-PK");

const NAV_ITEMS = [
  { id: "dashboard", icon: "📊", label: "Dashboard" },
  { id: "sales", icon: "🧾", label: "New Sale" },
  { id: "inventory", icon: "📦", label: "Inventory" },
  { id: "customers", icon: "👥", label: "Customers" },
  { id: "history", icon: "📋", label: "History" },
];

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [shop, setShop] = useState(null);
  const [products, setProducts] = useState(() => JSON.parse(localStorage.getItem("wm_products") || "null") || initialProducts);
  const [customers, setCustomers] = useState(() => JSON.parse(localStorage.getItem("wm_customers") || "null") || initialCustomers);
  const [sales, setSales] = useState(() => JSON.parse(localStorage.getItem("wm_sales") || "[]"));
  const [payments, setPayments] = useState(() => JSON.parse(localStorage.getItem("wm_payments") || "[]"));
  const [toast, setToast] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => { localStorage.setItem("wm_products", JSON.stringify(products)); }, [products]);
  useEffect(() => { localStorage.setItem("wm_customers", JSON.stringify(customers)); }, [customers]);
  useEffect(() => { localStorage.setItem("wm_sales", JSON.stringify(sales)); }, [sales]);
  useEffect(() => { localStorage.setItem("wm_payments", JSON.stringify(payments)); }, [payments]);

  function showToast(msg, type = "success") {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }

  const todaySales = sales.filter(s => new Date(s.date).toDateString() === new Date().toDateString());
  const todayRevenue = todaySales.reduce((sum, s) => sum + s.total, 0);
  const totalReceivables = customers.reduce((sum, c) => sum + c.balance, 0);
  const lowStockItems = products.filter(p => p.stock <= p.lowStockAt);
  const upperSales = sales.filter(s => s.shop === SHOPS.UPPER);
  const lowerSales = sales.filter(s => s.shop === SHOPS.LOWER);

  if (!shop) {
    return (
      <div className="shop-select">
        <div className="shop-select-inner">
          <div className="logo-block">
            <span className="logo-icon">🏪</span>
            <h1 className="logo-text">StockMate</h1>
            <p className="logo-sub">Wholesale &amp; Retail Manager</p>
          </div>
          <p className="shop-prompt">Which shop are you working at today?</p>
          <div className="shop-cards">
            {Object.values(SHOPS).map(s => (
              <button key={s} className="shop-card" onClick={() => setShop(s)}>
                <span className="shop-card-icon">{s === SHOPS.UPPER ? "🏢" : "🏬"}</span>
                <span className="shop-card-name">{s}</span>
                <span className="shop-card-arrow">→</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  function go(id) {
    setPage(id);
    setMenuOpen(false);
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="hamburger" onClick={() => setMenuOpen(true)} aria-label="Open menu">☰</button>
        <div className="topbar-title"><span>🏪</span> StockMate</div>
        <span className="topbar-shop">{shop === SHOPS.UPPER ? "🏢" : "🏬"}</span>
      </header>

      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-logo">
          <span style={{ fontSize: 22 }}>🏪</span>
          <div>
            <div className="sidebar-logo-text">StockMate</div>
            <div className="sidebar-shop">{shop === SHOPS.UPPER ? "🏢 Upper Shop" : "🏬 Lower Shop"}</div>
          </div>
          <button className="drawer-close" onClick={() => setMenuOpen(false)}>✕</button>
        </div>
        <nav className="nav">
          {NAV_ITEMS.map(item => (
            <button key={item.id} className={`nav-item ${page === item.id ? "nav-item-active" : ""}`} onClick={() => go(item.id)}>
              <span>{item.icon}</span>
              <span>{item.label}</span>
              {item.id === "inventory" && lowStockItems.length > 0 && <span className="nav-badge">{lowStockItems.length}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-graph">
          <div className="sidebar-graph-title">Sales by Shop</div>
          <div className="sidebar-graph-bars">
            <div className="sidebar-graph-bar-group">
              <div className="sidebar-graph-bar-label">🏢 Upper</div>
              <div className="sidebar-graph-bar-track">
                <div className="sidebar-graph-bar-fill" style={{ width: `${Math.max(8, (upperSales.length / Math.max(1, Math.max(upperSales.length, lowerSales.length))) * 100)}%`, background: "#3b82f6" }} />
              </div>
              <div className="sidebar-graph-bar-value">{upperSales.length}</div>
            </div>
            <div className="sidebar-graph-bar-group">
              <div className="sidebar-graph-bar-label">🏬 Lower</div>
              <div className="sidebar-graph-bar-track">
                <div className="sidebar-graph-bar-fill" style={{ width: `${Math.max(8, (lowerSales.length / Math.max(1, Math.max(upperSales.length, lowerSales.length))) * 100)}%`, background: "#10b981" }} />
              </div>
              <div className="sidebar-graph-bar-value">{lowerSales.length}</div>
            </div>
          </div>
        </div>

        <button className="switch-shop" onClick={() => { setShop(null); setMenuOpen(false); }}>🔄 Switch Shop</button>
      </aside>
      {menuOpen && <div className="drawer-overlay" onClick={() => setMenuOpen(false)} />}

      <main className="main">
        {toast && <div className={`toast ${toast.type === "error" ? "toast-error" : "toast-success"}`}>{toast.msg}</div>}

        {page === "dashboard" && (
          <Dashboard shop={shop} todayRevenue={todayRevenue} todaySales={todaySales}
            totalReceivables={totalReceivables} lowStockItems={lowStockItems}
            upperSales={upperSales} lowerSales={lowerSales} sales={sales} />
        )}
        {page === "sales" && (
          <NewSale shop={shop} products={products} customers={customers}
            onSave={(sale, updatedProducts, updatedCustomers) => {
              setSales(prev => [sale, ...prev]);
              setProducts(updatedProducts);
              setCustomers(updatedCustomers);
              showToast("Sale recorded successfully!");
              setPage("history");
            }}
            showToast={showToast} />
        )}
        {page === "inventory" && <Inventory products={products} setProducts={setProducts} showToast={showToast} />}
        {page === "customers" && (
          <Customers customers={customers} setCustomers={setCustomers} sales={sales}
            payments={payments} setPayments={setPayments} showToast={showToast} />
        )}
        {page === "history" && <SalesHistory sales={sales} />}
      </main>

      <nav className="bottom-nav">
        {NAV_ITEMS.map(item => (
          <button key={item.id} className={`bottom-nav-item ${page === item.id ? "bottom-nav-active" : ""}`} onClick={() => go(item.id)}>
            <span style={{ fontSize: 18 }}>{item.icon}</span>
            <span>{item.label}</span>
            {item.id === "inventory" && lowStockItems.length > 0 && <span className="nav-badge nav-badge-bottom">{lowStockItems.length}</span>}
          </button>
        ))}
      </nav>
    </div>
  );
}

function Dashboard({ shop, todayRevenue, todaySales, totalReceivables, lowStockItems, upperSales, lowerSales, sales }) {
  const upperRevenue = upperSales.reduce((s, x) => s + x.total, 0);
  const lowerRevenue = lowerSales.reduce((s, x) => s + x.total, 0);

  return (
    <div className="page">
      <div className="page-header">
        <h2 className="page-title">Dashboard</h2>
        <span className="page-shop-tag">{shop}</span>
      </div>

      <div className="stat-grid">
        <StatCard icon="💰" label="Today's Revenue" value={formatPKR(todayRevenue)} color="#10b981" />
        <StatCard icon="🧾" label="Today's Sales" value={todaySales.length} color="#3b82f6" />
        <StatCard icon="📤" label="Total Receivables" value={formatPKR(totalReceivables)} color="#f59e0b" />
        <StatCard icon="⚠️" label="Low Stock Items" value={lowStockItems.length} color="#ef4444" />
      </div>

      <div className="two-col">
        <div className="card">
          <h3 className="card-title">Sales by Shop</h3>
          <ShopBar label="🏢 Upper (Wholesale)" count={upperSales.length} revenue={upperRevenue} total={sales.length} color="#3b82f6" />
          <ShopBar label="🏬 Lower (Retail)" count={lowerSales.length} revenue={lowerRevenue} total={sales.length} color="#10b981" />
        </div>

        <div className="card">
          <h3 className="card-title">⚠️ Low Stock Alert</h3>
          {lowStockItems.length === 0 ? (
            <p className="empty-text">All items are well stocked ✅</p>
          ) : (
            lowStockItems.map(p => (
              <div key={p.id} className="low-stock-row">
                <span>{p.name}</span>
                <span className="low-stock-qty">{p.stock} {p.unit}s left</span>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="card">
        <h3 className="card-title">Recent Sales</h3>
        {sales.slice(0, 5).map(s => (
          <div key={s.id} className="recent-row">
            <div>
              <div className="recent-name">{s.customerName || "Walk-in"}</div>
              <div className="recent-meta">{new Date(s.date).toLocaleDateString()} · {s.shop === SHOPS.UPPER ? "🏢" : "🏬"} {s.items.length} item(s)</div>
            </div>
            <div className="recent-right">
              <div className="recent-total">{formatPKR(s.total)}</div>
              <div className="recent-paid" style={{ color: s.paid >= s.total ? "#10b981" : "#f59e0b" }}>
                {s.paid >= s.total ? "Paid" : `Due: ${formatPKR(s.total - s.paid)}`}
              </div>
            </div>
          </div>
        ))}
        {sales.length === 0 && <p className="empty-text">No sales yet</p>}
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color }) {
  return (
    <div className="stat-card" style={{ borderTop: `3px solid ${color}` }}>
      <span style={{ fontSize: 26 }}>{icon}</span>
      <div>
        <div className="stat-value" style={{ color }}>{value}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
}

function ShopBar({ label, count, revenue, total, color }) {
  const pct = total === 0 ? 0 : Math.round((count / total) * 100);
  return (
    <div className="shop-bar">
      <div className="shop-bar-label">
        <span>{label}</span>
        <span style={{ color, fontWeight: 700 }}>{count} sales · {formatPKR(revenue)}</span>
      </div>
      <div className="shop-bar-track"><div className="shop-bar-fill" style={{ width: pct + "%", background: color }} /></div>
    </div>
  );
}

function NewSale({ shop, products, customers, onSave, showToast }) {
  const isWholesale = shop === SHOPS.UPPER;
  const [customerId, setCustomerId] = useState("");
  const [walkInName, setWalkInName] = useState("");
  const [items, setItems] = useState([{ productId: "", qty: 1, price: 0, discount: 0 }]);
  const [paid, setPaid] = useState(0);

  function addItem() { setItems(prev => [...prev, { productId: "", qty: 1, price: 0, discount: 0 }]); }
  function removeItem(i) { setItems(prev => prev.filter((_, idx) => idx !== i)); }

  function updateItem(i, field, value) {
    setItems(prev => {
      const next = [...prev];
      next[i] = { ...next[i], [field]: value };
      if (field === "productId") {
        const p = products.find(x => x.id === Number(value));
        if (p) next[i].price = isWholesale ? p.wholesalePrice : p.retailPrice;
      }
      return next;
    });
  }

  const subtotal = items.reduce((sum, item) => {
    const qty = Number(item.qty) || 0;
    const price = Number(item.price) || 0;
    const disc = Number(item.discount) || 0;
    return sum + qty * price * (1 - disc / 100);
  }, 0);

  function handleSave() {
    const validItems = items.filter(i => i.productId && Number(i.qty) > 0);
    if (validItems.length === 0) return showToast("Add at least one item", "error");
    if (isWholesale && !customerId && !walkInName) return showToast("Select or enter a customer", "error");

    for (const item of validItems) {
      const p = products.find(x => x.id === Number(item.productId));
      if (p && p.stock < Number(item.qty)) return showToast(`Not enough stock for ${p.name} (only ${p.stock} left)`, "error");
    }

    const customer = customers.find(c => c.id === Number(customerId));
    const due = subtotal - Number(paid);

    const updatedProducts = products.map(p => {
      const item = validItems.find(i => Number(i.productId) === p.id);
      if (item) return { ...p, stock: p.stock - Number(item.qty) };
      return p;
    });

    const updatedCustomers = customers.map(c => {
      if (c.id === Number(customerId) && due > 0) return { ...c, balance: c.balance + due };
      return c;
    });

    const sale = {
      id: generateId(),
      date: new Date().toISOString(),
      shop,
      customerId: customerId || null,
      customerName: customer ? customer.name : (walkInName || "Walk-in"),
      items: validItems.map(i => ({ ...i, productName: products.find(p => p.id === Number(i.productId))?.name || "" })),
      total: subtotal,
      paid: Number(paid),
      due,
    };

    onSave(sale, updatedProducts, updatedCustomers);
  }

  return (
    <div className="page">
      <div className="page-header">
        <h2 className="page-title">New Sale</h2>
        <span className="page-shop-tag">{shop}</span>
      </div>

      <div className="card">
        <h3 className="card-title">Customer</h3>
        {isWholesale ? (
          <select className="input" value={customerId} onChange={e => setCustomerId(e.target.value)}>
            <option value="">— Select Customer —</option>
            {customers.map(c => <option key={c.id} value={c.id}>{c.name} {c.balance > 0 ? `(Due: ${formatPKR(c.balance)})` : ""}</option>)}
          </select>
        ) : (
          <input className="input" placeholder="Customer name (optional, leave blank for walk-in)" value={walkInName} onChange={e => setWalkInName(e.target.value)} />
        )}
      </div>

      <div className="card">
        <h3 className="card-title">Items</h3>
        {items.map((item, i) => (
          <div key={i} className="item-row">
            <select className="input item-select" value={item.productId} onChange={e => updateItem(i, "productId", e.target.value)}>
              <option value="">— Select Product —</option>
              {products.map(p => <option key={p.id} value={p.id}>{p.name} (Stock: {p.stock})</option>)}
            </select>
            <div className="item-row-numbers">
              <input type="number" placeholder="Qty" min={1} className="input item-num" value={item.qty} onChange={e => updateItem(i, "qty", e.target.value)} />
              <input type="number" placeholder="Price" className="input item-num" value={item.price} onChange={e => updateItem(i, "price", e.target.value)} />
              <input type="number" placeholder="Disc%" min={0} max={100} className="input item-num" value={item.discount} onChange={e => updateItem(i, "discount", e.target.value)} />
            </div>
            <div className="item-total-row">
              <div className="item-total">{formatPKR(((item.qty || 0) * (item.price || 0)) * (1 - (item.discount || 0) / 100))}</div>
              {items.length > 1 && <button className="remove-btn" onClick={() => removeItem(i)}>✕ Remove</button>}
            </div>
          </div>
        ))}
        <button className="add-item-btn" onClick={addItem}>+ Add Item</button>
      </div>

      <div className="card">
        <div className="total-row">
          <span className="total-label">Subtotal</span>
          <span className="total-value">{formatPKR(subtotal)}</span>
        </div>
        <div className="total-row">
          <label className="total-label">Amount Received</label>
          <input type="number" className="input total-input" value={paid} onChange={e => setPaid(e.target.value)} />
        </div>
        <div className="total-row">
          <span className="total-label">Remaining Due</span>
          <span className="total-value" style={{ color: subtotal - paid > 0 ? "#ef4444" : "#10b981" }}>{formatPKR(Math.max(0, subtotal - paid))}</span>
        </div>
        <button className="save-btn save-btn-full" onClick={handleSave}>✅ Save Sale</button>
      </div>
    </div>
  );
}

function Inventory({ products, setProducts, showToast }) {
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", category: "Undergarments", wholesalePrice: "", retailPrice: "", stock: "", unit: "piece", lowStockAt: "" });
  const [restock, setRestock] = useState({});

  function handleAdd() {
    if (!form.name || !form.wholesalePrice || !form.retailPrice || !form.stock) return showToast("Fill all fields", "error");
    const p = { ...form, id: generateId(), wholesalePrice: Number(form.wholesalePrice), retailPrice: Number(form.retailPrice), stock: Number(form.stock), lowStockAt: Number(form.lowStockAt) || 10 };
    setProducts(prev => [...prev, p]);
    setForm({ name: "", category: "Undergarments", wholesalePrice: "", retailPrice: "", stock: "", unit: "piece", lowStockAt: "" });
    setShowAdd(false);
    showToast("Product added!");
  }

  function handleRestock(id) {
    const qty = Number(restock[id]);
    if (!qty || qty <= 0) return showToast("Enter valid quantity", "error");
    setProducts(prev => prev.map(p => p.id === id ? { ...p, stock: p.stock + qty } : p));
    setRestock(prev => ({ ...prev, [id]: "" }));
    showToast("Stock updated!");
  }

  return (
    <div className="page">
      <div className="page-header">
        <h2 className="page-title">Inventory</h2>
        <button className="primary-btn" onClick={() => setShowAdd(!showAdd)}>+ Add Product</button>
      </div>

      {showAdd && (
        <div className="card">
          <h3 className="card-title">New Product</h3>
          <div className="form-grid">
            <input className="input" placeholder="Product name" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
            <select className="input" value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}>
              <option>Undergarments</option><option>Hosiery</option>
            </select>
            <input className="input" placeholder="Wholesale Price (₨)" type="number" value={form.wholesalePrice} onChange={e => setForm(p => ({ ...p, wholesalePrice: e.target.value }))} />
            <input className="input" placeholder="Retail Price (₨)" type="number" value={form.retailPrice} onChange={e => setForm(p => ({ ...p, retailPrice: e.target.value }))} />
            <input className="input" placeholder="Opening Stock" type="number" value={form.stock} onChange={e => setForm(p => ({ ...p, stock: e.target.value }))} />
            <select className="input" value={form.unit} onChange={e => setForm(p => ({ ...p, unit: e.target.value }))}>
              <option value="piece">Piece</option><option value="pair">Pair</option><option value="dozen">Dozen</option>
            </select>
            <input className="input" placeholder="Low stock alert at" type="number" value={form.lowStockAt} onChange={e => setForm(p => ({ ...p, lowStockAt: e.target.value }))} />
          </div>
          <button className="save-btn" onClick={handleAdd}>Add Product</button>
        </div>
      )}

      <div className="card table-card">
        <table className="table">
          <thead><tr>{["Product", "Category", "W/Sale Price", "Retail Price", "Stock", "Restock"].map(h => <th key={h} className="th">{h}</th>)}</tr></thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id} style={p.stock <= p.lowStockAt ? { background: "#fef2f2" } : {}}>
                <td className="td"><div className="product-name">{p.name}</div></td>
                <td className="td"><span className="cat-badge">{p.category}</span></td>
                <td className="td">{formatPKR(p.wholesalePrice)}</td>
                <td className="td">{formatPKR(p.retailPrice)}</td>
                <td className="td">
                  <span style={{ color: p.stock <= p.lowStockAt ? "#ef4444" : "#10b981", fontWeight: 700 }}>
                    {p.stock} {p.unit}s {p.stock <= p.lowStockAt ? "⚠️" : ""}
                  </span>
                </td>
                <td className="td">
                  <div className="restock-row">
                    <input type="number" placeholder="Qty" className="input restock-input" value={restock[p.id] || ""} onChange={e => setRestock(prev => ({ ...prev, [p.id]: e.target.value }))} />
                    <button className="small-btn" onClick={() => handleRestock(p.id)}>Add</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mobile-cards">
        {products.map(p => (
          <div key={p.id} className="product-card" style={p.stock <= p.lowStockAt ? { borderColor: "#fecaca" } : {}}>
            <div className="product-card-top">
              <div className="product-name">{p.name}</div>
              <span className="cat-badge">{p.category}</span>
            </div>
            <div className="product-card-prices">
              <span>Wholesale: <b>{formatPKR(p.wholesalePrice)}</b></span>
              <span>Retail: <b>{formatPKR(p.retailPrice)}</b></span>
            </div>
            <div className="product-card-stock">
              <span style={{ color: p.stock <= p.lowStockAt ? "#ef4444" : "#10b981", fontWeight: 700 }}>
                {p.stock} {p.unit}s {p.stock <= p.lowStockAt ? "⚠️ Low" : ""}
              </span>
            </div>
            <div className="restock-row">
              <input type="number" placeholder="Restock qty" className="input restock-input" value={restock[p.id] || ""} onChange={e => setRestock(prev => ({ ...prev, [p.id]: e.target.value }))} />
              <button className="small-btn" onClick={() => handleRestock(p.id)}>Add Stock</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Customers({ customers, setCustomers, sales, setPayments, showToast }) {
  const [showAdd, setShowAdd] = useState(false);
  const [selected, setSelected] = useState(null);
  const [payAmount, setPayAmount] = useState("");
  const [form, setForm] = useState({ name: "", phone: "", address: "", creditLimit: "" });

  function handleAdd() {
    if (!form.name) return showToast("Enter customer name", "error");
    setCustomers(prev => [...prev, { ...form, id: generateId(), balance: 0, creditLimit: Number(form.creditLimit) || 0 }]);
    setForm({ name: "", phone: "", address: "", creditLimit: "" });
    setShowAdd(false);
    showToast("Customer added!");
  }

  function handlePayment(cust) {
    const amt = Number(payAmount);
    if (!amt || amt <= 0) return showToast("Enter valid amount", "error");
    if (amt > cust.balance) return showToast("Amount exceeds balance", "error");
    setCustomers(prev => prev.map(c => c.id === cust.id ? { ...c, balance: c.balance - amt } : c));
    setPayments(prev => [...prev, { id: generateId(), customerId: cust.id, amount: amt, date: new Date().toISOString() }]);
    setPayAmount("");
    showToast("Payment recorded!");
  }

  const custSales = selected ? sales.filter(s => s.customerId === selected.id) : [];
  const liveSelected = selected ? customers.find(c => c.id === selected.id) : null;

  return (
    <div className="page">
      <div className="page-header">
        <h2 className="page-title">Customers</h2>
        <button className="primary-btn" onClick={() => { setShowAdd(!showAdd); setSelected(null); }}>+ Add Customer</button>
      </div>

      {showAdd && (
        <div className="card">
          <h3 className="card-title">New Customer</h3>
          <div className="form-grid">
            <input className="input" placeholder="Customer name" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
            <input className="input" placeholder="Phone" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} />
            <input className="input" placeholder="Address" value={form.address} onChange={e => setForm(p => ({ ...p, address: e.target.value }))} />
            <input className="input" placeholder="Credit Limit (₨)" type="number" value={form.creditLimit} onChange={e => setForm(p => ({ ...p, creditLimit: e.target.value }))} />
          </div>
          <button className="save-btn" onClick={handleAdd}>Add Customer</button>
        </div>
      )}

      <div className="two-col">
        <div className="card">
          {customers.map(c => (
            <div key={c.id} className={`cust-row ${selected?.id === c.id ? "cust-row-active" : ""}`} onClick={() => { setSelected(c); setShowAdd(false); }}>
              <div>
                <div className="cust-name">{c.name}</div>
                <div className="cust-meta">{c.phone} · {c.address}</div>
              </div>
              <div className="cust-right">
                <div style={{ color: c.balance > 0 ? "#ef4444" : "#10b981", fontWeight: 700 }}>
                  {c.balance > 0 ? `Due: ${formatPKR(c.balance)}` : "Clear ✅"}
                </div>
                <div className="cust-meta">Limit: {formatPKR(c.creditLimit)}</div>
              </div>
            </div>
          ))}
          {customers.length === 0 && <p className="empty-text">No customers yet</p>}
        </div>

        {liveSelected && (
          <div className="card">
            <h3 className="card-title">{liveSelected.name} — Account</h3>
            <div className="account-stat">
              <span>Outstanding Balance</span>
              <span style={{ color: liveSelected.balance > 0 ? "#ef4444" : "#10b981", fontWeight: 700, fontSize: 20 }}>{formatPKR(liveSelected.balance)}</span>
            </div>
            {liveSelected.balance > 0 && (
              <div className="pay-row">
                <input type="number" placeholder="Payment amount" className="input" value={payAmount} onChange={e => setPayAmount(e.target.value)} />
                <button className="save-btn" onClick={() => handlePayment(liveSelected)}>Record Payment</button>
              </div>
            )}
            <h4 className="hist-title">Sales History</h4>
            {custSales.slice(0, 8).map(s => (
              <div key={s.id} className="hist-row">
                <span>{new Date(s.date).toLocaleDateString()}</span>
                <span>{s.items.length} item(s)</span>
                <span>{formatPKR(s.total)}</span>
                <span style={{ color: s.due > 0 ? "#ef4444" : "#10b981" }}>{s.due > 0 ? `Due ${formatPKR(s.due)}` : "Paid"}</span>
              </div>
            ))}
            {custSales.length === 0 && <p className="empty-text">No sales for this customer</p>}
          </div>
        )}
      </div>
    </div>
  );
}

function SalesHistory({ sales }) {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const filtered = sales.filter(s => {
    if (filter === "upper" && s.shop !== SHOPS.UPPER) return false;
    if (filter === "lower" && s.shop !== SHOPS.LOWER) return false;
    if (filter === "due" && s.due <= 0) return false;
    if (search && !s.customerName.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="page">
      <div className="page-header"><h2 className="page-title">Sales History</h2></div>

      <div className="filter-bar">
        {[["all", "All"], ["upper", "🏢 Upper"], ["lower", "🏬 Lower"], ["due", "⚠️ Dues"]].map(([val, label]) => (
          <button key={val} className={`filter-btn ${filter === val ? "filter-btn-active" : ""}`} onClick={() => setFilter(val)}>{label}</button>
        ))}
        <input className="input search-input" placeholder="Search customer..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="card">
        {filtered.length === 0 && <p className="empty-text">No sales found</p>}
        {filtered.map(s => (
          <div key={s.id} className="sale-card">
            <div className="sale-card-top">
              <div>
                <span className="sale-customer">{s.customerName}</span>
                <span className="sale-shop-tag">{s.shop === SHOPS.UPPER ? "🏢 Wholesale" : "🏬 Retail"}</span>
              </div>
              <div className="sale-right">
                <div className="sale-total">{formatPKR(s.total)}</div>
                <div style={{ color: s.due > 0 ? "#ef4444" : "#10b981", fontSize: 12 }}>{s.due > 0 ? `Due: ${formatPKR(s.due)}` : "Fully Paid ✅"}</div>
              </div>
            </div>
            <div className="sale-items">{s.items.map((item, i) => <span key={i} className="sale-item">{item.productName} × {item.qty}</span>)}</div>
            <div className="sale-meta">{new Date(s.date).toLocaleString()}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
