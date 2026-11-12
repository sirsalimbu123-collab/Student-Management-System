import { createUser } from "../models/auth.js";
import { db } from "../db.js";

const team = [
    {
        fullName: "Sirsa Limbu",
        username: "sirsa",
        email: "sirsa@example.com",
        role: "student_manager"
    },
    {
        fullName: "Sabina Upreti",
        username: "sabina",
        email: "sabina@example.com",
        role: "fee_manager"
    },
    {
        fullName: "Soniya Limbu",
        username: "soniya",
        email: "soniya@example.com",
        role: "programme_manager"
    }
];

for (const user of team) {
    const existing = db.prepare(`
        SELECT userID FROM users WHERE username = ?
    `).get(user.username);

    if (existing) {
        console.log(`${user.username} already exists. Skipping.`);
        continue;
    }

    console.log(`\nCreate password for ${user.fullName} (${user.username})`);

    const password = prompt("Enter password (minimum 8 characters):");

    if (!password || password.length < 8) {
        console.log("Password too short. Account not created.");
        continue;
    }

    try {
        await createUser({ ...user, password });
        console.log(`${user.username} account created successfully.`);
    } catch (error) {
        console.error(`Could not create ${user.username}:`, error.message);
    }
}

console.log("\nAccount setup finished.");