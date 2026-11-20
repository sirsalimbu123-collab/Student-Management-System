
const form = document.getElementById("programmeForm");
const tableBody = document.getElementById("programmeTableBody");
const message = document.getElementById("programmeMessage");

const programIDInput = document.getElementById("programID");
const programNameInput = document.getElementById("programName");
const descriptionInput = document.getElementById("description");
const durationInput = document.getElementById("duration");
const startDateInput = document.getElementById("startDate");
const isActiveInput = document.getElementById("isActive");
const programLevelInput = document.getElementById("programLevel");

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// Load programmes
async function loadProgrammes(search = "") {
    try {
        const response = await fetch(
            `/programmes?search=${encodeURIComponent(search)}`
        );

        const programmes = await response.json();

        if (!response.ok) {
            throw new Error(
                programmes.error || "Could not load programmes."
            );
        }

        tableBody.innerHTML = "";

        if (programmes.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="9">No programmes found.</td>
                </tr>
            `;
            return;
        }

        programmes.forEach(programme => {
            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${escapeHTML(programme.programID)}</td>
                <td>${escapeHTML(programme.programName)}</td>
                <td>${escapeHTML(programme.description)}</td>
                <td>${escapeHTML(programme.duration)}</td>
                <td>${escapeHTML(programme.startDate || "—")}</td>
                <td>
                    ${Number(programme.isActive) === 1
                        ? "Active"
                        : "Inactive"}
                </td>
                <td>${escapeHTML(programme.programLevel)}</td>
                <td>${escapeHTML(programme.associatedStudentIDs)}</td>
                <td>
                    <button
                        type="button"
                        data-edit="${escapeHTML(programme.programID)}"
                    >Edit</button>

                    <button
                        type="button"
                        data-delete="${escapeHTML(programme.programID)}"
                    >Delete</button>
                </td>
            `;

            tableBody.appendChild(row);
        });

    } catch (error) {
        message.textContent = error.message;
        message.className = "programme-error";
    }
}

// Clear form
function clearProgrammeForm() {
    form.reset();

    programIDInput.value = "";
    isActiveInput.checked = true;

    document.getElementById("saveProgrammeButton").textContent =
        "Save Programme";

    message.textContent = "";
}

// Add or update programme
form.addEventListener("submit", async event => {
    event.preventDefault();

    const programID = programIDInput.value;

    const programme = {
        programName: programNameInput.value.trim(),
        description: descriptionInput.value.trim(),
        duration: durationInput.value.trim(),
        startDate: startDateInput.value,
        isActive: isActiveInput.checked,
        programLevel: programLevelInput.value
    };

    try {
        const response = await fetch(
            programID
                ? `/programmes/${programID}`
                : "/programmes",
            {
                method: programID ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(programme)
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.error || "Could not save programme."
            );
        }

        message.textContent = result.message;
        message.className = "programme-success";

        clearProgrammeForm();

        await loadProgrammes(
            document.getElementById("programmeSearch").value
        );

    } catch (error) {
        message.textContent = error.message;
        message.className = "programme-error";
    }
});

// Edit and delete programmes
tableBody.addEventListener("click", async event => {
    const editButton = event.target.closest("[data-edit]");
    const deleteButton = event.target.closest("[data-delete]");

    // Edit programme
    if (editButton) {
        try {
            const response = await fetch(
                `/programmes/${editButton.dataset.edit}`
            );

            const programme = await response.json();

            if (!response.ok) {
                throw new Error(
                    programme.error || "Could not load programme."
                );
            }

            programIDInput.value = programme.programID;
            programNameInput.value = programme.programName;
            descriptionInput.value = programme.description || "";
            durationInput.value = programme.duration;
            startDateInput.value = programme.startDate || "";
            isActiveInput.checked =
                Number(programme.isActive) === 1;
            programLevelInput.value = programme.programLevel;

            document.getElementById("saveProgrammeButton").textContent =
                "Update Programme";

            message.textContent = "";

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });

        } catch (error) {
            message.textContent = error.message;
            message.className = "programme-error";
        }
    }

    // Delete programme
    if (deleteButton) {
        const confirmed = confirm(
            "Are you sure you want to delete this programme?"
        );

        if (!confirmed) return;

        try {
            const response = await fetch(
                `/programmes/${deleteButton.dataset.delete}`,
                { method: "DELETE" }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.error || "Could not delete programme."
                );
            }

            message.textContent = result.message;
            message.className = "programme-success";

            await loadProgrammes(
                document.getElementById("programmeSearch").value
            );

        } catch (error) {
            message.textContent = error.message;
            message.className = "programme-error";
        }
    }
});

// Search programmes
document.getElementById("searchProgrammeButton").addEventListener(
    "click",
    () => loadProgrammes(
        document.getElementById("programmeSearch").value
    )
);

document.getElementById("programmeSearch").addEventListener(
    "input",
    event => loadProgrammes(event.target.value)
);

// Clear form
document.getElementById("clearProgrammeButton").addEventListener(
    "click",
    clearProgrammeForm
);

// Initial load
loadProgrammes();
