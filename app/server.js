
import staticController from "./controllers/static.js";

import studentController from "./controllers/student.js";
import studentsPageController from "./controllers/studentsPage.js";

import feeController from "./controllers/fee.js";
import feesPageController from "./controllers/feesPage.js";

import programmeController from "./controllers/programme.js";
import programmesPageController from "./controllers/programmesPage.js";

import authController from "./controllers/auth.js";
import loginPageController from "./controllers/loginPage.js";
import homeController from "./controllers/home.js";

import { getLoggedInUser } from "./models/auth.js";

function redirect(path) {
    return new Response(null, {
        status: 303,
        headers: { Location: path }
    });
}

export default async function server(request) {
    const url = new URL(request.url);
    const path = url.pathname;

    // 1. CSS and JavaScript files
    if (path.startsWith("/assets/")) {
        return staticController({ request });
    }

    // 2. Authentication routes
    if (
        path === "/login" ||
        path === "/logout" ||
        path === "/auth/me"
    ) {
        return authController({ request });
    }

    // 3. Check Administrator login
    const admin = await getLoggedInUser(request);

    // 4. Login page
    if (path === "/login-page" && request.method === "GET") {
        if (admin) {
            return redirect("/");
        }

        return loginPageController({ request });
    }

    // 5. Protect all management pages and API routes
    const pagePaths = [
        "/",
        "/students-page",
        "/fees-page",
        "/programmes-page"
    ];

    const apiPaths = [
        "/students",
        "/fees",
        "/programmes"
    ];

    const isPage = pagePaths.includes(path);

    const isAPI = apiPaths.some(
        route => path === route || path.startsWith(route + "/")
    );

    if (!admin && isPage) {
        return redirect("/login-page");
    }

    if (!admin && isAPI) {
        return Response.json(
            { error: "Please log in first." },
            { status: 401 }
        );
    }

    // 6. Main Administrator dashboard
    if (path === "/") {
        return homeController({ request });
    }

    // 7. Student Record Management
    if (path === "/students-page") {
        return studentsPageController({ request });
    }

    if (
        path === "/students" ||
        path.startsWith("/students/")
    ) {
        return studentController(request);
    }

    // 8. Fee Management
    if (path === "/fees-page") {
        return feesPageController({ request });
    }

    if (
        path === "/fees" ||
        path.startsWith("/fees/")
    ) {
        return feeController({ request });
    }

    // 9. Programme Management
    if (path === "/programmes-page") {
        return programmesPageController({ request });
    }

    if (
        path === "/programmes" ||
        path.startsWith("/programmes/")
    ) {
        return programmeController({ request });
    }

    // 10. Page not found
    return new Response("Page not found", {
        status: 404
    });
}
