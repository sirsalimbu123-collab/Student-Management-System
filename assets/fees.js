
const form = document.getElementById("feeForm");
const tableBody = document.getElementById("feeTableBody");
const message = document.getElementById("feeMessage");

const feeIDInput = document.getElementById("feeID");
const studentIDInput = document.getElementById("studentID");
const programIDInput = document.getElementById("programID");
const courseFeeInput = document.getElementById("courseFee");
const paymentStatusInput = document.getElementById("paymentStatus");
const paymentDateInput = document.getElementById("paymentDate");
const isActiveInput = document.getElementById("isActive");

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// Load all fee records
async function loadFees(search = "") {
    try {
        const response = await fetch(
            `/fees?search=${encodeURIComponent(search)}`
        );

        const fees = await response.json();

        if (!response.ok) {
            throw new Error(fees.error || "Could not load fee records.");
        }

        tableBody.innerHTML = "";

        if (fees.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="10">No fee records found.</td>
                </tr>
            `;
            return;
        }

        fees.forEach(fee => {
            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${escapeHTML(fee.feeID)}</td>
                <td>${escapeHTML(fee.studentID)}</td>
                <td>${escapeHTML(fee.studentName || "Unknown")}</td>
                <td>${escapeHTML(fee.programID ?? "—")}</td>
                <td>${escapeHTML(fee.programName || "Unknown")}</td>
                <td>${escapeHTML(Number(fee.courseFee).toFixed(2))}</td>
                <td>${escapeHTML(fee.paymentStatus)}</td>
                <td>${escapeHTML(fee.paymentDate || "—")}</td>
                <td>${Number(fee.isActive) === 1 ? "Active" : "Inactive"}</td>
                <td>
                    <button type="button" data-edit="${fee.feeID}">
                        Edit
                    </button>
                    <button type="button" data-delete="${fee.feeID}">
                        Delete
                    </button>
                </td>
            `;

            tableBody.appendChild(row);
        });

    } catch (error) {
        message.textContent = error.message;
        message.className = "fee-error";
    }
}

// Clear the form
function clearForm() {
    form.reset();

    feeIDInput.value = "";
    isActiveInput.checked = true;
    paymentDateInput.required = false;

    document.getElementById("saveFeeButton").textContent = "Save Fee";

    message.textContent = "";
}

// Payment date requirement
function updatePaymentDateRequirement() {
    paymentDateInput.required =
        paymentStatusInput.value !== "Unpaid";
}

paymentStatusInput.addEventListener(
    "change",
    updatePaymentDateRequirement
);

// Add or update fee
form.addEventListener("submit", async event => {
    event.preventDefault();

    const feeID = feeIDInput.value;

    const fee = {
        studentID: studentIDInput.value,
        programID: programIDInput.value,
        courseFee: courseFeeInput.value,
        paymentStatus: paymentStatusInput.value,
        paymentDate: paymentDateInput.value,
        isActive: isActiveInput.checked
    };

    try {
        const response = await fetch(
            feeID ? `/fees/${feeID}` : "/fees",
            {
                method: feeID ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(fee)
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Could not save fee record.");
        }

        message.textContent = result.message;
        message.className = "fee-success";

        clearForm();

        await loadFees(
            document.getElementById("feeSearch").value
        );

    } catch (error) {
        message.textContent = error.message;
        message.className = "fee-error";
    }
});

// Edit and delete fee records
tableBody.addEventListener("click", async event => {
    const editButton = event.target.closest("[data-edit]");
    const deleteButton = event.target.closest("[data-delete]");

    // Edit fee
    if (editButton) {
        try {
            const response = await fetch(
                `/fees/${editButton.dataset.edit}`
            );

            const fee = await response.json();

            if (!response.ok) {
                throw new Error(fee.error || "Could not load fee.");
            }

            feeIDInput.value = fee.feeID;
            studentIDInput.value = fee.studentID;
            programIDInput.value = fee.programID ?? "";
            courseFeeInput.value = fee.courseFee;
            paymentStatusInput.value = fee.paymentStatus;
            paymentDateInput.value = fee.paymentDate || "";
            isActiveInput.checked = Number(fee.isActive) === 1;

            updatePaymentDateRequirement();

            document.getElementById("saveFeeButton").textContent =
                "Update Fee";

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });

        } catch (error) {
            message.textContent = error.message;
            message.className = "fee-error";
        }
    }

    // Delete fee
    if (deleteButton) {
        const confirmed = confirm(
            "Are you sure you want to delete this fee record?"
        );

        if (!confirmed) return;

        try {
            const response = await fetch(
                `/fees/${deleteButton.dataset.delete}`,
                { method: "DELETE" }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || "Could not delete fee.");
            }

            message.textContent = result.message;
            message.className = "fee-success";

            await loadFees(
                document.getElementById("feeSearch").value
            );

        } catch (error) {
            message.textContent = error.message;
            message.className = "fee-error";
        }
    }
});

// Cancel editing
document.getElementById("cancelFeeButton").addEventListener(
    "click",
    clearForm
);

// Search fee records
document.getElementById("searchFeeButton").addEventListener(
    "click",
    () => loadFees(document.getElementById("feeSearch").value)
);

document.getElementById("feeSearch").addEventListener(
    "input",
    event => loadFees(event.target.value)
);

// Initial loading
loadFees();
updatePaymentDateRequirement();
