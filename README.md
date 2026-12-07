# Sweety – Blood Glucose Tracker

Sweety is a full-stack web application that allows diabetes patients
to record their blood glucose readings and monitor their glucose
levels through daily and monthly reports.

## Technologies Used

### Frontend
- React.js
- Vite
- JavaScript
- Axios
- React Router DOM
- Recharts
- CSS

### Backend
- Node.js
- Express.js
- PostgreSQL
- JSON Web Token (JWT)
- bcrypt

### Testing
- Jest
- Supertest

## Features

### Authentication
- User registration
- User login
- Password hashing using bcrypt
- JWT-based authentication
- Protected API routes

### Glucose Reading Management
- Add glucose readings
- View reading history
- Edit existing readings
- Delete readings
- Maximum four readings per day
- One reading per time slot per day

### Validation
- Glucose values must be whole numbers.
- Accepted glucose range: 40–600 mg/dL.
- Future dates are not allowed.
- Duplicate time slots are not allowed.
- Maximum four readings per day.

### Reports
- Daily report
- Month-to-date report
- Previous-month report
- Highest glucose value
- Lowest glucose value
- Average glucose value
- Total number of readings
- Individual daily reading details
- Selected-date reports

### Additional Features
- Glucose trend chart
- Pagination
- Responsive user interface

## Project Structure

```text
sweety-blood-glucose-tracker/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── app.js
│   │   ├── server.js
│   │   └── seed.js
│   │
│   ├── tests/
│   │   └── reading.test.js
│   │
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   └── styles/
│   │
│   ├── .env.example
│   └── package.json
│
└── README.md

## Database Setup

1. Install PostgreSQL.
2. Open pgAdmin or SQL Shell.
3. Create a database named `sweety_db`:

```sql
CREATE DATABASE sweety_db;

4.Connect to the sweety_db database.
5.Execute the following SQL commands to create the tables.

Users Table

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

Readings Table

CREATE TABLE readings (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    reading_date DATE NOT NULL,
    time_slot VARCHAR(30) NOT NULL,
    glucose_value INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT valid_glucose_value
        CHECK (glucose_value BETWEEN 40 AND 600),

    CONSTRAINT valid_time_slot
        CHECK (
            time_slot IN (
                'Morning',
                'After breakfast',
                'After lunch',
                'After dinner'
            )
        ),

    CONSTRAINT unique_daily_slot
        UNIQUE (user_id, reading_date, time_slot)
); 

## Backend Setup

1. Open a terminal.
2. Navigate to the backend directory:

```bash
cd backend
```

3. Install the required dependencies:

```bash
npm install
```

4. Create a `.env` file inside the backend directory using `.env.example` as a reference.

5. Configure your PostgreSQL credentials and JWT secret in the `.env` file.

6. Start the backend development server:

```bash
npm run dev
```

Backend API URL:

```text
http://localhost:5000
```

## Database Seeding

To create a demo user and insert sample glucose readings, run:

```bash
npm run seed
```

### Demo Login Credentials

| Field | Value |
|---|---|
| Email | demo@sweety.com |
| Password | Demo@123 |

The seed script creates the demo account and inserts sample glucose readings for testing the application.

## Frontend Setup

1. Open a new terminal.
2. Navigate to the frontend directory:

```bash
cd frontend
```

3. Install the required dependencies:

```bash
npm install
```

4. Create a `.env` file inside the frontend directory using `.env.example` as a reference.

Add the following environment variable:

```env
VITE_API_URL=http://localhost:5000/api
```

5. Start the React development server:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

## Running Automated Tests

The backend uses Jest and Supertest for automated API testing.

1. Open a terminal.
2. Navigate to the backend directory:

```bash
cd backend
```

3. Run the automated tests:

```bash
npm test -- --runInBand
```

### Test Coverage

The automated tests cover:

- API availability.
- Authentication protection.
- Required glucose value validation.
- Glucose range validation.
- Future-date validation.
- Duplicate reading prevention.
- Maximum four readings per day.
- Successful glucose reading creation.

PostgreSQL queries are mocked during these tests, so the tests do not modify actual database records.

## Environment Variables

The application requires environment variables for database connectivity, authentication and API communication.

### Backend Environment Variables

Create `backend/.env` using `backend/.env.example` as a reference.

| Variable | Description |
|---|---|
| PORT | Backend server port |
| DB_USER | PostgreSQL username |
| DB_HOST | PostgreSQL host |
| DB_NAME | PostgreSQL database name |
| DB_PASSWORD | PostgreSQL password |
| DB_PORT | PostgreSQL port |
| JWT_SECRET | Secret key used for JWT authentication |

### Frontend Environment Variables

Create `frontend/.env` using `frontend/.env.example` as a reference.

| Variable | Description |
|---|---|
| VITE_API_URL | Backend API base URL |

Never commit actual `.env` files or private credentials to GitHub.

## Notes and Assumptions

- Each user can access only their own glucose readings.
- Each user can record a maximum of four readings per day.
- Each time slot can have only one reading per day.
- The available time slots are Morning, After breakfast, After lunch and After dinner.
- Glucose values must be whole numbers between 40 and 600 mg/dL.
- Future reading dates are not allowed.
- Reports are generated based on the date selected by the user.
- Monthly reports use calendar-month date ranges.
- Dates are handled using Indian Standard Time (IST).
- Passwords are securely hashed using bcrypt.
- JWT authentication protects private API endpoints.
- PostgreSQL queries are mocked during automated backend tests.

## Future Improvements

- Additional automated frontend tests using React Testing Library.
- Docker-based deployment.
- Improved report visualizations.
- Production deployment and monitoring.