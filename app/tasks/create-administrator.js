
import { db } from "../db.js";
import { createAdministrator } from "../models/auth.js";
// Create the Administrator table
db.exec(`
    CREATE TABLE IF NOT EXISTS administrators (
        adminID INTEGER PRIMARY KEY CHECK (adminID = 1),
        username TEXT NOT NULL UNIQUE,
        passwordHash TEXT NOT NULL,
        createdAt TEXT DEFAULT CURRENT_TIMESTAMP
    );
`);

// Check whether the old sessions table references users
const sessionTable = db.prepare(`
    SELECT sql
    FROM sqlite_master
    WHERE type = 'table' AND name = 'sessions'
`).get();

// Replace old sessions table if necessary
if (
    sessionTable &&
    /REFERENCES\s+users/i.test(sessionTable.sql)
) {
    db.exec("DROP TABLE sessions");
}

// Create new sessions table
db.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
        sessionID TEXT PRIMARY KEY,
        adminID INTEGER NOT NULL,
        expiresAt INTEGER NOT NULL,

        FOREIGN KEY (adminID)
            REFERENCES administrators(adminID)
            ON DELETE CASCADE
    );
`);

// Remove old manager accounts
db.exec("DROP TABLE IF EXISTS users");

// Check if Administrator already exists
const existing = db.prepare(`
    SELECT adminID FROM administrators
`).get();

if (existing) {
    console.log("An Administrator account already exists.");
    Deno.exit(0);
}

// Ask for Administrator details
console.log("\nCreate the Administrator account.");

const username = prompt("Enter Administrator username:");
const password = prompt("Enter Administrator password:");

if (!username || !username.trim()) {
    console.log("Username is required.");
    Deno.exit(1);
}

if (!password || password.length < 8) {
    console.log("Password must contain at least 8 characters.");
    Deno.exit(1);
}

try {
    await createAdministrator(username.trim(), password);

    console.log("\nAdministrator account created successfully.");
    console.log(`Username: ${username.trim()}`);
    console.log("You can now log in to Edu Tech Solutions.");

} catch (error) {
    console.error("Could not create Administrator:", error.message);
    Deno.exit(1);
}
