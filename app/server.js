
import staticController from "./controllers/static.js";

import studentController from "./controllers/student.js";
import studentsPageController from "./controllers/studentsPage.js";

import feeController from "./controllers/fee.js";
import feesPageController from "./controllers/feesPage.js";

import programmeController from "./controllers/programme.js";
import programmesPageController from "./controllers/programmesPage.js";

import authController from "./controllers/auth.js";
import loginPageController from "./controllers/loginPage.js";

import { getLoggedInUser } from "./models/auth.js";

function redirect(path) {
    return new Response(null, {
        status: 303,
        headers: { Location: path }
    });
}

function forbidden() {
    return new Response(
        "You are not authorised to access this page.",
        { status: 403 }
    );
}

export default async function server(request) {
    const url = new URL(request.url);
    const path = url.pathname;

    // 1. CSS and JavaScript files
    if (path.startsWith("/assets/")) {
        return staticController({ request });
    }

    // 2. Login page
    if (path === "/login-page" && request.method === "GET") {
        return loginPageController({ request });
    }

    // 3. Login, logout and session routes
    if (
        path === "/login" ||
        path === "/logout" ||
        path === "/auth/me"
    ) {
        return authController({ request });
    }

    // 4. Check whether the user is logged in
    const user = await getLoggedInUser(request);

    // 5. Redirect visitors who are not logged in
    if (!user) {
        if (
            path === "/" ||
            path.endsWith("-page")
        ) {
            return redirect("/login-page");
        }

        if (
            path === "/students" ||
            path.startsWith("/students/") ||
            path === "/fees" ||
            path.startsWith("/fees/") ||
            path === "/programmes" ||
            path.startsWith("/programmes/")
        ) {
            return Response.json(
                { error: "Please log in first." },
                { status: 401 }
            );
        }
    }

    // 6. Homepage: redirect to the user's dashboard
    if (path === "/") {
        const dashboards = {
            student_manager: "/students-page",
            fee_manager: "/fees-page",
            programme_manager: "/programmes-page"
        };

        return redirect(
            dashboards[user.role] || "/login-page"
        );
    }

    // 7. Student management
    if (
        path === "/students-page" ||
        path === "/students" ||
        path.startsWith("/students/")
    ) {
        if (user?.role !== "student_manager") {
            return forbidden();
        }

        if (path === "/students-page") {
            return studentsPageController({ request });
        }

        return studentController({ request });
    }

    // 8. Fee management
    if (
        path === "/fees-page" ||
        path === "/fees" ||
        path.startsWith("/fees/")
    ) {
        if (user?.role !== "fee_manager") {
            return forbidden();
        }

        if (path === "/fees-page") {
            return feesPageController({ request });
        }

        return feeController({ request });
    }

    // 9. Programme management
    if (
        path === "/programmes-page" ||
        path === "/programmes" ||
        path.startsWith("/programmes/")
    ) {
        if (user?.role !== "programme_manager") {
            return forbidden();
        }

        if (path === "/programmes-page") {
            return programmesPageController({ request });
        }

        return programmeController({ request });
    }

    // 10. Page not found
    return new Response("Page not found", {
        status: 404
    });
}
