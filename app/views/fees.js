
export default function feesView() {
    return `
        <section class="fees-container">
            <h1>Fee Management System</h1>
            <p>Manage student course fees and payment records.</p>

            <form id="feeForm">
                <input type="hidden" id="feeID">

                <div class="fee-form-grid">
                    <div>
                        <label for="studentID">Student ID</label>
                        <input type="number" id="studentID"
                            min="1" required>
                    </div>

                    <div>
                        <label for="programID">Programme ID</label>
                        <input type="number" id="programID"
                            min="1" required>
                    </div>

                    <div>
                        <label for="courseFee">Course Fee</label>
                        <input type="number" id="courseFee"
                            min="0" step="0.01" required>
                    </div>

                    <div>
                        <label for="paymentStatus">Payment Status</label>
                        <select id="paymentStatus" required>
                            <option value="Unpaid">Unpaid</option>
                            <option value="Partially Paid">Partially Paid</option>
                            <option value="Paid">Paid</option>
                        </select>
                    </div>

                    <div>
                        <label for="paymentDate">Payment Date</label>
                        <input type="date" id="paymentDate">
                    </div>

                    <div class="fee-active-field">
                        <label for="isActive">Active Record</label>
                        <input type="checkbox" id="isActive" checked>
                    </div>
                </div>

                <div class="fee-form-buttons">
                    <button type="submit" id="saveFeeButton">
                        Save Fee
                    </button>

                    <button type="button" id="cancelFeeButton">
                        Clear Form
                    </button>
                </div>

                <p id="feeMessage" role="status"></p>
            </form>

            <hr>

            <h2>Fee Records</h2>

            <div class="fee-search">
                <input
                    type="search"
                    id="feeSearch"
                    placeholder="Search by fee ID, student, programme or status"
                >
                <button type="button" id="searchFeeButton">
                    Search
                </button>
            </div>

            <div class="fee-table-wrapper">
                <table class="fee-table">
                    <thead>
                        <tr>
                            <th>Fee ID</th>
                            <th>Student ID</th>
                            <th>Student Name</th>
                            <th>Programme ID</th>
                            <th>Programme</th>
                            <th>Course Fee</th>
                            <th>Payment Status</th>
                            <th>Payment Date</th>
                            <th>Active</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="feeTableBody"></tbody>
                </table>
            </div>
        </section>

        <script type="module" src="/assets/fees.js"></script>
    `;
}
