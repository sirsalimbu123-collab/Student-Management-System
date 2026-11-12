
import { db } from "../db.js";

// Create all database tables
db.exec(`

    -- Programme Management (Soniya)
    CREATE TABLE IF NOT EXISTS programmes (
        programID INTEGER PRIMARY KEY AUTOINCREMENT,
        programName TEXT NOT NULL UNIQUE,
        description TEXT
    );

    -- Student Management (Sirsa)
    CREATE TABLE IF NOT EXISTS students (
        studentID INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        phone TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        programID INTEGER,
        country TEXT NOT NULL,

        FOREIGN KEY (programID)
        REFERENCES programmes(programID)
        ON DELETE SET NULL
    );

    -- Fee Management (Sabina)
    CREATE TABLE IF NOT EXISTS fees (
        feeID INTEGER PRIMARY KEY AUTOINCREMENT,
        studentID INTEGER NOT NULL,
        programID INTEGER,
        courseFee REAL NOT NULL DEFAULT 0,
        amountPaid REAL NOT NULL DEFAULT 0,
        balance REAL NOT NULL DEFAULT 0,
        paymentStatus TEXT NOT NULL DEFAULT 'Unpaid',

        FOREIGN KEY (studentID)
        REFERENCES students(studentID)
        ON DELETE CASCADE,

        FOREIGN KEY (programID)
        REFERENCES programmes(programID)
        ON DELETE SET NULL,

        CHECK (courseFee >= 0),
        CHECK (amountPaid >= 0),
        CHECK (balance >= 0),
        CHECK (amountPaid <= courseFee),
        CHECK (paymentStatus IN ('Unpaid', 'Partially Paid', 'Paid'))
    );

    -- User Accounts (Login and Registration)
    CREATE TABLE IF NOT EXISTS users (
        userID INTEGER PRIMARY KEY AUTOINCREMENT,
        fullName TEXT NOT NULL,
        username TEXT NOT NULL UNIQUE,
        email TEXT NOT NULL UNIQUE,
        passwordHash TEXT NOT NULL,
        role TEXT NOT NULL CHECK (
            role IN (
                'student_manager',
                'fee_manager',
                'programme_manager'
            )
        ),
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP
    );

    -- Login Sessions
    CREATE TABLE IF NOT EXISTS sessions (
        sessionID TEXT PRIMARY KEY,
        userID INTEGER NOT NULL,
        expiresAt INTEGER NOT NULL,

        FOREIGN KEY (userID)
        REFERENCES users(userID)
        ON DELETE CASCADE
    );

`);

console.log("Edu Tech Solutions database tables created successfully!");
console.log("Tables: programmes, students, fees, users and sessions.");
