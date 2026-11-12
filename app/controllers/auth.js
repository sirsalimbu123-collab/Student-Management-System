import {
    authenticateUser,
    createSession,
    getLoggedInUser,
    deleteSession
} from "../models/auth.js";

function jsonResponse(data, status = 200, headers = {}) {
    return new Response(JSON.stringify(data), {
        status,
        headers: {
            "content-type": "application/json",
            ...headers
        }
    });
}

export default async function authController({ request }) {
    const url = new URL(request.url);

    // Login
    if (request.method === "POST" && url.pathname === "/login") {
        let body;

        try {
            body = await request.json();
        } catch {
            return jsonResponse({ error: "Invalid request." }, 400);
        }

        const username = String(body.username || "").trim();
        const password = String(body.password || "");

        if (!username || !password) {
            return jsonResponse({
                error: "Enter your username and password."
            }, 400);
        }

        const user = await authenticateUser(username, password);

        if (!user) {
            return jsonResponse({
                error: "Incorrect username or password."
            }, 401);
        }

        const token = await createSession(user.userID);

        return jsonResponse({
            message: "Login successful.",
            role: user.role
        }, 200, {
            "Set-Cookie":
                `session_token=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=86400`
        });
    }

    // Check current login
    if (request.method === "GET" && url.pathname === "/auth/me") {
        const user = await getLoggedInUser(request);

        if (!user) {
            return jsonResponse({ error: "Not logged in." }, 401);
        }

        return jsonResponse({
            userID: user.userID,
            fullName: user.fullName,
            username: user.username,
            role: user.role
        });
    }

    // Logout
    if (request.method === "POST" && url.pathname === "/logout") {
        await deleteSession(request);

        return jsonResponse({
            message: "Logged out successfully."
        }, 200, {
            "Set-Cookie":
                "session_token=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0"
        });
    }

    return jsonResponse({ error: "Authentication route not found." }, 404);
}