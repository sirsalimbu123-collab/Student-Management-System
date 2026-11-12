import { db } from "../db.js";

const encoder = new TextEncoder();
const ITERATIONS = 310000;
const SESSION_DAYS = 1;

// Convert bytes to Base64
function toBase64(bytes) {
    return btoa(String.fromCharCode(...bytes));
}

// Convert Base64 to bytes
function fromBase64(value) {
    return Uint8Array.from(atob(value), c => c.charCodeAt(0));
}

// Hash a password using PBKDF2
async function hashPassword(password) {
    const salt = crypto.getRandomValues(new Uint8Array(16));

    const key = await crypto.subtle.importKey(
        "raw",
        encoder.encode(password),
        "PBKDF2",
        false,
        ["deriveBits"]
    );

    const hash = await crypto.subtle.deriveBits(
        {
            name: "PBKDF2",
            salt,
            iterations: ITERATIONS,
            hash: "SHA-256"
        },
        key,
        256
    );

    return `pbkdf2$${ITERATIONS}$${toBase64(salt)}$${toBase64(new Uint8Array(hash))}`;
}

// Verify password
async function verifyPassword(password, storedHash) {
    try {
        const [algorithm, iterations, saltValue, hashValue] =
            storedHash.split("$");

        if (algorithm !== "pbkdf2") return false;

        const key = await crypto.subtle.importKey(
            "raw",
            encoder.encode(password),
            "PBKDF2",
            false,
            ["deriveBits"]
        );

        const result = await crypto.subtle.deriveBits(
            {
                name: "PBKDF2",
                salt: fromBase64(saltValue),
                iterations: Number(iterations),
                hash: "SHA-256"
            },
            key,
            256
        );

        const actual = new Uint8Array(result);
        const expected = fromBase64(hashValue);

        if (actual.length !== expected.length) return false;

        let difference = 0;

        for (let i = 0; i < actual.length; i++) {
            difference |= actual[i] ^ expected[i];
        }

        return difference === 0;
    } catch {
        return false;
    }
}

// Hash session token before storing it
async function hashToken(token) {
    const result = await crypto.subtle.digest(
        "SHA-256",
        encoder.encode(token)
    );

    return Array.from(new Uint8Array(result))
        .map(byte => byte.toString(16).padStart(2, "0"))
        .join("");
}

// Create user account
export async function createUser(user) {
    const passwordHash = await hashPassword(user.password);

    const query = db.prepare(`
        INSERT INTO users
        (fullName, username, email, passwordHash, role)
        VALUES (?, ?, ?, ?, ?)
    `);

    return query.run(
        user.fullName,
        user.username,
        user.email,
        passwordHash,
        user.role
    );
}

// Check login credentials
export async function authenticateUser(username, password) {
    const user = db.prepare(`
        SELECT * FROM users
        WHERE username = ?
    `).get(username);

    if (!user) return null;

    const valid = await verifyPassword(
        password,
        user.passwordHash
    );

    if (!valid) return null;

    return {
        userID: user.userID,
        fullName: user.fullName,
        username: user.username,
        role: user.role
    };
}

// Create login session
export async function createSession(userID) {
    const token = toBase64(
        crypto.getRandomValues(new Uint8Array(32))
    );

    const sessionHash = await hashToken(token);

    const expiresAt = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;

    db.prepare(`
        INSERT INTO sessions (sessionID, userID, expiresAt)
        VALUES (?, ?, ?)
    `).run(sessionHash, userID, expiresAt);

    return token;
}

// Read logged-in user from cookie
export async function getLoggedInUser(request) {
    const cookie = request.headers.get("cookie") || "";

    const match = cookie.match(/(?:^|;\s*)session_token=([^;]+)/);

    if (!match) return null;

    let token;

    try {
        token = decodeURIComponent(match[1]);
    } catch {
        return null;
    }

    const sessionHash = await hashToken(token);

    const session = db.prepare(`
        SELECT
            users.userID,
            users.fullName,
            users.username,
            users.role,
            sessions.expiresAt
        FROM sessions
        JOIN users ON users.userID = sessions.userID
        WHERE sessions.sessionID = ?
    `).get(sessionHash);

    if (!session) return null;

    if (session.expiresAt < Date.now()) {
        db.prepare("DELETE FROM sessions WHERE sessionID = ?")
            .run(sessionHash);

        return null;
    }

    return session;
}

// Delete login session
export async function deleteSession(request) {
    const cookie = request.headers.get("cookie") || "";
    const match = cookie.match(/(?:^|;\s*)session_token=([^;]+)/);

    if (!match) return;

    try {
        const token = decodeURIComponent(match[1]);
        const sessionHash = await hashToken(token);

        db.prepare("DELETE FROM sessions WHERE sessionID = ?")
            .run(sessionHash);
    } catch {
        // Invalid cookie: nothing to delete
    }
}