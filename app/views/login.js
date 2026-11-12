export default function loginView() {
    return `
        <section class="login-container">
            <h1>Welcome to Edu Tech Solutions</h1>
            <p>Sign in to access your management dashboard.</p>

            <form id="loginForm">
                <label for="username">Username</label>
                <input
                    type="text"
                    id="username"
                    required
                    autocomplete="username"
                    placeholder="Enter username"
                >

                <label for="password">Password</label>
                <input
                    type="password"
                    id="password"
                    required
                    autocomplete="current-password"
                    placeholder="Enter password"
                >

                <button type="submit" id="loginButton">Login</button>
            </form>

            <p id="loginMessage" role="status"></p>
        </section>

        <script type="module" src="/assets/login.js"></script>
    `;
}