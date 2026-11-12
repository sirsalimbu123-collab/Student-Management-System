
export default function feesView() {
    return `
        <section class="fees-page">
            <h1>Fee Management System</h1>
            <p>Manage student course fees, payments and outstanding balances.</p>

            <section class="fee-form-section">
                <h2 id="feeFormTitle">Add New Fee Record</h2>

                <form id="feeForm">
                    <div class="fee-form-grid">
                        <div>
                            <label for="studentID">Student ID</label>
                            <input type="number" id="studentID"
                                min="1" required placeholder="Enter student ID">
                        </div>

                        <div>
                            <label for="programID">Programme ID</label>
                            <input type="number" id="programID"
                                min="1" required placeholder="Enter programme ID">
                        </div>

                        <div>
                            <label for="courseFee">Total Course Fee</label>
                            <input type="number" id="courseFee"
                                min="0.01" step="0.01" required
                                placeholder="Enter total course fee">
                        </div>

                        <div>
                            <label for="amountPaid">Amount Already Paid</label>
                            <input type="number" id="amountPaid"
                                min="0" step="0.01" required value="0"
                                placeholder="Enter amount paid">
                        </div>
                    </div>

                    <div class="fee-form-actions">
                        <button type="submit" id="feeSubmitButton">
                            Add Fee Record
                        </button>

                        <button type="button" id="feeCancelButton" hidden>
                            Cancel Update
                        </button>
                    </div>
                </form>

                <p id="feeMessage" role="status"></p>
            </section>

            <section class="fee-records-section">
                <div class="fee-heading">
                    <h2>Student Fee Records</h2>

                    <input type="search" id="feeSearch"
                        placeholder="Search by student ID or name">
                </div>

                <p id="feeCount">Loading fee records...</p>

                <div class="fee-table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Fee ID</th>
                                <th>Student ID</th>
                                <th>Student Name</th>
                                <th>Programme</th>
                                <th>Course Fee</th>
                                <th>Amount Paid</th>
                                <th>Balance</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody id="feeTableBody">
                            <tr>
                                <td colspan="9">Loading records...</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </section>
        </section>

        <script type="module" src="/assets/fees.js"></script>
    `;
}
