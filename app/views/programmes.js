
export default function programmesView() {
    return `
        <section class="programmes-container">
            <h1>Programme Management System</h1>
            <p>Manage courses and academic programmes.</p>

            <form id="programmeForm">
                <input type="hidden" id="programID">

                <div class="programme-form-grid">
                    <div>
                        <label for="programName">Programme Name</label>
                        <input type="text" id="programName" required>
                    </div>

                    <div>
                        <label for="description">Description</label>
                        <textarea id="description" rows="3"></textarea>
                    </div>

                    <div>
                        <label for="duration">Duration</label>
                        <input
                            type="text"
                            id="duration"
                            placeholder="e.g. 3 years"
                            required
                        >
                    </div>

                    <div>
                        <label for="startDate">Start Date</label>
                        <input type="date" id="startDate">
                    </div>

                    <div>
                        <label for="programLevel">Programme Level</label>
                        <select id="programLevel" required>
                            <option value="">Select level</option>
                            <option value="Certificate">Certificate</option>
                            <option value="Diploma">Diploma</option>
                            <option value="Bachelor's">Bachelor's</option>
                            <option value="Master's">Master's</option>
                            <option value="PhD">PhD</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>

                    <div class="programme-active-field">
                        <label for="isActive">Active Programme</label>
                        <input type="checkbox" id="isActive" checked>
                    </div>
                </div>

                <div class="programme-form-buttons">
                    <button type="submit" id="saveProgrammeButton">
                        Save Programme
                    </button>

                    <button type="button" id="clearProgrammeButton">
                        Clear Form
                    </button>
                </div>

                <p id="programmeMessage" role="status"></p>
            </form>

            <hr>

            <h2>Programme Records</h2>

            <div class="programme-search">
                <input
                    type="search"
                    id="programmeSearch"
                    placeholder="Search programmes..."
                >
                <button type="button" id="searchProgrammeButton">
                    Search
                </button>
            </div>

            <div class="programme-table-wrapper">
                <table class="programme-table">
                    <thead>
                        <tr>
                            <th>Programme ID</th>
                            <th>Programme Name</th>
                            <th>Description</th>
                            <th>Duration</th>
                            <th>Start Date</th>
                            <th>Active</th>
                            <th>Programme Level</th>
                            <th>Associated Student IDs</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody id="programmeTableBody"></tbody>
                </table>
            </div>
        </section>

        <script type="module" src="/assets/programmes.js"></script>
    `;
}
