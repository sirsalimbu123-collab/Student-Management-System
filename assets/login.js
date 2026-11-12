
const form = document.getElementById("loginForm");
const message = document.getElementById("loginMessage");
const button = document.getElementById("loginButton");

if (form) {
    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        button.disabled = true;
        button.textContent = "Logging in...";
        message.textContent = "";

        try {
            const response = await fetch("/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    username: document.getElementById("username").value,
                    password: document.getElementById("password").value
                })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || "Login failed.");
            }

            const dashboards = {
                student_manager: "/students-page",
                fee_manager: "/fees-page",
                programme_manager: "/programmes-page"
            };

            window.location.href =
                dashboards[result.role] || "/login-page";

        } catch (error) {
            message.textContent = error.message;
            message.className = "login-error";
        } finally {
            button.disabled = false;
            button.textContent = "Login";
        }
    });
}
