const pool = require("../config/db");

// Add a new glucose reading
const addReading = async (req, res) => {
    try {
        // 1. Get reading details
        const { reading_date, time_slot, glucose_value } = req.body || {};

        // 2. Validate required fields
        if (!reading_date || !time_slot) {
            return res.status(400).json({
                message: "Please provide reading date and time slot."
            });
        }

        if (
            glucose_value === undefined ||
            glucose_value === null ||
            glucose_value === ""
        ) {
            return res.status(400).json({
                message: "Please enter a glucose value."
            });
        }

        // 3. Validate date format
        if (!/^\d{4}-\d{2}-\d{2}$/.test(reading_date)) {
            return res.status(400).json({
                message: "Date must be in YYYY-MM-DD format"
            });
        }

        const parsedDate = new Date(`${reading_date}T00:00:00Z`);

        if (
            Number.isNaN(parsedDate.getTime()) ||
            parsedDate.toISOString().slice(0, 10) !== reading_date
        ) {
            return res.status(400).json({
                message: "Please provide a valid date"
            });
        }

        // 4. Prevent future dates
        const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata"
}).format(new Date());

        if (reading_date > today) {
            return res.status(400).json({
                message: "Date cannot be in the future."
            });
        }

        // 5. Validate time slot
        const validSlots = [
            "Morning",
            "After breakfast",
            "After lunch",
            "After dinner"
        ];

        if (!validSlots.includes(time_slot)) {
            return res.status(400).json({
                message: "Invalid time slot"
            });
        }

        // 6. Validate glucose value
        if (
            !Number.isInteger(glucose_value) ||
            glucose_value < 40 ||
            glucose_value > 600
        ) {
            return res.status(400).json({
                message: "Value must be between 40 and 600 mg/dl."
            });
        }

        // 7. Check for duplicate time slot
const existingReading = await pool.query(
    `SELECT id FROM readings
     WHERE user_id = $1
     AND reading_date = $2
     AND time_slot = $3`,
    [req.user.id, reading_date, time_slot]
);

if (existingReading.rows.length > 0) {
    const article = time_slot === "Morning" ? "a" : "an";

    return res.status(409).json({
        message: `You already have ${article} ${time_slot} reading for this date.`
    });
}

// 9. Insert reading into database
const dailyCount = await pool.query(
    `SELECT COUNT(*)::int AS count
     FROM readings
     WHERE user_id = $1
     AND reading_date = $2`,
    [req.user.id, reading_date]
);

if (dailyCount.rows[0].count >= 4) {
    return res.status(400).json({
        message: "You can add only 4 readings per day."
    });
}

        // 7. Insert reading into database
        const result = await pool.query(
            `INSERT INTO readings
            (user_id, reading_date, time_slot, glucose_value)
            VALUES ($1, $2, $3, $4)
            RETURNING *`,
            [
                req.user.id,
                reading_date,
                time_slot,
                glucose_value
            ]
        );

        // 8. Send success response
        return res.status(201).json({
            message: "Glucose reading added successfully",
            reading: result.rows[0]
        });

    } catch (error) {

        // Handle duplicate reading
        if (error.code === "23505") {
            return res.status(409).json({
                message: "A reading already exists for this time slot and date"
            });
        }

        console.error("Add reading error:", error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

// Get glucose readings with pagination
const getReadings = async (req, res) => {
    try {
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;

        if (
            !Number.isInteger(page) ||
            !Number.isInteger(limit) ||
            page < 1 ||
            limit < 1 ||
            limit > 50
        ) {
            return res.status(400).json({
                message: "Invalid pagination parameters"
            });
        }

        const offset = (page - 1) * limit;

        // Fetch readings
        const readingsResult = await pool.query(
            `SELECT *
             FROM readings
             WHERE user_id = $1
             ORDER BY reading_date DESC, created_at DESC
             LIMIT $2 OFFSET $3`,
            [req.user.id, limit, offset]
        );

        // Count total readings
        const countResult = await pool.query(
            `SELECT COUNT(*)::int AS total
             FROM readings
             WHERE user_id = $1`,
            [req.user.id]
        );

        const totalRecords = countResult.rows[0].total;

        return res.status(200).json({
            message: "Glucose readings fetched successfully",
            readings: readingsResult.rows,
            pagination: {
                currentPage: page,
                pageSize: limit,
                totalRecords,
                totalPages: Math.ceil(totalRecords / limit)
            }
        });

    } catch (error) {
        console.error("Get readings error:", error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

// Update an existing glucose reading
const updateReading = async (req, res) => {
    try {
        const { id } = req.params;
        const { reading_date, time_slot, glucose_value } = req.body || {};

        
        // Validate required fields
if (!reading_date || !time_slot) {
    return res.status(400).json({
        message: "Please provide reading date and time slot."
    });
}

if (
    glucose_value === undefined ||
    glucose_value === null ||
    glucose_value === ""
) {
    return res.status(400).json({
        message: "Please enter a glucose value."
    });
}

        // Validate reading ID
        if (!/^[1-9]\d*$/.test(id)) {
            return res.status(400).json({
                message: "Invalid reading ID"
            });
        }

        // Validate date format
        if (!/^\d{4}-\d{2}-\d{2}$/.test(reading_date)) {
            return res.status(400).json({
                message: "Date must be in YYYY-MM-DD format"
            });
        }

        const parsedDate = new Date(`${reading_date}T00:00:00Z`);

        if (
            Number.isNaN(parsedDate.getTime()) ||
            parsedDate.toISOString().slice(0, 10) !== reading_date
        ) {
            return res.status(400).json({
                message: "Please provide a valid date"
            });
        }

        // Prevent future dates
        const today = new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata"
        }).format(new Date());

        if (reading_date > today) {
            return res.status(400).json({
                message: "Future dates are not allowed"
            });
        }

        // Validate time slot
        const validSlots = [
            "Morning",
            "After breakfast",
            "After lunch",
            "After dinner"
        ];

        if (!validSlots.includes(time_slot)) {
            return res.status(400).json({
                message: "Invalid time slot"
            });
        }

        // Validate glucose value
        if (
            !Number.isInteger(glucose_value) ||
            glucose_value < 40 ||
            glucose_value > 600
        ) {
            return res.status(400).json({
                message: "Value must be a whole number between 40 and 600 mg/dl."
            });
        }

        // Check for duplicate time slot, excluding the current reading
const existingReading = await pool.query(
    `SELECT id FROM readings
     WHERE user_id = $1
     AND reading_date = $2
     AND time_slot = $3
     AND id != $4`,
    [req.user.id, reading_date, time_slot, id]
);

if (existingReading.rows.length > 0) {
    const article = time_slot === "Morning" ? "a" : "an";

    return res.status(409).json({
        message: `You already have ${article} ${time_slot} reading for this date.`
    });
}

// Check maximum four readings per day
const dailyCount = await pool.query(
    `SELECT COUNT(*)::int AS count
     FROM readings
     WHERE user_id = $1
     AND reading_date = $2
     AND id != $3`,
    [req.user.id, reading_date, id]
);

if (dailyCount.rows[0].count >= 4) {
    return res.status(400).json({
        message: "You can add only 4 readings per day."
    });
}

        // Update reading in PostgreSQL
        const result = await pool.query(
            `UPDATE readings
             SET reading_date = $1,
                 time_slot = $2,
                 glucose_value = $3
             WHERE id = $4 AND user_id = $5
             RETURNING *`,
            [
                reading_date,
                time_slot,
                glucose_value,
                id,
                req.user.id
            ]
        );

        // Check whether reading exists
        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found"
            });
        }

        return res.status(200).json({
            message: "Glucose reading updated successfully",
            reading: result.rows[0]
        });

    } catch (error) {

        if (error.code === "23505") {
            return res.status(409).json({
                message: "A reading already exists for this time slot and date"
            });
        }

        console.error("Update reading error:", error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

// Delete an existing glucose reading
const deleteReading = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate reading ID
        if (!/^[1-9]\d*$/.test(id)) {
            return res.status(400).json({
                message: "Invalid reading ID"
            });
        }

        // Delete only the logged-in user's reading
        const result = await pool.query(
            `DELETE FROM readings
             WHERE id = $1 AND user_id = $2
             RETURNING *`,
            [id, req.user.id]
        );

        // Check whether reading exists
        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found"
            });
        }

        return res.status(200).json({
            message: "Glucose reading deleted successfully",
            reading: result.rows[0]
        });

    } catch (error) {
        console.error("Delete reading error:", error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

// Get glucose reports for a selected date
const getGlucoseReports = async (req, res) => {
    try {
        const selectedDate = req.query.date ||
            new Date().toLocaleDateString("en-CA", {
                timeZone: "Asia/Kolkata"
            });

        // Validate date format
        if (!/^\d{4}-\d{2}-\d{2}$/.test(selectedDate)) {
            return res.status(400).json({
                message: "Date must be in YYYY-MM-DD format"
            });
        }

        const parsedDate = new Date(`${selectedDate}T00:00:00Z`);

        if (
            Number.isNaN(parsedDate.getTime()) ||
            parsedDate.toISOString().slice(0, 10) !== selectedDate
        ) {
            return res.status(400).json({
                message: "Please provide a valid date"
            });
        }

        // 1. Calculate report statistics
        const result = await pool.query(
            `SELECT
                COUNT(*) FILTER (
                    WHERE reading_date = $2::date
                )::int AS daily_count,

                COALESCE(
                    ROUND(
                        (AVG(glucose_value) FILTER (
                            WHERE reading_date = $2::date
                        ))::numeric, 1
                    ), 0
                ) AS daily_average,

                MIN(glucose_value) FILTER (
                    WHERE reading_date = $2::date
                ) AS daily_minimum,

                MAX(glucose_value) FILTER (
                    WHERE reading_date = $2::date
                ) AS daily_maximum,

                COUNT(*) FILTER (
                    WHERE reading_date >=
                        DATE_TRUNC('month', $2::date)::date
                    AND reading_date <= $2::date
                )::int AS month_count,

                COALESCE(
                    ROUND(
                        (AVG(glucose_value) FILTER (
                            WHERE reading_date >=
                                DATE_TRUNC('month', $2::date)::date
                            AND reading_date <= $2::date
                        ))::numeric, 1
                    ), 0
                ) AS month_average,

                MIN(glucose_value) FILTER (
                    WHERE reading_date >=
                        DATE_TRUNC('month', $2::date)::date
                    AND reading_date <= $2::date
                ) AS month_minimum,

                MAX(glucose_value) FILTER (
                    WHERE reading_date >=
                        DATE_TRUNC('month', $2::date)::date
                    AND reading_date <= $2::date
                ) AS month_maximum,

                COUNT(*) FILTER (
                    WHERE reading_date >=
                        (DATE_TRUNC('month', $2::date)
                        - INTERVAL '1 month')::date
                    AND reading_date <
                        DATE_TRUNC('month', $2::date)::date
                )::int AS previous_month_count,

                COALESCE(
                    ROUND(
                        (AVG(glucose_value) FILTER (
                            WHERE reading_date >=
                                (DATE_TRUNC('month', $2::date)
                                - INTERVAL '1 month')::date
                            AND reading_date <
                                DATE_TRUNC('month', $2::date)::date
                        ))::numeric, 1
                    ), 0
                ) AS previous_month_average,

                MIN(glucose_value) FILTER (
                    WHERE reading_date >=
                        (DATE_TRUNC('month', $2::date)
                        - INTERVAL '1 month')::date
                    AND reading_date <
                        DATE_TRUNC('month', $2::date)::date
                ) AS previous_month_minimum,

                MAX(glucose_value) FILTER (
                    WHERE reading_date >=
                        (DATE_TRUNC('month', $2::date)
                        - INTERVAL '1 month')::date
                    AND reading_date <
                        DATE_TRUNC('month', $2::date)::date
                ) AS previous_month_maximum,

                TO_CHAR(
                    DATE_TRUNC('month', $2::date),
                    'YYYY-MM-DD'
                ) AS month_start,

                TO_CHAR(
                    (DATE_TRUNC('month', $2::date)
                    - INTERVAL '1 month')::date,
                    'YYYY-MM-DD'
                ) AS previous_month_start,

                TO_CHAR(
                    (DATE_TRUNC('month', $2::date)
                    - INTERVAL '1 day')::date,
                    'YYYY-MM-DD'
                ) AS previous_month_end

             FROM readings
             WHERE user_id = $1`,
            [req.user.id, selectedDate]
        );

        // 2. Get individual daily readings
        const dailyReadings = await pool.query(
            `SELECT id, reading_date, time_slot, glucose_value
             FROM readings
             WHERE user_id = $1
             AND reading_date = $2::date
             ORDER BY
                CASE time_slot
                    WHEN 'Morning' THEN 1
                    WHEN 'After breakfast' THEN 2
                    WHEN 'After lunch' THEN 3
                    WHEN 'After dinner' THEN 4
                END`,
            [req.user.id, selectedDate]
        );

        const report = result.rows[0];

        // 3. Return all three reports
        return res.status(200).json({

            message: "Glucose reports fetched successfully",

            selectedDate,

            daily: {
                count: report.daily_count,
                average: Number(report.daily_average),
                minimum: report.daily_minimum,
                maximum: report.daily_maximum,
                readings: dailyReadings.rows
            },

            monthToDate: {
                startDate: report.month_start,
                endDate: selectedDate,
                count: report.month_count,
                average: Number(report.month_average),
                minimum: report.month_minimum,
                maximum: report.month_maximum
            },

            previousMonth: {
                startDate: report.previous_month_start,
                endDate: report.previous_month_end,
                count: report.previous_month_count,
                average: Number(report.previous_month_average),
                minimum: report.previous_month_minimum,
                maximum: report.previous_month_maximum
            }

        });

    } catch (error) {
        console.error("Get reports error:", error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

module.exports = {
    addReading,
    getReadings,
    updateReading,
    deleteReading,
    getGlucoseReports
};
