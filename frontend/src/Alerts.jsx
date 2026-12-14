
import { useEffect, useState } from "react";
import {
    Bell,
    BellRing,
    Plus,
    Trash2,
    Power,
    RefreshCw
} from "lucide-react";

import API from "./services/api";

function Alerts({ crops = [] }) {
    const [alerts, setAlerts] = useState([]);
    const [crop, setCrop] = useState("");
    const [targetPrice, setTargetPrice] = useState("");
    const [condition, setCondition] = useState("above");
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("success");

    // DISPLAY MESSAGE
    const showMessage = (text, type = "success") => {
        setMessage(text);
        setMessageType(type);
    };

    // LOAD SAVED ALERTS
    const fetchAlerts = async () => {
        try {
            setLoading(true);

            const response = await API.get("/alerts");

            setAlerts(response.data.data || []);

        } catch (error) {
            console.error("LOAD ALERTS ERROR:", error);
            console.error("SERVER RESPONSE:", error.response?.data);

            showMessage(
                error.response?.data?.message ||
                error.message ||
                "Unable to load price alerts.",
                "error"
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAlerts();
    }, []);

    // ADD NEW PRICE ALERT
    const handleAddAlert = async (e) => {
        e.preventDefault();

        showMessage("");

        if (!crop) {
            showMessage("Please select a crop.", "error");
            return;
        }

        if (!targetPrice || !Number.isFinite(Number(targetPrice)) || Number(targetPrice) <= 0) {
            showMessage("Please enter a valid target price.", "error");
            return;
        }

        try {
            setSaving(true);

            const response = await API.post("/alerts", {
                crop: crop,
                targetPrice: Number(targetPrice),
                condition: condition
            });

            showMessage(
                response.data.message ||
                "Price alert created successfully!"
            );

            setCrop("");
            setTargetPrice("");
            setCondition("above");

            await fetchAlerts();

        } catch (error) {
            console.error("CREATE ALERT ERROR:", error);
            console.error("SERVER RESPONSE:", error.response?.data);

            showMessage(
                error.response?.data?.message ||
                error.message ||
                "Unable to create price alert.",
                "error"
            );

        } finally {
            setSaving(false);
        }
    };

    // DELETE PRICE ALERT
    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this price alert?"
        );

        if (!confirmed) return;

        try {
            const response = await API.delete(`/alerts/${id}`);

            showMessage(
                response.data.message || "Alert deleted successfully!"
            );

            await fetchAlerts();

        } catch (error) {
            console.error("DELETE ALERT ERROR:", error);

            showMessage(
                error.response?.data?.message ||
                error.message ||
                "Unable to delete alert.",
                "error"
            );
        }
    };

    // ACTIVATE OR DEACTIVATE ALERT
    const handleToggle = async (id) => {
        try {
            const response = await API.patch(`/alerts/${id}/toggle`);

            showMessage(
                response.data.message || "Alert status updated!"
            );

            await fetchAlerts();

        } catch (error) {
            console.error("UPDATE ALERT ERROR:", error);

            showMessage(
                error.response?.data?.message ||
                error.message ||
                "Unable to update alert.",
                "error"
            );
        }
    };

    // FORMAT PRICE
    const formatPrice = (price) => {
        if (price === null || price === undefined) return "-";

        return "₹" + Number(price).toLocaleString("en-IN");
    };

    return (
        <section className="panel">

            {/* HEADER */}
            <div className="panel-heading">
                <div>
                    <span className="section-kicker">
                        PRICE MONITORING
                    </span>

                    <h3>
                        <Bell size={22} /> Price Alerts
                    </h3>

                    <p>
                        Set target prices and monitor crop market prices.
                    </p>
                </div>

                <button
                    className="secondary-button"
                    onClick={fetchAlerts}
                    type="button"
                    disabled={loading}
                >
                    <RefreshCw size={16} />
                    {loading ? "Loading..." : "Refresh"}
                </button>
            </div>

            {/* SUCCESS OR ERROR MESSAGE */}
            {message && (
                <div
                    className={`alert-message ${messageType === "error" ? "error-message" : ""}`}
                >
                    {message}
                </div>
            )}

            {/* CREATE NEW ALERT */}
            <form
                className="price-alert-form"
                onSubmit={handleAddAlert}
            >
                <h4>
                    <Plus size={18} />
                    Create New Price Alert
                </h4>

                <div className="alert-form-grid">

                    {/* CROP */}
                    <div>
                        <label htmlFor="alert-crop">
                            Select Crop
                        </label>

                        <select
                            id="alert-crop"
                            value={crop}
                            onChange={(e) => setCrop(e.target.value)}
                            required
                        >
                            <option value="">
                                Choose Crop
                            </option>

                            {crops.map((item) => (
                                <option
                                    key={item._id}
                                    value={item._id}
                                >
                                    {item.cropName}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* TARGET PRICE */}
                    <div>
                        <label htmlFor="target-price">
                            Target Price (₹)
                        </label>

                        <input
                            id="target-price"
                            type="number"
                            min="0.01"
                            step="0.01"
                            placeholder="Enter target price"
                            value={targetPrice}
                            onChange={(e) => setTargetPrice(e.target.value)}
                            required
                        />
                    </div>

                    {/* CONDITION */}
                    <div>
                        <label htmlFor="alert-condition">
                            Alert Condition
                        </label>

                        <select
                            id="alert-condition"
                            value={condition}
                            onChange={(e) => setCondition(e.target.value)}
                        >
                            <option value="above">
                                Price goes above
                            </option>

                            <option value="below">
                                Price goes below
                            </option>
                        </select>
                    </div>

                </div>

                <button
                    className="primary-button"
                    type="submit"
                    disabled={saving}
                >
                    <BellRing size={17} />

                    {saving ? "Saving Alert..." : "Set Price Alert"}
                </button>
            </form>

            {/* SAVED ALERTS */}
            <div className="table-heading">
                <h4>
                    Saved Price Alerts ({alerts.length})
                </h4>
            </div>

            {loading && alerts.length === 0 ? (

                <p>Loading alerts...</p>

            ) : alerts.length === 0 ? (

                <div className="empty-cell">
                    No price alerts created yet.
                </div>

            ) : (

                <div className="table-wrapper">
                    <table>

                        <thead>
                            <tr>
                                <th>Crop</th>
                                <th>Target Price</th>
                                <th>Condition</th>
                                <th>Status</th>
                                <th>Triggered Price</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {alerts.map((item) => (

                                <tr key={item._id}>

                                    <td className="strong-cell">
                                        {item.crop?.cropName || "Unknown"}
                                    </td>

                                    <td>
                                        {formatPrice(item.targetPrice)}
                                    </td>

                                    <td>
                                        {item.condition === "above"
                                            ? "Above"
                                            : "Below"}
                                    </td>

                                    <td>
                                        {item.isTriggered ? (

                                            <span className="alert-status triggered">
                                                Triggered
                                            </span>

                                        ) : item.isActive ? (

                                            <span className="alert-status active">
                                                Active
                                            </span>

                                        ) : (

                                            <span className="alert-status inactive">
                                                Inactive
                                            </span>

                                        )}
                                    </td>

                                    <td>
                                        {formatPrice(item.triggeredPrice)}
                                    </td>

                                    <td>
                                        <div className="alert-row-actions">

                                            {!item.isTriggered && (
                                                <button
                                                    type="button"
                                                    className="icon-action"
                                                    title="Activate or deactivate"
                                                    onClick={() => handleToggle(item._id)}
                                                >
                                                    <Power size={17} />
                                                </button>
                                            )}

                                            <button
                                                type="button"
                                                className="icon-action delete-action"
                                                title="Delete alert"
                                                onClick={() => handleDelete(item._id)}
                                            >
                                                <Trash2 size={17} />
                                            </button>

                                        </div>
                                    </td>

                                </tr>

                            ))}
                        </tbody>

                    </table>
                </div>

            )}

        </section>
    );
}

export default Alerts;
