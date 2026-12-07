import { useState } from "react";
import api from "../services/api";

const getToday = () => {
    const today = new Date();
    const localDate = new Date(
        today.getTime() - today.getTimezoneOffset() * 60000
    );

    return localDate.toISOString().slice(0, 10);
};

const AddReadingForm = ({ onReadingAdded }) => {

    const [readingDate, setReadingDate] = useState(getToday());
    const [timeSlot, setTimeSlot] = useState("Morning");
    const [glucoseValue, setGlucoseValue] = useState("");

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        setLoading(true);

        try {
            const response = await api.post("/readings", {
                reading_date: readingDate,
                time_slot: timeSlot,
                glucose_value: Number(glucoseValue)
            });

            setSuccess("Glucose reading added successfully!");

            onReadingAdded(response.data.reading);

            setReadingDate(getToday());
            setTimeSlot("Morning");
            setGlucoseValue("");

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to add glucose reading."
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="add-reading-section">

            <h2>Add Glucose Reading</h2>

            <p>Record your blood glucose level.</p>

            {error && (
                <p className="error-message">{error}</p>
            )}

            {success && (
                <p className="success-message">{success}</p>
            )}

            <form onSubmit={handleSubmit}>

                <div className="form-group">
                    <label>Reading Date</label>

                    <input
                        type="date"
                        value={readingDate}
                        max={getToday()}
                        onChange={(e) => setReadingDate(e.target.value)}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Time Slot</label>

                    <select
                        value={timeSlot}
                        onChange={(e) => setTimeSlot(e.target.value)}
                        required
                    >
                        <option value="Morning">Morning</option>
                        <option value="After breakfast">After breakfast</option>
                        <option value="After lunch">After lunch</option>
                        <option value="After dinner">After dinner</option>
                    </select>
                </div>

                <div className="form-group">
                    <label>Glucose Value (mg/dL)</label>

                    <input
                        type="number"
                        placeholder="Enter glucose value"
                        value={glucoseValue}
                        onChange={(e) => setGlucoseValue(e.target.value)}
                        min="40"
                        max="600"
                        step="1"
                        required
                    />
                </div>

                <button type="submit" disabled={loading}>
                    {loading ? "Saving..." : "Add Reading"}
                </button>

            </form>

        </section>
    );
};

export default AddReadingForm;