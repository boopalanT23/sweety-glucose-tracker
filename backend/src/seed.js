require("dotenv").config();

const pool = require("./config/db");
const bcrypt = require("bcrypt");

const seedDatabase = async () => {
    try {
        console.log("Starting database seeding...");

        // 1. Create a demo user with a hashed password
        const hashedPassword = await bcrypt.hash("Demo@123", 10);

        const userResult = await pool.query(
            `INSERT INTO users (name, email, password)
             VALUES ($1, $2, $3)
             ON CONFLICT (email)
             DO UPDATE SET
                name = EXCLUDED.name,
                password = EXCLUDED.password
             RETURNING id`,
            ["Demo User", "demo@sweety.com", hashedPassword]
        );

        const userId = userResult.rows[0].id;

        console.log("Demo user created successfully.");

        // 2. Insert sample glucose readings
        const readingResult = await pool.query(
            `INSERT INTO readings
                (user_id, reading_date, time_slot, glucose_value)
             VALUES
                ($1, CURRENT_DATE, 'Morning', 110),
                ($1, CURRENT_DATE, 'After breakfast', 135),
                ($1, (CURRENT_DATE - INTERVAL '1 day')::date, 'Morning', 105),
                ($1, (CURRENT_DATE - INTERVAL '2 days')::date, 'After lunch', 125),
                ($1, (DATE_TRUNC('month', CURRENT_DATE) - INTERVAL '1 month' + INTERVAL '5 days')::date, 'Morning', 118),
                ($1, (DATE_TRUNC('month', CURRENT_DATE) - INTERVAL '1 month' + INTERVAL '10 days')::date, 'After lunch', 140)
             ON CONFLICT (user_id, reading_date, time_slot)
             DO NOTHING`,
            [userId]
        );

        console.log("Sample glucose readings inserted successfully.");
        console.log("New readings inserted:", readingResult.rowCount);

        console.log("\nDatabase seeding completed!");
        console.log("\nDemo Login Details:");
        console.log("Email: demo@sweety.com");
        console.log("Password: Demo@123");

    } catch (error) {
        console.error("Database seeding failed:", error.message);

    } finally {
        await pool.end();
    }
};

seedDatabase();