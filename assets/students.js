const studentForm = document.getElementById("studentForm");
const studentIDInput = document.getElementById("studentID");
const fullNameInput = document.getElementById("fullName");
const dateOfBirthInput = document.getElementById("dateOfBirth");
const emailInput = document.getElementById("email");
const phoneNumberInput = document.getElementById("phoneNumber");
const programIDInput = document.getElementById("programID");
const isActiveInput = document.getElementById("isActive");

const studentsTableBody = document.getElementById("studentsTableBody");
const studentSearch = document.getElementById("studentSearch");
const studentMessage = document.getElementById("studentMessage");
const saveStudentButton = document.getElementById("saveStudentButton");
const cancelStudentEdit = document.getElementById("cancelStudentEdit");

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function showMessage(message, isError = false) {
    studentMessage.textContent = message;
    studentMessage.style.color = isError ? "red" : "green";
}

async function loadStudents(search = "") {
    try {
        const url = search
            ? `/students?search=${encodeURIComponent(search)}`
            : "/students";

        const response = await fetch(url);
        const students = await response.json();

        if (!response.ok) {
            throw new Error(students.error || "Could not load students.");
        }

        if (students.length === 0) {
            studentsTableBody.innerHTML = `
                <tr><td colspan="9">No student records found.</td></tr>
            `;
            return;
        }

        studentsTableBody.innerHTML = students.map(student => `
            <tr>
                <td>${student.studentID}</td>
                <td>${escapeHTML(student.fullName)}</td>
                <td>${escapeHTML(student.dateOfBirth)}</td>
                <td>${escapeHTML(student.email)}</td>
                <td>${escapeHTML(student.phoneNumber)}</td>
                <td>${student.programID}</td>
                <td>${escapeHTML(student.programName || "Not available")}</td>
                <td>${student.isActive ? "Yes" : "No"}</td>
                <td>
                    <button
                        type="button"
                        class="edit-student"
                        data-id="${student.studentID}"
                    >Edit</button>

                    <button
                        type="button"
                        class="delete-student"
                        data-id="${student.studentID}"
                    >Delete</button>
                </td>
            </tr>
        `).join("");
    } catch (error) {
        showMessage(error.message, true);
    }
}

function resetStudentForm() {
    studentForm.reset();
    studentIDInput.value = "";
    isActiveInput.checked = true;
    saveStudentButton.textContent = "Add Student";
    cancelStudentEdit.hidden = true;
}

studentForm.addEventListener("submit", async event => {
    event.preventDefault();

    const id = studentIDInput.value;

    const student = {
        fullName: fullNameInput.value.trim(),
        dateOfBirth: dateOfBirthInput.value,
        email: emailInput.value.trim(),
        phoneNumber: phoneNumberInput.value.trim(),
        programID: Number(programIDInput.value),
        isActive: isActiveInput.checked
    };

    try {
        const response = await fetch(
            id ? `/students/${id}` : "/students",
            {
                method: id ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(student)
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Could not save student.");
        }

        showMessage(result.message);
        resetStudentForm();
        await loadStudents(studentSearch.value);
    } catch (error) {
        showMessage(error.message, true);
    }
});

studentsTableBody.addEventListener("click", async event => {
    const editButton = event.target.closest(".edit-student");
    const deleteButton = event.target.closest(".delete-student");

    if (editButton) {
        try {
            const response = await fetch(`/students/${editButton.dataset.id}`);
            const student = await response.json();

            if (!response.ok) {
                throw new Error(student.error || "Could not load student.");
            }

            studentIDInput.value = student.studentID;
            fullNameInput.value = student.fullName;
            dateOfBirthInput.value = student.dateOfBirth;
            emailInput.value = student.email;
            phoneNumberInput.value = student.phoneNumber;
            programIDInput.value = student.programID;
            isActiveInput.checked = Boolean(student.isActive);

            saveStudentButton.textContent = "Update Student";
            cancelStudentEdit.hidden = false;

            studentForm.scrollIntoView({ behavior: "smooth" });
        } catch (error) {
            showMessage(error.message, true);
        }
    }

    if (deleteButton) {
        const id = deleteButton.dataset.id;

        if (!confirm("Are you sure you want to delete this student?")) {
            return;
        }

        try {
            const response = await fetch(`/students/${id}`, {
                method: "DELETE"
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || "Could not delete student.");
            }

            showMessage(result.message);
            await loadStudents(studentSearch.value);
        } catch (error) {
            showMessage(error.message, true);
        }
    }
});

cancelStudentEdit.addEventListener("click", resetStudentForm);

studentSearch.addEventListener("input", () => {
    loadStudents(studentSearch.value.trim());
});

loadStudents();