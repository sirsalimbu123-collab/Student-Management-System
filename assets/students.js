
const studentForm = document.querySelector("#studentForm");
const studentTableBody = document.querySelector("#studentTableBody");
const searchInput = document.querySelector("#searchInput");
const formTitle = document.querySelector("#formTitle");
const submitButton = document.querySelector("#submitButton");
const cancelButton = document.querySelector("#cancelButton");
const formMessage = document.querySelector("#formMessage");
const recordCount = document.querySelector("#recordCount");

let editingStudentID = null;

// Load students from the database
async function loadStudents(search = "") {
    try {
        const url = search
            ? `/students?search=${encodeURIComponent(search)}`
            : "/students";

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Unable to load students.");
        }

        const students = await response.json();

        displayStudents(students);

    } catch (error) {
        studentTableBody.innerHTML = "";

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 7;
        cell.textContent = error.message;

        row.appendChild(cell);
        studentTableBody.appendChild(row);

        recordCount.textContent = "Unable to load records.";
    }
}

// Display student records in the table
function displayStudents(students) {
    studentTableBody.innerHTML = "";

    recordCount.textContent =
        `Total student records: ${students.length}`;

    if (students.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 7;
        cell.textContent = "No students found.";

        row.appendChild(cell);
        studentTableBody.appendChild(row);

        return;
    }

    students.forEach(student => {
        const row = document.createElement("tr");

        const values = [
            student.studentID,
            student.name,
            student.phone,
            student.email,
            student.programName || student.programID || "Not assigned",
            student.country
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        // Actions column
        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-button";

        editButton.addEventListener("click", () => {
            editStudent(student.studentID);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-button";

        deleteButton.addEventListener("click", () => {
            removeStudent(student.studentID);
        });

        actionCell.append(editButton, deleteButton);
        row.appendChild(actionCell);

        studentTableBody.appendChild(row);
    });
}

// Add or update a student
studentForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(studentForm);

    const student = {
        name: formData.get("name").trim(),
        phone: formData.get("phone").trim(),
        email: formData.get("email").trim(),
        country: formData.get("country").trim(),
        programID: formData.get("programID") || null
    };

    const isEditing = editingStudentID !== null;

    const url = isEditing
        ? `/students/${editingStudentID}`
        : "/students";

    const method = isEditing ? "PUT" : "POST";

    try {
        const response = await fetch(url, {
            method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(student)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Something went wrong.");
        }

        formMessage.textContent = result.message;
        formMessage.className = "success-message";

        resetForm();
        await loadStudents(searchInput.value.trim());

    } catch (error) {
        formMessage.textContent = error.message;
        formMessage.className = "error-message";
    }
});

// Load student details into the form for editing
async function editStudent(studentID) {
    try {
        const response = await fetch(`/students/${studentID}`);

        if (!response.ok) {
            throw new Error("Unable to find this student.");
        }

        const student = await response.json();

        document.querySelector("#name").value = student.name;
        document.querySelector("#phone").value = student.phone;
        document.querySelector("#email").value = student.email;
        document.querySelector("#country").value = student.country;
        document.querySelector("#programID").value =
            student.programID ?? "";

        editingStudentID = studentID;

        formTitle.textContent = "Update Student";
        submitButton.textContent = "Save Changes";
        cancelButton.hidden = false;

        formMessage.textContent = "";

        document.querySelector(".students-page").scrollIntoView({
            behavior: "smooth"
        });

    } catch (error) {
        alert(error.message);
    }
}

// Delete a student
async function removeStudent(studentID) {
    const confirmed = confirm(
        `Are you sure you want to delete student ID ${studentID}?`
    );

    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(`/students/${studentID}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Unable to delete student.");
        }

        formMessage.textContent = result.message;
        formMessage.className = "success-message";

        await loadStudents(searchInput.value.trim());

    } catch (error) {
        formMessage.textContent = error.message;
        formMessage.className = "error-message";
    }
}

// Reset the form after adding, updating or cancelling
function resetForm() {
    studentForm.reset();

    editingStudentID = null;

    formTitle.textContent = "Add New Student";
    submitButton.textContent = "Add Student";
    cancelButton.hidden = true;
}

// Cancel editing
cancelButton.addEventListener("click", () => {
    resetForm();
    formMessage.textContent = "";
});

// Search students
searchInput.addEventListener("input", () => {
    loadStudents(searchInput.value.trim());
});

// Load records when the page opens
loadStudents();
