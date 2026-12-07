process.env.JWT_SECRET = process.env.JWT_SECRET || "test-secret-key";

// Mock PostgreSQL so these tests don't modify your actual database
jest.mock("../src/config/db", () => ({
    query: jest.fn(),
    end: jest.fn()
}));

const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../src/app");
const pool = require("../src/config/db");

const token = jwt.sign(
    { id: 1, email: "test@example.com" },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
);

describe("Sweety Reading API Tests", () => {

    beforeEach(() => {
        pool.query.mockReset();
    });

    // Test 1: Check server
    test("GET / should return API running message", async () => {
        const response = await request(app).get("/");

        expect(response.statusCode).toBe(200);
        expect(response.text).toBe(
            "Sweety Blood Glucose Tracker API is running!"
        );
    });

    // Test 2: Reject requests without JWT
    test("Should reject requests without authentication", async () => {
        const response = await request(app)
            .get("/api/readings");

        expect(response.statusCode).toBe(401);
        expect(response.body.message).toBe(
            "Access denied. No token provided."
        );
    });

    // Test 3: Reject missing glucose value
    test("Should reject missing glucose value", async () => {
        const response = await request(app)
            .post("/api/readings")
            .set("Authorization", `Bearer ${token}`)
            .send({
                reading_date: "2026-12-07",
                time_slot: "Morning"
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe(
            "Please enter a glucose value."
        );
    });

    // Test 4: Reject invalid glucose value
    test("Should reject glucose values below 40", async () => {
        const response = await request(app)
            .post("/api/readings")
            .set("Authorization", `Bearer ${token}`)
            .send({
                reading_date: "2026-12-07",
                time_slot: "Morning",
                glucose_value: 30
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe(
            "Value must be between 40 and 600 mg/dl."
        );
    });

    // Test 5: Reject future dates
    test("Should reject future reading dates", async () => {
        const response = await request(app)
            .post("/api/readings")
            .set("Authorization", `Bearer ${token}`)
            .send({
                reading_date: "2099-12-31",
                time_slot: "Morning",
                glucose_value: 110
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe(
            "Date cannot be in the future."
        );
    });

    // Test 6: Reject duplicate time slots
    test("Should reject duplicate readings", async () => {
        pool.query.mockResolvedValueOnce({
            rows: [{ id: 5 }]
        });

        const response = await request(app)
            .post("/api/readings")
            .set("Authorization", `Bearer ${token}`)
            .send({
                reading_date: "2026-12-07",
                time_slot: "Morning",
                glucose_value: 110
            });

        expect(response.statusCode).toBe(409);
        expect(response.body.message).toBe(
            "You already have a Morning reading for this date."
        );
    });

    // Test 7: Reject more than four readings per day
    test("Should reject a fifth daily reading", async () => {
        pool.query
            .mockResolvedValueOnce({ rows: [] })
            .mockResolvedValueOnce({ rows: [{ count: 4 }] });

        const response = await request(app)
            .post("/api/readings")
            .set("Authorization", `Bearer ${token}`)
            .send({
                reading_date: "2026-12-07",
                time_slot: "After dinner",
                glucose_value: 120
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe(
            "You can add only 4 readings per day."
        );
    });

    // Test 8: Successfully add a glucose reading
    test("Should successfully add a valid glucose reading", async () => {
        pool.query
            .mockResolvedValueOnce({ rows: [] })
            .mockResolvedValueOnce({ rows: [{ count: 1 }] })
            .mockResolvedValueOnce({
                rows: [{
                    id: 10,
                    user_id: 1,
                    reading_date: "2026-12-07",
                    time_slot: "Morning",
                    glucose_value: 110
                }]
            });

        const response = await request(app)
            .post("/api/readings")
            .set("Authorization", `Bearer ${token}`)
            .send({
                reading_date: "2026-12-07",
                time_slot: "Morning",
                glucose_value: 110
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.message).toBe(
            "Glucose reading added successfully"
        );
        expect(response.body.reading.glucose_value).toBe(110);
    });

});