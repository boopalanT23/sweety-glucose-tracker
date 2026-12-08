import { useEffect, useRef, useState } from "react";
import api from "../services/api";

const getIndiaDate = (date) => {
    return new Date(date).toLocaleDateString("en-CA", {
        timeZone: "Asia/Kolkata"
    });
};

const getToday = () => {
    const today = new Date();

    return new Date(
        today.getTime() - today.getTimezoneOffset() * 60000
    ).toISOString().slice(0, 10);
};

const EditReadingForm = ({ reading, onCancel, onUpdated }) => {

    const formRef = useRef(null);

    useEffect(() => {
        formRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    }, []);

    const [readingDate, setReadingDate] = useState(
        getIndiaDate(reading.reading_date)
    );

    const [timeSlot, setTimeSlot] = useState(reading.time_slot);

    const [glucoseValue, setGlucoseValue] = useState(
        String(reading.glucose_value)
    );

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            await api.put(`/readings/${reading.id}`, {
                reading_date: readingDate,
                time_slot: timeSlot,
                glucose_value: Number(glucoseValue)
            });

            await onUpdated();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update glucose reading."
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <div ref={formRef} className="edit-reading-form">

            <h3>Edit Glucose Reading</h3>

            {error && (
                <p className="error-message">{error}</p>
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
                        <option value="After breakfast">
                            After breakfast
                        </option>
                        <option value="After lunch">
                            After lunch
                        </option>
                        <option value="After dinner">
                            After dinner
                        </option>
                    </select>
                </div>

                <div className="form-group">
                    <label>Glucose Value (mg/dL)</label>

                    <input
                        type="number"
                        min="40"
                        max="600"
                        step="1"
                        value={glucoseValue}
                        onChange={(e) => setGlucoseValue(e.target.value)}
                        required
                    />
                </div>

                <div className="edit-actions">

                    <button type="submit" disabled={loading}>
                        {loading ? "Updating..." : "Save Changes"}
                    </button>

                    <button
                        type="button"
                        className="cancel-button"
                        onClick={onCancel}
                    >
                        Cancel
                    </button>

                </div>

            </form>

        </div>
    );
};

export default EditReadingForm;
