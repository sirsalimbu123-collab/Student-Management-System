
import { db } from "../db.js";

const encoder = new TextEncoder();
const ITERATIONS = 310000;
const SESSION_DAYS = 1;

function toBase64(bytes) {
    return btoa(String.fromCharCode(...bytes));
}

function fromBase64(value) {
    return Uint8Array.from(atob(value), c => c.charCodeAt(0));
}

// Hash administrator password using PBKDF2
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

// Create the single Administrator account
export async function createAdministrator(username, password) {
    const existing = db.prepare(`
        SELECT adminID FROM administrators
    `).get();

    if (existing) {
        throw new Error("An Administrator account already exists.");
    }

    const passwordHash = await hashPassword(password);

    return db.prepare(`
        INSERT INTO administrators (username, passwordHash)
        VALUES (?, ?)
    `).run(username, passwordHash);
}

// Authenticate Administrator
export async function authenticateUser(username, password) {
    const admin = db.prepare(`
        SELECT adminID, username, passwordHash
        FROM administrators
        WHERE username = ?
    `).get(username);

    if (!admin) return null;

    const valid = await verifyPassword(
        password,
        admin.passwordHash
    );

    if (!valid) return null;

    return {
        adminID: admin.adminID,
        username: admin.username
    };
}

// Create login session
export async function createSession(adminID) {
    const token = toBase64(
        crypto.getRandomValues(new Uint8Array(32))
    );

    const sessionHash = await hashToken(token);

    const expiresAt =
        Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;

    db.prepare(`
        INSERT INTO sessions (sessionID, adminID, expiresAt)
        VALUES (?, ?, ?)
    `).run(sessionHash, adminID, expiresAt);

    return token;
}

// Read logged-in Administrator from cookie
export async function getLoggedInUser(request) {
    const cookie = request.headers.get("cookie") || "";

    const match = cookie.match(
        /(?:^|;\s*)session_token=([^;]+)/
    );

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
            administrators.adminID,
            administrators.username,
            sessions.expiresAt
        FROM sessions
        JOIN administrators
            ON administrators.adminID = sessions.adminID
        WHERE sessions.sessionID = ?
    `).get(sessionHash);

    if (!session) return null;

    if (session.expiresAt <= Date.now()) {
        db.prepare(`
            DELETE FROM sessions WHERE sessionID = ?
        `).run(sessionHash);

        return null;
    }

    return session;
}

// Delete login session
export async function deleteSession(request) {
    const cookie = request.headers.get("cookie") || "";

    const match = cookie.match(
        /(?:^|;\s*)session_token=([^;]+)/
    );

    if (!match) return;

    try {
        const token = decodeURIComponent(match[1]);
        const sessionHash = await hashToken(token);

        db.prepare(`
            DELETE FROM sessions WHERE sessionID = ?
        `).run(sessionHash);
    } catch {
        // Invalid cookie: nothing to delete
    }
}
