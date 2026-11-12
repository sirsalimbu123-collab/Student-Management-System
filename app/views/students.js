export default function studentsView() {
    return `
        <section class="students-container">
            <h1>Student Record Management</h1>
            <p>Add, view, search, update and delete student records.</p>

            <form id="studentForm">
                <input type="hidden" id="studentID">

                <div class="student-form-grid">
                    <div>
                        <label for="fullName">Full Name</label>
                        <input
                            type="text"
                            id="fullName"
                            placeholder="Enter full name"
                            required
                        >
                    </div>

                    <div>
                        <label for="dateOfBirth">Date of Birth</label>
                        <input
                            type="date"
                            id="dateOfBirth"
                            required
                        >
                    </div>

                    <div>
                        <label for="email">Email</label>
                        <input
                            type="email"
                            id="email"
                            placeholder="Enter email"
                            required
                        >
                    </div>

                    <div>
                        <label for="phoneNumber">Phone Number</label>
                        <input
                            type="tel"
                            id="phoneNumber"
                            placeholder="Enter phone number"
                            required
                        >
                    </div>

                    <div>
                        <label for="programID">Programme ID</label>
                        <input
                            type="number"
                            id="programID"
                            min="1"
                            placeholder="Enter existing Programme ID"
                            required
                        >
                    </div>

                    <div class="student-active-field">
                        <label for="isActive">Active Student</label>
                        <input
                            type="checkbox"
                            id="isActive"
                            checked
                        >
                    </div>
                </div>

                <div class="student-form-actions">
                    <button type="submit" id="saveStudentButton">
                        Add Student
                    </button>

                    <button type="button" id="cancelStudentEdit" hidden>
                        Cancel Edit
                    </button>
                </div>
            </form>

            <h2>Student Records</h2>

            <input
                type="search"
                id="studentSearch"
                placeholder="Search by ID, name, email, phone or programme..."
            >

            <p id="studentMessage" role="status"></p>

            <div class="student-table-wrapper">
                <table class="student-table">
                    <thead>
                        <tr>
                            <th>Student ID</th>
                            <th>Full Name</th>
                            <th>Date of Birth</th>
                            <th>Email</th>
                            <th>Phone Number</th>
                            <th>Programme ID</th>
                            <th>Programme Name</th>
                            <th>Active</th>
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

        <script src="/assets/students.js"></script>
    `;
}