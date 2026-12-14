
import { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard, Sprout, Store, IndianRupee, ChartColumn,
  Menu, Search, RefreshCw, Plus, Leaf, MapPin, CalendarDays,
  TrendingUp, Package, Activity, AlertCircle, CheckCircle2,
  Wheat, ChevronRight, FileText,Bell,
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from "recharts";

import Alerts from "./Alerts";
import Reports from "./Reports";
import API from "./services/api";
import "./App.css";

const emptyCrop = {
  cropName: "",
  category: "Vegetable",
  description: "",
  defaultUnit: "Quintal"
};

const emptyMarket = {
  marketName: "",
  district: "",
  state: "Karnataka",
  address: ""
};

const emptyPrice = {
  crop: "",
  market: "",
  date: new Date().toISOString().slice(0, 10),
  minPrice: "",
  maxPrice: "",
  modalPrice: "",
  unit: "Quintal",
  qualityGrade: "A",
  source: "Manual Entry"
};



function getArray(response) {
  const data = response?.data;
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

function formatDate(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("en-IN");
}

function money(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "-";
  return "₹" + amount.toLocaleString("en-IN");
}

function App() {
  const [crops, setCrops] = useState([]);
  const [markets, setMarkets] = useState([]);
  const [prices, setPrices] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [cropForm, setCropForm] = useState(emptyCrop);
  const [marketForm, setMarketForm] = useState(emptyMarket);
  const [priceForm, setPriceForm] = useState(emptyPrice);

  const [selectedCrop, setSelectedCrop] = useState("");
  const [comparison, setComparison] = useState([]);
  const [comparisonLoading, setComparisonLoading] = useState(false);

  const [searchCrop, setSearchCrop] = useState("");
  const [filterMarket, setFilterMarket] = useState("All");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [activePage, setActivePage] = useState("dashboard");

  async function fetchData() {
    setLoading(true);
    setError("");

    try {
      const [cropResponse, marketResponse, priceResponse] =
        await Promise.all([
          API.get("/crops"),
          API.get("/markets"),
          API.get("/prices")
        ]);

      const cropData = getArray(cropResponse);
      const marketData = getArray(marketResponse);
      const priceData = getArray(priceResponse);

      setCrops(cropData);
      setMarkets(marketData);
      setPrices(priceData);

      if (cropData.length > 0 && !selectedCrop) {
        setSelectedCrop(cropData[0]._id);
      }
    } catch (err) {
      console.error("Dashboard loading error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to connect to backend. Check whether the backend server is running."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  function showMessage(text) {
    setMessage(text);
    window.setTimeout(() => setMessage(""), 3500);
  }

  async function addCrop(event) {
    event.preventDefault();

    try {
      await API.post("/crops", cropForm);
      setCropForm(emptyCrop);
      showMessage("Crop added successfully.");
      await fetchData();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to add crop.");
    }
  }

  async function addMarket(event) {
    event.preventDefault();

    try {
      await API.post("/markets", marketForm);
      setMarketForm(emptyMarket);
      showMessage("Market added successfully.");
      await fetchData();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to add market.");
    }
  }

  async function addPrice(event) {
    event.preventDefault();

    if (!priceForm.crop || !priceForm.market || !priceForm.date) {
      alert("Please select a crop, market and price date.");
      return;
    }

    if (
      priceForm.minPrice === "" ||
      priceForm.maxPrice === "" ||
      priceForm.modalPrice === ""
    ) {
      alert("Please enter minimum, maximum and modal prices.");
      return;
    }

    const min = Number(priceForm.minPrice);
    const max = Number(priceForm.maxPrice);
    const modal = Number(priceForm.modalPrice);

    if (
      !Number.isFinite(min) ||
      !Number.isFinite(max) ||
      !Number.isFinite(modal) ||
      min < 0 ||
      max < 0 ||
      modal < 0 ||
      min > max ||
      modal < min ||
      modal > max
    ) {
      alert("Enter valid prices: Minimum price ≤ Modal price ≤ Maximum price.");
      return;
    }

    try {
      const payload = {
        crop: priceForm.crop,
        market: priceForm.market,
        date: priceForm.date,
        minPrice: min,
        maxPrice: max,
        modalPrice: modal,
        unit: priceForm.unit || "Quintal",
        qualityGrade: priceForm.qualityGrade || "Other",
        source: priceForm.source || "Manual Entry"
      };

      const response = await API.post("/prices", payload);

      if (!response.data?.success) {
        throw new Error(
          response.data?.message ||
          "The server did not confirm that the price was saved."
        );
      }

      setPriceForm({
        ...emptyPrice,
        date: new Date().toISOString().slice(0, 10)
      });

      showMessage("Crop price record saved successfully.");
      await fetchData();
    } catch (err) {
      console.error("Save price record failed:", err);

      alert(
        "Price record was not saved: " +
        (err.response?.data?.message || err.message)
      );
    }
  }

  async function comparePrices() {
    if (!selectedCrop) {
      alert("Please select a crop first.");
      return;
    }

    setComparisonLoading(true);

    try {
      const response = await API.get(`/prices/compare/${selectedCrop}`);
      const result = response.data?.data;
      setComparison(Array.isArray(result) ? result : []);
    } catch (err) {
      console.error("Price comparison error:", err);
      alert(err.response?.data?.message || "Unable to compare prices.");
      setComparison([]);
    } finally {
      setComparisonLoading(false);
    }
  }

  const filteredPrices = useMemo(() => {
    return prices.filter((item) => {
      const cropName = item.crop?.cropName || "";
      const marketId = item.market?._id || "";

      const matchesCrop = cropName
        .toLowerCase()
        .includes(searchCrop.toLowerCase());

      const matchesMarket =
        filterMarket === "All" || marketId === filterMarket;

      return matchesCrop && matchesMarket;
    });
  }, [prices, searchCrop, filterMarket]);

  const averagePrice = prices.length
    ? prices.reduce((sum, item) => sum + Number(item.modalPrice || 0), 0) /
      prices.length
    : 0;

  const latestPrices = [...prices]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  const chartData = prices
    .filter((item) => !selectedCrop || item.crop?._id === selectedCrop)
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .map((item) => ({
      date: new Date(item.date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short"
      }),
      modalPrice: Number(item.modalPrice || 0),
      cropName: item.crop?.cropName || "Unknown crop",
      marketName: item.market?.marketName || "Unknown market"
    }));

  const navigation = [
    { name: "Dashboard", icon: LayoutDashboard, id: "dashboard" },
    { name: "Crop Management", icon: Sprout, id: "crops" },
    { name: "Market Management", icon: Store, id: "markets" },
    { name: "Daily Crop Prices", icon: IndianRupee, id: "prices" },
    { name: "Price Comparison", icon: ChartColumn, id: "comparison" },
    { name: "Price Charts", icon: TrendingUp, id: "charts" },
    { name: "Market Data Sources", icon: Activity, id: "sources" },
    { name: "PDF & Excel Reports", icon: FileText, id: "reports" },
    { name: "Price Alerts", icon: Bell, id: "alerts" },
  ];

  function navigateTo(id) {
    setActivePage(id);
    setSidebarOpen(false);

    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }, 50);
  }

  return (
    <div className="app-layout">
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon"><Leaf size={25} /></div>
          <div>
            <h2>AgriMarket</h2>
            <span>Management System</span>
          </div>
        </div>

        <div className="menu-label">MAIN MENU</div>

        <nav className="sidebar-nav">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={`nav-item ${activePage === item.id ? "active" : ""}`}
                onClick={() => navigateTo(item.id)}
              >
                <Icon size={19} />
                <span>{item.name}</span>
                <ChevronRight size={15} className="nav-arrow" />
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-help-icon"><Wheat size={23} /></div>
          <strong>Karnataka Agriculture</strong>
          <p>Crop and market price management in one place.</p>
        </div>
      </aside>

      {sidebarOpen && (
        <button
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close menu"
        />
      )}

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle navigation"
            >
              <Menu size={23} />
            </button>

            <div>
              <p className="breadcrumb">Agriculture / Management</p>
              <h1>Agriculture Market Dashboard</h1>
            </div>
          </div>

          <div className="topbar-right">
            <div className="system-status">
              <span className="status-dot" />
              System Dashboard
            </div>

            <button
              className="refresh-button"
              onClick={fetchData}
              title="Refresh data"
            >
              <RefreshCw size={17} />
            </button>
          </div>
        </header>

        <div className="page-content">
          <section className="welcome-banner" id="dashboard">
            <div>
              <span className="welcome-tag">AGRICULTURE MANAGEMENT</span>
              <h2>Welcome to Agriculture Market Management</h2>
              <p>
                Manage agricultural crops, Karnataka markets and daily crop
                prices from one central dashboard.
              </p>
            </div>

            <div className="welcome-illustration">
              <Sprout size={76} strokeWidth={1.3} />
            </div>
          </section>

          {error && (
            <div className="alert error-alert">
              <AlertCircle size={19} />
              {error}
            </div>
          )}

          {message && (
            <div className="alert success-alert">
              <CheckCircle2 size={19} />
              {message}
            </div>
          )}

          {loading && (
            <div className="loading-message">Loading dashboard data...</div>
          )}

          <section className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon green"><Sprout size={23} /></div>
              <div>
                <p>Total Crops</p>
                <h2>{crops.length}</h2>
                <span>Available crop varieties</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon orange"><Store size={23} /></div>
              <div>
                <p>Total Markets</p>
                <h2>{markets.length}</h2>
                <span>Agricultural market locations</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon blue"><IndianRupee size={23} /></div>
              <div>
                <p>Total Price Records</p>
                <h2>{prices.length}</h2>
                <span>Recorded crop prices</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon purple"><TrendingUp size={23} /></div>
              <div>
                <p>Average Modal Price</p>
                <h2>{money(averagePrice)}</h2>
                <span>Across available records</span>
              </div>
            </div>
          </section>

          <section className="panel" id="charts">
            <div className="panel-heading">
              <div>
                <span className="section-kicker">PRICE ANALYTICS</span>
                <h3><TrendingUp size={21} /> Crop Price Trend</h3>
                <p>View modal price changes using your saved price records.</p>
              </div>
            </div>

            <div className="filter-bar">
              <select
                value={selectedCrop}
                onChange={(e) => setSelectedCrop(e.target.value)}
              >
                <option value="">All Crops</option>
                {crops.map((crop) => (
                  <option key={crop._id} value={crop._id}>
                    {crop.cropName}
                  </option>
                ))}
              </select>
            </div>

            {chartData.length > 0 ? (
              <div style={{ width: "100%", height: "350px", marginTop: "20px" }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 10, right: 20, left: 10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis tickFormatter={(value) => `₹${value}`} />
                    <Tooltip
                      formatter={(value) => [money(value), "Modal Price"]}
                      labelFormatter={(label) => `Date: ${label}`}
                    />
                    <Line
                      type="monotone"
                      dataKey="modalPrice"
                      name="Modal Price"
                      stroke="#16834a"
                      strokeWidth={3}
                      dot={{ r: 4 }}
                      activeDot={{ r: 7 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="empty-state">
                No price records available for this selection. Add a price record first.
              </p>
            )}
          </section>

          <section className="content-grid">
            <div className="panel quick-panel">
              <div className="panel-heading">
                <div>
                  <span className="section-kicker">QUICK OVERVIEW</span>
                  <h3>Market Information</h3>
                </div>
                <Activity size={22} className="heading-icon" />
              </div>

              <div className="overview-row">
                <div className="overview-icon"><Package size={20} /></div>
                <div><strong>{crops.length} Crops</strong><span>Registered in the system</span></div>
              </div>

              <div className="overview-row">
                <div className="overview-icon"><MapPin size={20} /></div>
                <div><strong>{markets.length} Markets</strong><span>Registered locations</span></div>
              </div>

              <div className="overview-row">
                <div className="overview-icon"><CalendarDays size={20} /></div>
                <div><strong>{prices.length} Price Records</strong><span>Stored observations</span></div>
              </div>
            </div>

            <div className="panel latest-panel">
              <div className="panel-heading">
                <div>
                  <span className="section-kicker">RECENT ACTIVITY</span>
                  <h3>Latest Price Records</h3>
                </div>

                <button className="text-button" onClick={() => navigateTo("prices")}>
                  View all
                </button>
              </div>

              {latestPrices.length === 0 ? (
                <p className="empty-state">No price records available yet.</p>
              ) : (
                <div className="latest-list">
                  {latestPrices.map((item) => (
                    <div className="latest-item" key={item._id}>
                      <div className="latest-crop-icon"><Wheat size={19} /></div>

                      <div className="latest-details">
                        <strong>{item.crop?.cropName || "Unknown crop"}</strong>
                        <span>{item.market?.marketName || "Unknown market"}</span>
                      </div>

                      <div className="latest-price">
                        <strong>{money(item.modalPrice)}</strong>
                        <span>{formatDate(item.date)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className="panel form-panel" id="crops">
            <div className="panel-heading">
              <div>
                <span className="section-kicker">CROP DIRECTORY</span>
                <h3><Sprout size={21} /> Add New Crop</h3>
                <p>Register a crop variety in the agriculture database.</p>
              </div>
            </div>

            <form onSubmit={addCrop} className="data-form">
              <label>
                Crop Name
                <input
                  value={cropForm.cropName}
                  onChange={(e) => setCropForm({ ...cropForm, cropName: e.target.value })}
                  placeholder="Enter crop name"
                  required
                />
              </label>

              <label>
                Category
                <select
                  value={cropForm.category}
                  onChange={(e) => setCropForm({ ...cropForm, category: e.target.value })}
                >
                  {["Cereal", "Millet", "Pulse", "Oilseed", "Vegetable", "Fruit", "Cash Crop", "Plantation Crop"].map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>

              <label>
                Default Unit
                <select
                  value={cropForm.defaultUnit}
                  onChange={(e) => setCropForm({ ...cropForm, defaultUnit: e.target.value })}
                >
                  <option>Quintal</option>
                  <option>Kg</option>
                  <option>Ton</option>
                </select>
              </label>

              <label>
                Description
                <input
                  value={cropForm.description}
                  onChange={(e) => setCropForm({ ...cropForm, description: e.target.value })}
                  placeholder="Short description (optional)"
                />
              </label>

              <div className="form-actions">
                <button className="primary-button" type="submit">
                  <Plus size={18} /> Add Crop
                </button>
              </div>
            </form>

            <div className="table-heading">
              <h4>Available Crops ({crops.length})</h4>
            </div>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr><th>Crop Name</th><th>Category</th><th>Unit</th></tr>
                </thead>
                <tbody>
                  {crops.length ? crops.map((crop) => (
                    <tr key={crop._id}>
                      <td className="strong-cell">{crop.cropName}</td>
                      <td><span className="category-pill">{crop.category}</span></td>
                      <td>{crop.defaultUnit || "Quintal"}</td>
                    </tr>
                  )) : (
                    <tr><td colSpan="3" className="empty-cell">No crops found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="panel form-panel" id="markets">
            <div className="panel-heading">
              <div>
                <span className="section-kicker">MARKET DIRECTORY</span>
                <h3><Store size={21} /> Add New Market</h3>
                <p>Add agricultural market locations in Karnataka.</p>
              </div>
            </div>

            <form onSubmit={addMarket} className="data-form">
              <label>
                Market Name
                <input
                  value={marketForm.marketName}
                  onChange={(e) => setMarketForm({ ...marketForm, marketName: e.target.value })}
                  placeholder="Example: Davangere APMC"
                  required
                />
              </label>

              <label>
                District
                <input
                  value={marketForm.district}
                  onChange={(e) => setMarketForm({ ...marketForm, district: e.target.value })}
                  placeholder="Enter district"
                  required
                />
              </label>

              <label>
                State
                <input
                  value={marketForm.state}
                  onChange={(e) => setMarketForm({ ...marketForm, state: e.target.value })}
                  required
                />
              </label>

              <label>
                Address
                <input
                  value={marketForm.address}
                  onChange={(e) => setMarketForm({ ...marketForm, address: e.target.value })}
                  placeholder="Market address (optional)"
                />
              </label>

              <div className="form-actions">
                <button className="primary-button" type="submit">
                  <Plus size={18} /> Add Market
                </button>
              </div>
            </form>

            <div className="table-heading">
              <h4>Karnataka Agricultural Markets ({markets.length})</h4>
            </div>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr><th>Market Name</th><th>District</th><th>State</th></tr>
                </thead>
                <tbody>
                  {markets.length ? markets.map((market) => (
                    <tr key={market._id}>
                      <td className="strong-cell">{market.marketName}</td>
                      <td>{market.district}</td>
                      <td>{market.state}</td>
                    </tr>
                  )) : (
                    <tr><td colSpan="3" className="empty-cell">No markets found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="panel form-panel" id="prices">
            <div className="panel-heading">
              <div>
                <span className="section-kicker">PRICE ENTRY</span>
                <h3><IndianRupee size={21} /> Add Daily Crop Price</h3>
                <p>Record the minimum, maximum and modal price for a crop.</p>
              </div>
            </div>

            <form onSubmit={addPrice} className="data-form">
              <label>
                Select Crop
                <select
                  value={priceForm.crop}
                  onChange={(e) => setPriceForm({ ...priceForm, crop: e.target.value })}
                  required
                >
                  <option value="">Choose crop</option>
                  {crops.map((crop) => (
                    <option key={crop._id} value={crop._id}>{crop.cropName}</option>
                  ))}
                </select>
              </label>

              <label>
                Select Market
                <select
                  value={priceForm.market}
                  onChange={(e) => setPriceForm({ ...priceForm, market: e.target.value })}
                  required
                >
                  <option value="">Choose market</option>
                  {markets.map((market) => (
                    <option key={market._id} value={market._id}>{market.marketName}</option>
                  ))}
                </select>
              </label>

              <label>
                Price Date
                <input
                  type="date"
                  value={priceForm.date}
                  onChange={(e) => setPriceForm({ ...priceForm, date: e.target.value })}
                  required
                />
              </label>

              <label>
                Minimum Price (₹)
                <input
                  type="number"
                  min="0"
                  value={priceForm.minPrice}
                  onChange={(e) => setPriceForm({ ...priceForm, minPrice: e.target.value })}
                  placeholder="Minimum price"
                  required
                />
              </label>

              <label>
                Maximum Price (₹)
                <input
                  type="number"
                  min="0"
                  value={priceForm.maxPrice}
                  onChange={(e) => setPriceForm({ ...priceForm, maxPrice: e.target.value })}
                  placeholder="Maximum price"
                  required
                />
              </label>

              <label>
                Modal Price (₹)
                <input
                  type="number"
                  min="0"
                  value={priceForm.modalPrice}
                  onChange={(e) => setPriceForm({ ...priceForm, modalPrice: e.target.value })}
                  placeholder="Modal price"
                  required
                />
              </label>

              <label>
                Unit
                <select
                  value={priceForm.unit}
                  onChange={(e) => setPriceForm({ ...priceForm, unit: e.target.value })}
                >
                  <option>Quintal</option>
                  <option>Kg</option>
                  <option>Ton</option>
                </select>
              </label>

              <label>
                Quality
                <select
                  value={priceForm.qualityGrade}
                  onChange={(e) => setPriceForm({ ...priceForm, qualityGrade: e.target.value })}
                >
                  <option value="A">Quality A</option>
                  <option value="B">Quality B</option>
                  <option value="C">Quality C</option>
                  <option value="Other">Other</option>
                </select>
              </label>

              <div className="form-actions">
                <button className="primary-button" type="submit">
                  <Plus size={18} /> Save Price Record
                </button>
              </div>
            </form>
          </section>

          <section className="panel" id="comparison">
            <div className="panel-heading">
              <div>
                <span className="section-kicker">MARKET ANALYSIS</span>
                <h3><ChartColumn size={21} /> Compare Prices Across Markets</h3>
                <p>Compare the latest available prices for a selected crop.</p>
              </div>
            </div>

            <div className="filter-bar">
              <select
                value={selectedCrop}
                onChange={(e) => setSelectedCrop(e.target.value)}
              >
                <option value="">Select Crop</option>
                {crops.map((crop) => (
                  <option key={crop._id} value={crop._id}>{crop.cropName}</option>
                ))}
              </select>

              <button
                className="primary-button"
                onClick={comparePrices}
                disabled={comparisonLoading}
              >
                <ChartColumn size={18} />
                {comparisonLoading ? "Comparing..." : "Compare Prices"}
              </button>
            </div>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Market</th>
                    <th>District</th>
                    <th>Minimum Price</th>
                    <th>Maximum Price</th>
                    <th>Modal Price</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {comparison.length ? comparison.map((item, index) => {
                    const market = item.market || {};

                    return (
                      <tr key={item._id || market._id || index}>
                        <td className="strong-cell">{item.marketName || market.marketName || "-"}</td>
                        <td>{item.district || market.district || "-"}</td>
                        <td>{money(item.minimumPrice ?? item.minPrice)}</td>
                        <td>{money(item.maximumPrice ?? item.maxPrice)}</td>
                        <td className="price-cell">{money(item.modalPrice)}</td>
                        <td>{formatDate(item.latestDate || item.date)}</td>
                      </tr>
                    );
                  }) : (
                    <tr>
                      <td colSpan="6" className="empty-cell">
                        Select a crop and click Compare Prices.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="panel" id="all-records">
            <div className="panel-heading">
              <div>
                <span className="section-kicker">DATABASE RECORDS</span>
                <h3><Package size={21} /> All Crop Price Records</h3>
                <p>Search and filter the saved crop price observations.</p>
              </div>

              <button className="outline-button" onClick={fetchData}>
                <RefreshCw size={16} /> Refresh Records
              </button>
            </div>

            <div className="filter-bar records-filter">
              <div className="search-field">
                <Search size={18} />
                <input
                  value={searchCrop}
                  onChange={(e) => setSearchCrop(e.target.value)}
                  placeholder="Search crop name..."
                />
              </div>

              <select
                value={filterMarket}
                onChange={(e) => setFilterMarket(e.target.value)}
              >
                <option value="All">All Markets</option>
                {markets.map((market) => (
                  <option key={market._id} value={market._id}>{market.marketName}</option>
                ))}
              </select>
            </div>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Crop</th><th>Market</th><th>District</th><th>Date</th>
                    <th>Minimum</th><th>Maximum</th><th>Modal</th><th>Unit</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPrices.length ? filteredPrices.map((item) => (
                    <tr key={item._id}>
                      <td className="strong-cell">{item.crop?.cropName || "-"}</td>
                      <td>{item.market?.marketName || "-"}</td>
                      <td>{item.market?.district || "-"}</td>
                      <td>{formatDate(item.date)}</td>
                      <td>{money(item.minPrice)}</td>
                      <td>{money(item.maxPrice)}</td>
                      <td className="price-cell">{money(item.modalPrice)}</td>
                      <td>{item.unit || "Quintal"}</td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan="8" className="empty-cell">No price records found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="table-footer">
              Showing {filteredPrices.length} of {prices.length} price records
            </div>
          </section>

          <section className="panel" id="sources">
            <div className="panel-heading">
              <div>
                <span className="section-kicker">OFFICIAL INFORMATION</span>
                <h3><Activity size={21} /> Government Market Price Sources</h3>
                <p>Open these portals to check published agricultural commodity and mandi price information.</p>
              </div>
            </div>

            <div className="content-grid">
              <div className="panel">
                <h3>AGMARKNET</h3>
                <p>Government portal for agricultural market prices and arrivals.</p>
                <a href="https://agmarknet.gov.in/" target="_blank" rel="noopener noreferrer">
                  Visit AGMARKNET →
                </a>
              </div>

              <div className="panel">
                <h3>data.gov.in</h3>
                <p>Explore government mandi commodity price datasets, including minimum, maximum and modal prices.</p>
                <a
                  href="https://data.gov.in/catalog/current-daily-price-various-commodities-various-markets-mandi"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View Mandi Price Dataset →
                </a>
              </div>

              <div className="panel">
                <h3>e-NAM</h3>
                <p>National Agriculture Market portal for mandi trading and market information.</p>
                <a href="https://www.enam.gov.in/web/trading-details" target="_blank" rel="noopener noreferrer">
                  View e-NAM Trading Details →
                </a>
              </div>
            </div>

            <p className="empty-state">
              Note: These are external information sources. The chart above displays records saved in your own database; government prices are not automatically imported.
            </p>
          </section>

          {/* PDF AND EXCEL REPORTS */}
          <section id="reports">
            <Reports
              prices={prices}
              crops={crops}
              markets={markets}
            />
          </section>

          {/* PRICE ALERTS */}
<section id="alerts">
    <Alerts crops={crops} />
</section>

          <footer className="footer">
            <div className="footer-brand">
              <Leaf size={19} /> AgriMarket Management System
            </div>
            <span>Karnataka Crop and Market Price Management</span>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default App;
