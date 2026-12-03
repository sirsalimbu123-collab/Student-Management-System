
export default function homeView() {
    return `
        <section class="home-container">

            <h1>Administrator Dashboard</h1>

            <p>
                Welcome to Edu Tech Solutions.
                Select a management section below.
            </p>

            <section class="dashboard-links">

                <div>
                    <h2>Student Record Management</h2>
                    <p>
                        Add, view, update, search and delete
                        student records.
                    </p>
                    <a href="/students-page">
                        Manage Students
                    </a>
                </div>

                <div>
                    <h2>Fee Management</h2>
                    <p>
                        Manage student fees and payment records.
                    </p>
                    <a href="/fees-page">
                        Manage Fees
                    </a>
                </div>

                <div>
                    <h2>Programme Management</h2>
                    <p>
                        Add, view, update, search and manage
                        academic programmes.
                    </p>
                    <a href="/programmes-page">
                        Manage Programmes
                    </a>
                </div>

            </section>

        </section>
    `;
}
