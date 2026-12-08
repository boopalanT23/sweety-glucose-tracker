import { useEffect, useState, useCallback } from "react";
import { useAuth } from "../context/useAuth";
import api from "../services/api";
import AddReadingForm from "../components/AddReadingForm";
import EditReadingForm from "../components/EditReadingForm";
import GlucoseChart from "../components/GlucoseChart";


const Dashboard = () => {


    // Authentication
    const { user, logout } = useAuth();

    // State management
    const [readings, setReadings] = useState([]);
    const [reports, setReports] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deletingId, setDeletingId] = useState(null);
    const [editingReading, setEditingReading] = useState(null);
    const [selectedDate, setSelectedDate] = useState(() =>
        new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata"
        }).format(new Date())
    );
    // Pagination states
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState(null);

    // Fetch dashboard data
    const fetchDashboardData = useCallback(async () => {
        try {
            const [readingsResponse, reportsResponse] =
                await Promise.all([
                    api.get(`/readings?page=${page}&limit=10`),
                    api.get(`/readings/reports?date=${selectedDate}`)
                ]);

            setReadings(readingsResponse.data.readings);
            setPagination(readingsResponse.data.pagination);
            setReports(reportsResponse.data);
            setError("");

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load dashboard data."
            );

        } finally {
            setLoading(false);
        }
    }

        , [page, selectedDate]);

    const handleDeleteReading = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this glucose reading?"
        );

        if (!confirmed) return;

        try {
            setDeletingId(id);

            await api.delete(`/readings/${id}`);

            await fetchDashboardData();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete reading."
            );

        } finally {
            setDeletingId(null);
        }
    };

    // Load data when dashboard opens 
    // Load dashboard data
    useEffect(() => {
        let ignore = false;

        const loadDashboardData = async () => {
            try {
                const [readingsResponse, reportsResponse] =
                    await Promise.all([
                        api.get(`/readings?page=${page}&limit=10`),
                        api.get(`/readings/reports?date=${selectedDate}`)
                    ]);

                if (!ignore) {
                    setReadings(readingsResponse.data.readings);
                    setPagination(readingsResponse.data.pagination);
                    setReports(reportsResponse.data);
                    setError("");
                }

            } catch (err) {
                if (!ignore) {
                    setError(
                        err.response?.data?.message ||
                        "Unable to load dashboard data."
                    );
                }

            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        };

        loadDashboardData();

        return () => {
            ignore = true;
        };

    }, [page, selectedDate]);

    // Format date
    const formatDate = (date) => {
        return new Date(date).toLocaleDateString("en-IN", {
            timeZone: "Asia/Kolkata"
        });
    };

    if (loading) {
        return <h2>Loading dashboard...</h2>;
    }

    return (
        <div className="dashboard-container">

            <header className="dashboard-header">
                <div>
                    <h1>Sweety</h1>
                    <p>Blood Glucose Tracker</p>
                </div>

                <button onClick={logout}>
                    Logout
                </button>
            </header>

            <main className="dashboard-content">

                <h2>Welcome, {user?.name}!</h2>

                <p>Here's your blood glucose overview.</p>

                {error && (
                    <p className="error-message">{error}</p>
                )}

                {/* Add Reading Form */}
                <AddReadingForm
                    onReadingAdded={fetchDashboardData}
                />

                {/* Report Date Selector */}
                <section className="report-filter">

                    <label htmlFor="reportDate">
                        Select Report Date
                    </label>

                    <input
                        type="date"
                        id="reportDate"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                    />

                </section>

                {/* Glucose Reports */}
                {reports && (
                    <section className="report-section">

                        <h2>Glucose Reports</h2>

                        {/* Daily Report */}
                        <div className="report-card">
                            <h3>Daily Report</h3>

                            {reports.daily.count === 0 ? (
                                <p>No readings recorded for this date.</p>
                            ) : (
                                <>
                                    <h2>
                                        Average: {Number(reports.daily.average).toFixed(1)}
                                    </h2>

                                    <p>Highest: {reports.daily.maximum} mg/dL</p>
                                    <p>Lowest: {reports.daily.minimum} mg/dL</p>
                                    <p>Readings: {reports.daily.count}</p>
                                </>
                            )}
                        </div>

                        {/* Daily Reading Details */}
                        <div className="readings-section">

                            <h3>Daily Reading Details</h3>

                            {reports.daily.readings.length === 0 ? (
                                <p>No daily readings available.</p>
                            ) : (
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Time Slot</th>
                                            <th>Glucose Value</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {reports.daily.readings.map((reading) => (
                                            <tr key={reading.id}>
                                                <td>{reading.time_slot}</td>
                                                <td>{reading.glucose_value} mg/dL</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}

                        </div>

                        {/* Month-to-Date Report */}
                        <div className="report-card">
                            <h3>Month-to-Date Report</h3>

                            {reports.monthToDate.count === 0 ? (
                                <p>No readings recorded this month up to the selected date.</p>
                            ) : (
                                <>
                                    <p>
                                        Period: {reports.monthToDate.startDate} to{" "}
                                        {reports.monthToDate.endDate}
                                    </p>

                                    <h2>
                                        Average: {Number(reports.monthToDate.average).toFixed(1)}
                                    </h2>

                                    <p>Highest: {reports.monthToDate.maximum} mg/dL</p>
                                    <p>Lowest: {reports.monthToDate.minimum} mg/dL</p>
                                    <p>Readings: {reports.monthToDate.count}</p>
                                </>
                            )}
                        </div>

                        {/* Previous Month Report */}
                        <div className="report-card">
                            <h3>Previous Month Report</h3>

                            {reports.previousMonth.count === 0 ? (
                                <p>No readings recorded in the previous month.</p>
                            ) : (
                                <>
                                    <p>
                                        Period: {reports.previousMonth.startDate} to{" "}
                                        {reports.previousMonth.endDate}
                                    </p>

                                    <h2>
                                        Average: {Number(reports.previousMonth.average).toFixed(1)}
                                    </h2>

                                    <p>Highest: {reports.previousMonth.maximum} mg/dL</p>
                                    <p>Lowest: {reports.previousMonth.minimum} mg/dL</p>
                                    <p>Readings: {reports.previousMonth.count}</p>
                                </>
                            )}
                        </div>

                    </section>
                )}

                <GlucoseChart readings={readings} />

                {/* Reading History */}
                <section className="readings-section">

                    <h2>Recent Glucose Readings</h2>

                    {readings.length === 0 ? (
                        <p>No glucose readings available.</p>
                    ) : (
                        <table>
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Time Slot</th>
                                    <th>Glucose Value</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {readings.map((reading) => (
                                    <tr key={reading.id}>
                                        <td>
                                            {formatDate(reading.reading_date)}
                                        </td>
                                        <td>{reading.time_slot}</td>
                                        <td>
                                            {reading.glucose_value} mg/dL
                                        </td>
                                        <td>
                                            <button
                                                type="button"
                                                className="edit-button"
                                                onClick={() => setEditingReading(reading)}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDeleteReading(reading.id)}
                                                disabled={deletingId === reading.id}
                                                className="delete-button"
                                            >
                                                {deletingId === reading.id ? "Deleting..." : "Delete"}

                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                    {pagination && (
                        <div className="pagination-controls">

                            <button
                                onClick={() => setPage(page - 1)}
                                disabled={page <= 1}
                            >
                                Previous
                            </button>

                            <span>
                                Page {pagination.currentPage} of{" "}
                                {Math.max(pagination.totalPages, 1)}
                            </span>

                            <button
                                onClick={() => setPage(page + 1)}
                                disabled={page >= pagination.totalPages}
                            >
                                Next
                            </button>

                        </div>
                    )}

                </section>
                {/* Edit Reading Form */}
                {editingReading && (
                    <EditReadingForm
                        reading={editingReading}
                        onCancel={() => setEditingReading(null)}
                        onUpdated={async () => {
                            setEditingReading(null);
                            await fetchDashboardData();
                        }}
                    />
                )}

            </main>
        </div>
    );


};

export default Dashboard;