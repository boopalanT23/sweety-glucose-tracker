import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip
} from "recharts";

const GlucoseChart = ({ readings }) => {

    const chartData = [...readings]
        .sort((a, b) =>
            new Date(a.reading_date) - new Date(b.reading_date)
        )
        .map((reading) => ({
            date: new Date(reading.reading_date).toLocaleDateString(
                "en-IN",
                { timeZone: "Asia/Kolkata" }
            ),
            timeSlot: reading.time_slot,
            value: reading.glucose_value
        }));

    return (
        <section className="chart-section">

            <h2>Glucose Trend</h2>
            <p>Your blood glucose reading history.</p>

            {chartData.length === 0 ? (
                <p>No readings available for the chart.</p>
            ) : (
                <ResponsiveContainer width="100%" height={320}>
                    <LineChart data={chartData}>

                        <CartesianGrid strokeDasharray="3 3" />

                        <XAxis dataKey="date" />

                        <YAxis
                            domain={["auto", "auto"]}
                            label={{
                                value: "mg/dL",
                                angle: -90,
                                position: "insideLeft"
                            }}
                        />

                        <Tooltip
                            formatter={(value) => [
                                `${value} mg/dL`,
                                "Glucose"
                            ]}
                            labelFormatter={(label) => label}
                        />

                        <Line
                            type="monotone"
                            dataKey="value"
                            stroke="#168b78"
                            strokeWidth={3}
                            dot={{ r: 5 }}
                            activeDot={{ r: 7 }}
                        />

                    </LineChart>
                </ResponsiveContainer>
            )}

        </section>
    );
};

export default GlucoseChart;