
export default function studentsView() {
    return `
        <section class="students-page">
            <h1>Student Record Management</h1>
            <p>Add, view, search, update and delete student records.</p>

            <section class="student-form-section">
                <h2 id="formTitle">Add New Student</h2>

                <form id="studentForm">
                    <div class="form-grid">
                        <div>
                            <label for="name">Full Name</label>
                            <input type="text" id="name" name="name"
                                placeholder="Enter student name" required>
                        </div>

                        <div>
                            <label for="phone">Phone</label>
                            <input type="tel" id="phone" name="phone"
                                placeholder="Enter phone number" required>
                        </div>

                        <div>
                            <label for="email">Email</label>
                            <input type="email" id="email" name="email"
                                placeholder="Enter email address" required>
                        </div>

                        <div>
                            <label for="country">Country</label>
                            <input type="text" id="country" name="country"
                                placeholder="Enter country" required>
                        </div>

                        <div>
                            <label for="programID">Programme ID (optional)</label>
                            <input type="number" id="programID" name="programID"
                                min="1" placeholder="Enter programme ID">
                        </div>
                    </div>

                    <div class="form-actions">
                        <button type="submit" id="submitButton">
                            Add Student
                        </button>

                        <button type="button" id="cancelButton"
                            class="cancel-button" hidden>
                            Cancel Edit
                        </button>
                    </div>
                </form>

                <p id="formMessage" role="status"></p>
            </section>

            <section class="student-list-section">
                <div class="student-list-heading">
                    <h2>Student Records</h2>

                    <input type="search" id="searchInput"
                        placeholder="Search by ID, name or email">
                </div>

                <p id="recordCount">Loading students...</p>

                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Phone</th>
                                <th>Email</th>
                                <th>Programme</th>
                                <th>Country</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody id="studentTableBody">
                            <tr>
                                <td colspan="7">Loading records...</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </section>
        </section>

        <script type="module" src="/assets/students.js"></script>
    `;
}
