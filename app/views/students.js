
export default function studentsView() {
    return `
        <section class="page-container">

            <h2>Student Record Management</h2>

            <section class="form-section">
                <h3>Student Details</h3>

                <form id="studentForm">

                    <input
                        type="hidden"
                        id="studentID"
                    >

                    <div class="form-group">
                        <label for="fullName">Full Name</label>
                        <input
                            type="text"
                            id="fullName"
                            name="fullName"
                            placeholder="Enter full name"
                            required
                        >
                    </div>

                    <div class="form-group">
                        <label for="dateOfBirth">Date of Birth</label>
                        <input
                            type="date"
                            id="dateOfBirth"
                            name="dateOfBirth"
                            required
                        >
                    </div>

                    <div class="form-group">
                        <label for="email">Email</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            placeholder="Enter email address"
                            required
                        >
                    </div>

                    <div class="form-group">
                        <label for="phoneNumber">Phone Number</label>
                        <input
                            type="tel"
                            id="phoneNumber"
                            name="phoneNumber"
                            placeholder="Enter phone number"
                            required
                        >
                    </div>

                    <div class="form-group">
                        <label for="programID">Programme ID</label>
                        <input
                            type="number"
                            id="programID"
                            name="programID"
                            min="1"
                            placeholder="Enter Programme ID"
                            required
                        >
                    </div>

                    <div class="form-group">
                        <label for="isActive">Active Student</label>
                        <input
                            type="checkbox"
                            id="isActive"
                            name="isActive"
                            checked
                        >
                    </div>

                    <div class="form-buttons">
                        <button
                            type="submit"
                            id="saveStudentButton"
                        >
                            Add Student
                        </button>

                        <button
                            type="button"
                            id="cancelStudentEdit"
                            hidden
                        >
                            Cancel
                        </button>
                    </div>

                </form>

                <p id="studentMessage"></p>
            </section>

            <section class="table-section">

                <h3>Student Records</h3>

                <div class="form-group">
                    <label for="studentSearch">Search Students</label>
                    <input
                        type="search"
                        id="studentSearch"
                        placeholder="Search by name, email or phone number"
                    >
                </div>

                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Student ID</th>
                                <th>Full Name</th>
                                <th>Date of Birth</th>
                                <th>Email</th>
                                <th>Phone Number</th>
                                <th>Programme ID</th>
                                <th>Programme Name</th>
                                <th>Active Student</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody id="studentsTableBody">
                            <tr>
                                <td colspan="9">Loading students...</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

            </section>

        </section>

        <script src="/assets/students.js" defer></script>
    `;
}
