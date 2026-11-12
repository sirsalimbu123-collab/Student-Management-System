import {
    getAllStudents,
    getStudentById,
    searchStudents,
    addStudent,
    updateStudent,
    deleteStudent
} from "../models/student.js";

function json(data, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: { "Content-Type": "application/json" }
    });
}

function validateStudent(data) {
    const fullName = String(data.fullName ?? "").trim();
    const dateOfBirth = String(data.dateOfBirth ?? "").trim();
    const email = String(data.email ?? "").trim();
    const phoneNumber = String(data.phoneNumber ?? "").trim();
    const programID = Number(data.programID);
    const isActive = data.isActive === true ||
        data.isActive === 1 ||
        data.isActive === "1" ||
        data.isActive === "true";

    if (!fullName || !dateOfBirth || !email || !phoneNumber) {
        return { error: "All student fields are required." };
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth)) {
        return { error: "Date of birth must use YYYY-MM-DD format." };
    }

    const parsedDate = new Date(`${dateOfBirth}T00:00:00`);
    if (
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== dateOfBirth
    ) {
        return { error: "Please enter a valid date of birth." };
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return { error: "Please enter a valid email address." };
    }

    if (!Number.isInteger(programID) || programID <= 0) {
        return { error: "Please enter a valid Programme ID." };
    }

    return {
        student: {
            fullName,
            dateOfBirth,
            email,
            phoneNumber,
            programID,
            isActive: isActive ? 1 : 0
        }
    };
}

export default async function studentController(request) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;

    try {
        // GET /students
        if (method === "GET" && path === "/students") {
            const search = url.searchParams.get("search");

            return json(
                search ? searchStudents(search) : getAllStudents()
            );
        }

        // GET /students/:id
        if (method === "GET" && /^\/students\/\d+$/.test(path)) {
            const id = Number(path.split("/")[2]);
            const student = getStudentById(id);

            if (!student) {
                return json({ error: "Student not found." }, 404);
            }

            return json(student);
        }

        // POST /students
        if (method === "POST" && path === "/students") {
            const data = await request.json();
            const validation = validateStudent(data);

            if (validation.error) {
                return json({ error: validation.error }, 400);
            }

            const studentID = addStudent(validation.student);

            return json({
                message: "Student added successfully.",
                studentID
            }, 201);
        }

        // PUT /students/:id
        if (method === "PUT" && /^\/students\/\d+$/.test(path)) {
            const id = Number(path.split("/")[2]);

            if (!getStudentById(id)) {
                return json({ error: "Student not found." }, 404);
            }

            const data = await request.json();
            const validation = validateStudent(data);

            if (validation.error) {
                return json({ error: validation.error }, 400);
            }

            updateStudent(id, validation.student);

            return json({ message: "Student updated successfully." });
        }

        // DELETE /students/:id
        if (method === "DELETE" && /^\/students\/\d+$/.test(path)) {
            const id = Number(path.split("/")[2]);

            if (!getStudentById(id)) {
                return json({ error: "Student not found." }, 404);
            }

            deleteStudent(id);

            return json({ message: "Student deleted successfully." });
        }

        return json({ error: "Student route not found." }, 404);
    } catch (error) {
        if (
            String(error.message).includes("UNIQUE constraint failed")
        ) {
            return json({ error: "This email address is already registered." }, 409);
        }

        if (
            String(error.message).includes("FOREIGN KEY constraint failed")
        ) {
            return json({ error: "The Programme ID does not exist or is in use." }, 400);
        }

        console.error("Student controller error:", error);

        return json({ error: "An error occurred while processing the student request." }, 500);
    }
}