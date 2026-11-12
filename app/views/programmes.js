export default function programmesView() {
    return `
        <section class="programmes-page">

            <h1>Course / Programme Management</h1>

            <p>
                Add, view, update, search and manage educational programmes.
            </p>

            <section class="programme-form-section">

                <h2 id="programmeFormTitle">Add New Programme</h2>

                <form id="programmeForm">

                    <div class="programme-form-grid">

                        <div>
                            <label for="programName">
                                Programme Name
                            </label>

                            <input
                                type="text"
                                id="programName"
                                required
                                placeholder="Enter programme name"
                            >
                        </div>

                        <div>
                            <label for="description">
                                Description
                            </label>

                            <textarea
                                id="description"
                                rows="3"
                                placeholder="Enter programme description"
                            ></textarea>
                        </div>

                    </div>

                    <div class="programme-form-actions">

                        <button type="submit" id="programmeSubmitButton">
                            Add Programme
                        </button>

                        <button
                            type="button"
                            id="programmeCancelButton"
                            hidden
                        >
                            Cancel Update
                        </button>

                    </div>

                </form>

                <p id="programmeMessage" role="status"></p>

            </section>

            <section class="programme-records-section">

                <div class="programme-heading">

                    <h2>Programme Records</h2>

                    <input
                        type="search"
                        id="programmeSearch"
                        placeholder="Search by programme ID or name"
                    >

                </div>

                <p id="programmeCount">Loading programmes...</p>

                <div class="programme-table-container">

                    <table>

                        <thead>
                            <tr>
                                <th>Programme ID</th>
                                <th>Programme Name</th>
                                <th>Description</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody id="programmeTableBody">
                            <tr>
                                <td colspan="4">Loading programmes...</td>
                            </tr>
                        </tbody>

                    </table>

                </div>

            </section>

        </section>

        <script type="module" src="/assets/programmes.js"></script>
    `;
}