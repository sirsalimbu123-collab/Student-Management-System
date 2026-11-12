
const feeForm = document.querySelector("#feeForm");
const feeTableBody = document.querySelector("#feeTableBody");
const feeSearch = document.querySelector("#feeSearch");
const feeMessage = document.querySelector("#feeMessage");
const feeCount = document.querySelector("#feeCount");

const feeFormTitle = document.querySelector("#feeFormTitle");
const feeSubmitButton = document.querySelector("#feeSubmitButton");
const feeCancelButton = document.querySelector("#feeCancelButton");

let editingFeeID = null;

// Display messages
function showMessage(message, type = "success") {
    feeMessage.textContent = message;
    feeMessage.className = type === "success"
        ? "fee-success-message"
        : "fee-error-message";
}

// Format monetary values
function formatMoney(value) {
    return Number(value).toFixed(2);
}

// Load fee records
async function loadFees(search = "") {
    try {
        const url = search
            ? `/fees?search=${encodeURIComponent(search)}`
            : "/fees";

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Unable to load fee records.");
        }

        const fees = await response.json();

        displayFees(fees);

    } catch (error) {
        feeTableBody.innerHTML = "";

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 9;
        cell.textContent = error.message;

        row.appendChild(cell);
        feeTableBody.appendChild(row);

        feeCount.textContent = "Unable to load fee records.";
    }
}

// Display fee records
function displayFees(fees) {
    feeTableBody.innerHTML = "";

    feeCount.textContent = `Total fee records: ${fees.length}`;

    if (fees.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 9;
        cell.textContent = "No fee records found.";

        row.appendChild(cell);
        feeTableBody.appendChild(row);

        return;
    }

    fees.forEach(fee => {
        const row = document.createElement("tr");

        const values = [
            fee.feeID,
            fee.studentID,
            fee.name,
            fee.programName,
            formatMoney(fee.courseFee),
            formatMoney(fee.amountPaid),
            formatMoney(fee.balance),
            fee.paymentStatus
        ];

        values.forEach((value, index) => {
            const cell = document.createElement("td");
            cell.textContent = value ?? "Not available";

            if (index === 7) {
                cell.className =
                    fee.paymentStatus.toLowerCase().replaceAll(" ", "-");
            }

            row.appendChild(cell);
        });

        // Actions
        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "fee-edit-button";
        editButton.addEventListener("click", () => {
            editFee(fee.feeID);
        });

        const paymentButton = document.createElement("button");
        paymentButton.textContent = "Payment";
        paymentButton.className = "fee-payment-button";
        paymentButton.disabled = Number(fee.balance) <= 0;
        paymentButton.addEventListener("click", () => {
            addPayment(fee.feeID, fee.balance);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "fee-delete-button";
        deleteButton.addEventListener("click", () => {
            removeFee(fee.feeID);
        });

        actionCell.append(editButton, paymentButton, deleteButton);
        row.appendChild(actionCell);

        feeTableBody.appendChild(row);
    });
}

// Add or update a fee record
feeForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const fee = {
        studentID: document.querySelector("#studentID").value,
        programID: document.querySelector("#programID").value,
        courseFee: document.querySelector("#courseFee").value,
        amountPaid: document.querySelector("#amountPaid").value
    };

    const isEditing = editingFeeID !== null;

    const url = isEditing
        ? `/fees/${editingFeeID}`
        : "/fees";

    const method = isEditing ? "PUT" : "POST";

    // Student and programme IDs are needed when creating a record.
    // Existing IDs are not changed during an update.
    if (isEditing) {
        delete fee.studentID;
        delete fee.programID;
    }

    try {
        const response = await fetch(url, {
            method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(fee)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Unable to save fee record.");
        }

        showMessage(result.message);

        resetFeeForm();
        await loadFees(feeSearch.value.trim());

    } catch (error) {
        showMessage(error.message, "error");
    }
});

// Edit an existing fee record
async function editFee(feeID) {
    try {
        const response = await fetch(`/fees/${feeID}`);

        if (!response.ok) {
            throw new Error("Unable to find fee record.");
        }

        const fee = await response.json();

        document.querySelector("#studentID").value = fee.studentID;
        document.querySelector("#programID").value = fee.programID;
        document.querySelector("#courseFee").value = fee.courseFee;
        document.querySelector("#amountPaid").value = fee.amountPaid;

        // Student and programme IDs are not editable during update.
        document.querySelector("#studentID").disabled = true;
        document.querySelector("#programID").disabled = true;

        editingFeeID = feeID;

        feeFormTitle.textContent = "Update Fee Record";
        feeSubmitButton.textContent = "Save Changes";
        feeCancelButton.hidden = false;

        showMessage("");

        document.querySelector(".fees-page").scrollIntoView({
            behavior: "smooth"
        });

    } catch (error) {
        showMessage(error.message, "error");
    }
}

// Record an additional payment
async function addPayment(feeID, balance) {
    const input = prompt(
        `Outstanding balance: ${formatMoney(balance)}\nEnter payment amount:`
    );

    if (input === null) {
        return;
    }

    const paymentAmount = Number(input);

    if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
        showMessage("Enter a valid payment amount.", "error");
        return;
    }

    if (paymentAmount > Number(balance)) {
        showMessage("Payment cannot exceed the outstanding balance.", "error");
        return;
    }

    try {
        const response = await fetch(`/fees/${feeID}/payment`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ paymentAmount })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Payment failed.");
        }

        showMessage(result.message);
        await loadFees(feeSearch.value.trim());

    } catch (error) {
        showMessage(error.message, "error");
    }
}

// Delete a fee record
async function removeFee(feeID) {
    const confirmed = confirm(
        `Are you sure you want to delete fee record ${feeID}?`
    );

    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(`/fees/${feeID}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Unable to delete fee record.");
        }

        showMessage(result.message);
        await loadFees(feeSearch.value.trim());

    } catch (error) {
        showMessage(error.message, "error");
    }
}

// Reset the fee form
function resetFeeForm() {
    feeForm.reset();

    editingFeeID = null;

    document.querySelector("#studentID").disabled = false;
    document.querySelector("#programID").disabled = false;

    feeFormTitle.textContent = "Add New Fee Record";
    feeSubmitButton.textContent = "Add Fee Record";
    feeCancelButton.hidden = true;

    document.querySelector("#amountPaid").value = "0";
}

// Cancel editing
feeCancelButton.addEventListener("click", () => {
    resetFeeForm();
    showMessage("");
});

// Search fee records
feeSearch.addEventListener("input", () => {
    loadFees(feeSearch.value.trim());
});

// Load fee records when the page opens
loadFees();
