
import { db } from "../db.js";

db.exec(`

    -- Programme Management
    CREATE TABLE IF NOT EXISTS programmes (
        programID INTEGER PRIMARY KEY AUTOINCREMENT,
        programName TEXT NOT NULL UNIQUE,
        description TEXT,
        duration TEXT NOT NULL,
        startDate TEXT,
        isActive INTEGER NOT NULL DEFAULT 1,
        programLevel TEXT NOT NULL,
        CHECK (isActive IN (0, 1))
    );

    -- Student Management
    CREATE TABLE IF NOT EXISTS students (
        studentID INTEGER PRIMARY KEY AUTOINCREMENT,
        fullName TEXT NOT NULL,
        dateOfBirth TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        phoneNumber TEXT NOT NULL,
        programID INTEGER NOT NULL,
        isActive INTEGER NOT NULL DEFAULT 1,

        FOREIGN KEY (programID)
            REFERENCES programmes(programID)
            ON DELETE RESTRICT,

        CHECK (isActive IN (0, 1))
    );

    -- Fee Management
    CREATE TABLE IF NOT EXISTS fees (
        feeID INTEGER PRIMARY KEY AUTOINCREMENT,
        studentID INTEGER NOT NULL,
        programID INTEGER,
        courseFee REAL NOT NULL DEFAULT 0,
        paymentStatus TEXT NOT NULL DEFAULT 'Unpaid',
        paymentDate TEXT,
        isActive INTEGER NOT NULL DEFAULT 1,

        FOREIGN KEY (studentID)
            REFERENCES students(studentID)
            ON DELETE CASCADE,

        FOREIGN KEY (programID)
            REFERENCES programmes(programID)
            ON DELETE SET NULL,

        CHECK (courseFee >= 0),
        CHECK (paymentStatus IN (
            'Unpaid', 'Partially Paid', 'Paid'
        )),
        CHECK (isActive IN (0, 1))
    );

    -- Administrator Account
    CREATE TABLE IF NOT EXISTS administrators (
        adminID INTEGER PRIMARY KEY CHECK (adminID = 1),
        username TEXT NOT NULL UNIQUE,
        passwordHash TEXT NOT NULL,
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP
    );

    -- Administrator Login Sessions
    CREATE TABLE IF NOT EXISTS sessions (
        sessionID TEXT PRIMARY KEY,
        adminID INTEGER NOT NULL,
        expiresAt INTEGER NOT NULL,

        FOREIGN KEY (adminID)
            REFERENCES administrators(adminID)
            ON DELETE CASCADE
    );

`);

console.log("Edu Tech Solutions database tables created successfully!");
console.log("Tables: programmes, students, fees, administrators and sessions.");
