
export default function render(viewFn, showNavigation = true) {
    const content = viewFn();

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Edu Tech Solutions</title>
    <link rel="stylesheet" href="/assets/style.css">
</head>
<body>

    <header>
        <h2>Edu Tech Solutions</h2>
 ${showNavigation ? `
        <nav>
            <a href="/">Home</a>
            <a href="/students-page">Students</a>
            <a href="/fees-page">Fees</a>
            <a href="/programmes-page">Programmes</a>

            <button id="logoutButton" type="button">
                Logout
            </button>
        </nav>
        `:""}
    </header>

    <main>
        ${content}
    </main>

    <footer>
        <p>&copy; Edu Tech Solutions</p>
    </footer>

    <script type="module" src="/assets/logout.js"></script>

</body>
</html>`;

    return new Response(html, {
        headers: {
            "content-type": "text/html; charset=utf-8"
        }
    });
}
