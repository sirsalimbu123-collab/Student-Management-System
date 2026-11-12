
import {
    getAllStudents,
    getStudentById,
    searchStudents,
    addStudent,
    updateStudent,
    deleteStudent,
    programmeExists
} from "../models/student.js";

function jsonResponse(data, status = 200) {
    return Response.json(data, { status });
}

// Validate student details
function validateStudent(data) {
    const fullName = String(data.fullName ?? "").trim();
    const dateOfBirth = String(data.dateOfBirth ?? "").trim();
    const email = String(data.email ?? "").trim();
    const phoneNumber = String(data.phoneNumber ?? "").trim();
    const programID = Number(data.programID);
    const isActive = data.isActive;

    if (!fullName || !dateOfBirth || !email || !phoneNumber) {
        return { error: "Please complete all required fields." };
    }

    // Validate date
    const datePattern = /^\d{4}-\d{2}-\d{2}$/;

    if (!datePattern.test(dateOfBirth)) {
        return { error: "Enter a valid date of birth." };
    }

   const [year, month, day] = dateOfBirth.split("-").map(Number);

const date = new Date(year, month - 1, day);

if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
) {
    return { error: "Enter a real calendar date." };
}

    if (date > new Date()) {
        return { error: "Date of birth cannot be in the future." };
    }

    // Validate email
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return { error: "Enter a valid email address." };
    }

    // Validate phone number
    if (phoneNumber.length < 5) {
        return { error: "Enter a valid phone number." };
    }

    // Validate programme ID
    if (!Number.isInteger(programID) || programID <= 0) {
        return { error: "Enter a valid Programme ID." };
    }

    if (typeof isActive !== "boolean") {
        return { error: "Please select the student status." };
    }

    return {
        student: {
            fullName,
            dateOfBirth,
            email,
            phoneNumber,
            programID,
            isActive
        }
    };
}

function handleDatabaseError(error) {
    console.error("Student Management Error:", error);

    if (String(error.message).includes("UNIQUE constraint failed")) {
        return jsonResponse({
            error: "This email address is already registered."
        }, 409);
    }

    if (String(error.message).includes("FOREIGN KEY constraint failed")) {
        return jsonResponse({
            error: "The selected Programme ID does not exist or cannot be used."
        }, 400);
    }

    return jsonResponse({
        error: "A database error occurred. Check the Deno terminal."
    }, 500);
}

export default async function studentController(request) {
    const url = new URL(request.url);
    const pathname = url.pathname;
    const method = request.method;

    try {
        // GET all students or search
        if (method === "GET" && pathname === "/students") {
            const search = url.searchParams.get("search") || "";

            const students = search.trim()
                ? searchStudents(search.trim())
                : getAllStudents();

            return jsonResponse(students);
        }

        // GET one student
        if (method === "GET" && /^\/students\/\d+$/.test(pathname)) {
            const id = Number(pathname.split("/")[2]);
            const student = getStudentById(id);

            if (!student) {
                return jsonResponse({
                    error: "Student not found."
                }, 404);
            }

            return jsonResponse(student);
        }

        // ADD student
        if (method === "POST" && pathname === "/students") {
            const data = await request.json();
            const result = validateStudent(data);

            if (result.error) {
                return jsonResponse({ error: result.error }, 400);
            }

            if (!programmeExists(result.student.programID)) {
                return jsonResponse({
                    error: "This Programme ID does not exist. Check Programme Management."
                }, 400);
            }

            const studentID = addStudent(result.student);

            return jsonResponse({
                message: "Student added successfully.",
                studentID
            }, 201);
        }

        // UPDATE student
        if (method === "PUT" && /^\/students\/\d+$/.test(pathname)) {
            const id = Number(pathname.split("/")[2]);

            if (!getStudentById(id)) {
                return jsonResponse({
                    error: "Student not found."
                }, 404);
            }

            const data = await request.json();
            const result = validateStudent(data);

            if (result.error) {
                return jsonResponse({ error: result.error }, 400);
            }

            if (!programmeExists(result.student.programID)) {
                return jsonResponse({
                    error: "This Programme ID does not exist. Check Programme Management."
                }, 400);
            }

            updateStudent(id, result.student);

            return jsonResponse({
                message: "Student updated successfully."
            });
        }

        // DELETE student
        if (method === "DELETE" && /^\/students\/\d+$/.test(pathname)) {
            const id = Number(pathname.split("/")[2]);

            if (!getStudentById(id)) {
                return jsonResponse({
                    error: "Student not found."
                }, 404);
            }

            deleteStudent(id);

            return jsonResponse({
                message: "Student deleted successfully."
            });
        }

        return jsonResponse({
            error: "Student route not found."
        }, 404);

    } catch (error) {
        if (error instanceof SyntaxError) {
            return jsonResponse({
                error: "Invalid JSON request."
            }, 400);
        }

        return handleDatabaseError(error);
    }
}
