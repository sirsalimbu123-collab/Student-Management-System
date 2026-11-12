
document.addEventListener("DOMContentLoaded", () => {

    // Get HTML elements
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

    // Check required elements
    const elements = {
        studentForm,
        studentIDInput,
        fullNameInput,
        dateOfBirthInput,
        emailInput,
        phoneNumberInput,
        programIDInput,
        isActiveInput,
        studentsTableBody,
        studentSearch,
        studentMessage,
        saveStudentButton,
        cancelStudentEdit
    };

    for (const [name, element] of Object.entries(elements)) {
        if (!element) {
            console.error(`Missing HTML element: ${name}`);
            return;
        }
    }

    // Safely read JSON responses
    async function readResponse(response) {
        const text = await response.text();

        try {
            return JSON.parse(text);
        } catch {
            console.error("Server response:", text);
            throw new Error(
                `Server returned an invalid response (${response.status}). Check the Deno terminal.`
            );
        }
    }

    // Escape HTML
    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);
    }

    // Show message
    function showMessage(message, isError = false) {
        studentMessage.textContent = message;
        studentMessage.style.color = isError ? "red" : "green";
    }

    // Load students
    async function loadStudents(search = "") {
        try {
            const url = search
                ? `/students?search=${encodeURIComponent(search)}`
                : "/students";

            const response = await fetch(url);
            const students = await readResponse(response);

            if (!response.ok) {
                throw new Error(students.error || "Could not load students.");
            }

            if (!Array.isArray(students)) {
                throw new Error("Invalid student data received.");
            }

            if (students.length === 0) {
                studentsTableBody.innerHTML = `
                    <tr>
                        <td colspan="9">No student records found.</td>
                    </tr>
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
                    <td>${student.programID ?? ""}</td>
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
            console.error("Load students error:", error);
        }
    }

    // Reset form
    function resetStudentForm() {
        studentForm.reset();
        studentIDInput.value = "";
        isActiveInput.checked = true;
        saveStudentButton.textContent = "Add Student";
        cancelStudentEdit.hidden = true;
    }

    // Add or update student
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

            const result = await readResponse(response);

            if (!response.ok) {
                throw new Error(result.error || "Could not save student.");
            }

            showMessage(result.message);
            resetStudentForm();
            await loadStudents(studentSearch.value.trim());

        } catch (error) {
            showMessage(error.message, true);
            console.error("Save student error:", error);
        }
    });

    // Edit and delete student
    studentsTableBody.addEventListener("click", async event => {

        const editButton = event.target.closest(".edit-student");
        const deleteButton = event.target.closest(".delete-student");

        // Edit
        if (editButton) {
            try {
                const response = await fetch(
                    `/students/${editButton.dataset.id}`
                );

                const student = await readResponse(response);

                if (!response.ok) {
                    throw new Error(student.error || "Could not load student.");
                }

                studentIDInput.value = student.studentID;
                fullNameInput.value = student.fullName;
                dateOfBirthInput.value = student.dateOfBirth;
                emailInput.value = student.email;
                phoneNumberInput.value = student.phoneNumber;
                programIDInput.value = student.programID ?? "";
                isActiveInput.checked = Boolean(student.isActive);

                saveStudentButton.textContent = "Update Student";
                cancelStudentEdit.hidden = false;

                studentForm.scrollIntoView({ behavior: "smooth" });

            } catch (error) {
                showMessage(error.message, true);
                console.error("Edit student error:", error);
            }
        }

        // Delete
        if (deleteButton) {
            const id = deleteButton.dataset.id;

            if (!confirm("Are you sure you want to delete this student?")) {
                return;
            }

            try {
                const response = await fetch(`/students/${id}`, {
                    method: "DELETE"
                });

                const result = await readResponse(response);

                if (!response.ok) {
                    throw new Error(result.error || "Could not delete student.");
                }

                showMessage(result.message);
                await loadStudents(studentSearch.value.trim());

            } catch (error) {
                showMessage(error.message, true);
                console.error("Delete student error:", error);
            }
        }
    });

    // Cancel editing
    cancelStudentEdit.addEventListener("click", resetStudentForm);

    // Search
    studentSearch.addEventListener("input", () => {
        loadStudents(studentSearch.value.trim());
    });

    // Initial load
    loadStudents();

});
