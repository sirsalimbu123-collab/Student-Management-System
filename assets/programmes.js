const programmeForm = document.getElementById("programmeForm");
const programNameInput = document.getElementById("programName");
const descriptionInput = document.getElementById("description");

const programmeTableBody = document.getElementById("programmeTableBody");
const programmeSearch = document.getElementById("programmeSearch");
const programmeMessage = document.getElementById("programmeMessage");
const programmeCount = document.getElementById("programmeCount");

const programmeFormTitle = document.getElementById("programmeFormTitle");
const programmeSubmitButton = document.getElementById("programmeSubmitButton");
const programmeCancelButton = document.getElementById("programmeCancelButton");

let editingProgrammeID = null;

// Show messages
function showMessage(message, isError = false) {
    programmeMessage.textContent = message;

    programmeMessage.className = isError
        ? "programme-error-message"
        : "programme-success-message";
}

// Reset the form
function resetProgrammeForm() {
    programmeForm.reset();

    editingProgrammeID = null;

    programmeFormTitle.textContent = "Add New Programme";
    programmeSubmitButton.textContent = "Add Programme";
    programmeCancelButton.hidden = true;
}

// Load programmes from the database
async function loadProgrammes(search = "") {
    try {
        const url = search
            ? `/programmes?search=${encodeURIComponent(search)}`
            : "/programmes";

        const response = await fetch(url);
        const programmes = await response.json();

        if (!response.ok) {
            throw new Error(programmes.error || "Unable to load programmes.");
        }

        displayProgrammes(programmes);

    } catch (error) {
        programmeTableBody.innerHTML = `
            <tr>
                <td colspan="4">Error loading programmes.</td>
            </tr>
        `;

        programmeCount.textContent = "";
        showMessage(error.message, true);
    }
}

// Display programmes in the table
function displayProgrammes(programmes) {
    programmeTableBody.replaceChildren();

    programmeCount.textContent =
        `Total programmes: ${programmes.length}`;

    if (programmes.length === 0) {
        programmeTableBody.innerHTML = `
            <tr>
                <td colspan="4">No programmes found.</td>
            </tr>
        `;
        return;
    }

    programmes.forEach(programme => {
        const row = document.createElement("tr");

        const idCell = document.createElement("td");
        idCell.textContent = programme.programID;

        const nameCell = document.createElement("td");
        nameCell.textContent = programme.programName;

        const descriptionCell = document.createElement("td");
        descriptionCell.textContent = programme.description || "-";

        const actionsCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "programme-edit-button";

        editButton.addEventListener("click", () => {
            editProgramme(programme.programID);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "programme-delete-button";

        deleteButton.addEventListener("click", () => {
            removeProgramme(programme.programID);
        });

        actionsCell.append(editButton, deleteButton);

        row.append(
            idCell,
            nameCell,
            descriptionCell,
            actionsCell
        );

        programmeTableBody.appendChild(row);
    });
}

// Add or update a programme
programmeForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const programme = {
        programName: programNameInput.value.trim(),
        description: descriptionInput.value.trim()
    };

    if (!programme.programName) {
        showMessage("Programme name is required.", true);
        return;
    }

    const isEditing = editingProgrammeID !== null;

    const url = isEditing
        ? `/programmes/${editingProgrammeID}`
        : "/programmes";

    const method = isEditing ? "PUT" : "POST";

    try {
        const response = await fetch(url, {
            method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(programme)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Unable to save programme.");
        }

        showMessage(result.message);

        resetProgrammeForm();
        await loadProgrammes(programmeSearch.value.trim());

    } catch (error) {
        showMessage(error.message, true);
    }
});

// Load one programme into the form for editing
async function editProgramme(programID) {
    try {
        const response = await fetch(`/programmes/${programID}`);
        const programme = await response.json();

        if (!response.ok) {
            throw new Error(programme.error || "Programme not found.");
        }

        editingProgrammeID = programmeID;

        programNameInput.value = programme.programName;
        descriptionInput.value = programme.description || "";

        programmeFormTitle.textContent = "Update Programme";
        programmeSubmitButton.textContent = "Save Changes";
        programmeCancelButton.hidden = false;

        showMessage("You are editing programme ID " + programID + ".");

        programmeForm.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    } catch (error) {
        showMessage(error.message, true);
    }
}

// Delete a programme
async function removeProgramme(programID) {
    const confirmed = confirm(
        `Are you sure you want to delete programme ID ${programID}?`
    );

    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(`/programmes/${programID}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Unable to delete programme.");
        }

        if (editingProgrammeID === programID) {
            resetProgrammeForm();
        }

        showMessage(result.message);
        await loadProgrammes(programmeSearch.value.trim());

    } catch (error) {
        showMessage(error.message, true);
    }
}

// Search programmes
programmeSearch.addEventListener("input", function() {
    loadProgrammes(this.value.trim());
});

// Cancel update
programmeCancelButton.addEventListener("click", function() {
    resetProgrammeForm();
    showMessage("Update cancelled.");
});

// Load programmes when page opens
loadProgrammes();