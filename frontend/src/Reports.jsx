
import { useMemo, useState } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import {
  FileText,
  FileSpreadsheet,
  Download,
  CalendarDays,
  IndianRupee
} from "lucide-react";

function formatDate(value) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleDateString("en-IN");
}

function formatMoney(value) {
  const amount = Number(value);

  if (!Number.isFinite(amount)) return "0";

  return "₹" + amount.toLocaleString("en-IN");
}

function getId(value) {
  if (!value) return "";
  return String(value._id || value);
}

function Reports({ prices = [], crops = [], markets = [] }) {
  const [cropFilter, setCropFilter] = useState("All");
  const [marketFilter, setMarketFilter] = useState("All");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const filteredPrices = useMemo(() => {
    return prices.filter((item) => {
      const cropId = getId(item.crop);
      const marketId = getId(item.market);

      const itemDate = item.date
        ? new Date(item.date).toISOString().slice(0, 10)
        : "";

      const matchesCrop =
        cropFilter === "All" || cropId === cropFilter;

      const matchesMarket =
        marketFilter === "All" || marketId === marketFilter;

      const matchesStart =
        !startDate || itemDate >= startDate;

      const matchesEnd =
        !endDate || itemDate <= endDate;

      return (
        matchesCrop &&
        matchesMarket &&
        matchesStart &&
        matchesEnd
      );
    });
  }, [prices, cropFilter, marketFilter, startDate, endDate]);

  const totalModalPrice = filteredPrices.reduce(
    (sum, item) => sum + Number(item.modalPrice || 0),
    0
  );

  const averageModalPrice = filteredPrices.length
    ? totalModalPrice / filteredPrices.length
    : 0;

  const reportRows = filteredPrices.map((item, index) => ({
    "Sl. No.": index + 1,
    "Crop": item.crop?.cropName || "Unknown",
    "Market": item.market?.marketName || "Unknown",
    "District": item.market?.district || "-",
    "Date": formatDate(item.date),
    "Minimum Price": Number(item.minPrice || 0),
    "Maximum Price": Number(item.maxPrice || 0),
    "Modal Price": Number(item.modalPrice || 0),
    "Unit": item.unit || "Quintal",
    "Quality": item.qualityGrade || "-"
  }));

  function downloadExcel() {
    if (reportRows.length === 0) {
      alert("No records available for the selected filters.");
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(reportRows);

    worksheet["!cols"] = [
      { wch: 10 },
      { wch: 18 },
      { wch: 22 },
      { wch: 18 },
      { wch: 15 },
      { wch: 16 },
      { wch: 16 },
      { wch: 16 },
      { wch: 12 },
      { wch: 12 }
    ];

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "Agriculture Price Report"
    );

    const summary = [
      { "Report Summary": "Total Price Records", "Value": filteredPrices.length },
      { "Report Summary": "Average Modal Price", "Value": averageModalPrice },
      { "Report Summary": "Total Modal Price", "Value": totalModalPrice },
      { "Report Summary": "Generated On", "Value": new Date().toLocaleDateString("en-IN") }
    ];

    const summarySheet = XLSX.utils.json_to_sheet(summary);

    XLSX.utils.book_append_sheet(
      workbook,
      summarySheet,
      "Summary"
    );

    XLSX.writeFile(
      workbook,
      "Agriculture_Market_Price_Report.xlsx"
    );
  }

  function downloadPDF() {
    if (reportRows.length === 0) {
      alert("No records available for the selected filters.");
      return;
    }

    const doc = new jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: "a4"
    });

    doc.setFontSize(18);
    doc.text("Agriculture Market Price Report", 14, 16);

    doc.setFontSize(10);
    doc.text(
      `Generated on: ${new Date().toLocaleDateString("en-IN")}`,
      14,
      24
    );

    doc.text(
      `Total Records: ${filteredPrices.length}`,
      14,
      31
    );

    doc.text(
      `Average Modal Price: Rs. ${averageModalPrice.toFixed(2)}`,
      14,
      38
    );

    autoTable(doc, {
      startY: 45,
      head: [[
        "Sl.No.",
        "Crop",
        "Market",
        "District",
        "Date",
        "Min Price",
        "Max Price",
        "Modal Price",
        "Unit",
        "Quality"
      ]],
      body: reportRows.map((row) => [
        row["Sl. No."],
        row["Crop"],
        row["Market"],
        row["District"],
        row["Date"],
        row["Minimum Price"],
        row["Maximum Price"],
        row["Modal Price"],
        row["Unit"],
        row["Quality"]
      ]),
      theme: "grid",
      styles: {
        fontSize: 8,
        cellPadding: 3
      },
      headStyles: {
        fillColor: [22, 131, 74]
      }
    });

    doc.save("Agriculture_Market_Price_Report.pdf");
  }

  return (
    <section className="panel reports-panel">
      <div className="panel-heading">
        <div>
          <span className="section-kicker">REPORT MANAGEMENT</span>
          <h3>
            <FileText size={22} />
            PDF & Excel Reports
          </h3>
          <p>
            Generate downloadable reports from your saved agriculture market
            price records.
          </p>
        </div>
      </div>

      <div className="stats-grid report-stats">
        <div className="stat-card">
          <div className="stat-icon green">
            <FileText size={22} />
          </div>
          <div>
            <p>Total Records</p>
            <h2>{filteredPrices.length}</h2>
            <span>Filtered price records</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon blue">
            <IndianRupee size={22} />
          </div>
          <div>
            <p>Average Modal Price</p>
            <h2>{formatMoney(averageModalPrice)}</h2>
            <span>Average of filtered records</span>
          </div>
        </div>
      </div>

      <div className="report-filters">
        <div>
          <label htmlFor="report-crop">Select Crop</label>
          <select
            id="report-crop"
            value={cropFilter}
            onChange={(e) => setCropFilter(e.target.value)}
          >
            <option value="All">All Crops</option>
            {crops.map((crop) => (
              <option key={crop._id} value={crop._id}>
                {crop.cropName}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="report-market">Select Market</label>
          <select
            id="report-market"
            value={marketFilter}
            onChange={(e) => setMarketFilter(e.target.value)}
          >
            <option value="All">All Markets</option>
            {markets.map((market) => (
              <option key={market._id} value={market._id}>
                {market.marketName}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="report-start">Start Date</label>
          <div className="report-date-input">
            <CalendarDays size={17} />
            <input
              id="report-start"
              type="date"
              value={startDate}
              max={endDate || undefined}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label htmlFor="report-end">End Date</label>
          <div className="report-date-input">
            <CalendarDays size={17} />
            <input
              id="report-end"
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="report-actions">
        <button
          className="primary-button"
          onClick={downloadPDF}
          disabled={filteredPrices.length === 0}
        >
          <FileText size={18} />
          Download PDF
          <Download size={16} />
        </button>

        <button
          className="primary-button excel-button"
          onClick={downloadExcel}
          disabled={filteredPrices.length === 0}
        >
          <FileSpreadsheet size={18} />
          Download Excel
          <Download size={16} />
        </button>
      </div>

      <div className="table-heading">
        <h4>Report Preview ({filteredPrices.length} records)</h4>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Crop</th>
              <th>Market</th>
              <th>District</th>
              <th>Date</th>
              <th>Minimum</th>
              <th>Maximum</th>
              <th>Modal</th>
              <th>Unit</th>
            </tr>
          </thead>

          <tbody>
            {filteredPrices.length > 0 ? (
              filteredPrices.map((item) => (
                <tr key={item._id}>
                  <td className="strong-cell">
                    {item.crop?.cropName || "-"}
                  </td>
                  <td>{item.market?.marketName || "-"}</td>
                  <td>{item.market?.district || "-"}</td>
                  <td>{formatDate(item.date)}</td>
                  <td>{formatMoney(item.minPrice)}</td>
                  <td>{formatMoney(item.maxPrice)}</td>
                  <td className="price-cell">
                    {formatMoney(item.modalPrice)}
                  </td>
                  <td>{item.unit || "Quintal"}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className="empty-cell">
                  No records found for the selected filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default Reports;
