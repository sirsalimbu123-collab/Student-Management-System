
import {
    addStudent,
    getAllStudents,
    getStudentById,
    searchStudents,
    updateStudent,
    deleteStudent
} from "../models/student.js";

// Send JSON responses
function jsonResponse(data, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: {
            "content-type": "application/json"
        }
    });
}

// Handle student requests
export default async function studentController({ request }) {
    const url = new URL(request.url);
    const method = request.method;

    // GET /students
    // GET /students?search=Alex
    if (method === "GET" && url.pathname === "/students") {
        const search = url.searchParams.get("search");

        if (search) {
            return jsonResponse(searchStudents(search));
        }

        return jsonResponse(getAllStudents());
    }

    // GET /students/1
    if (method === "GET" && /^\/students\/\d+$/.test(url.pathname)) {
        const studentID = Number(url.pathname.split("/")[2]);
        const student = getStudentById(studentID);

        if (!student) {
            return jsonResponse(
                { error: "Student not found." },
                404
            );
        }

        return jsonResponse(student);
    }

    // POST /students
    if (method === "POST" && url.pathname === "/students") {
        let student;

        try {
            student = await request.json();
        } catch {
            return jsonResponse(
                { error: "Invalid JSON data." },
                400
            );
        }

        const { name, phone, email, programID, country } = student;

        if (
            typeof name !== "string" ||
            !name.trim() ||
            typeof phone !== "string" ||
            !phone.trim() ||
            typeof email !== "string" ||
            !email.trim() ||
            typeof country !== "string" ||
            !country.trim()
        ) {
            return jsonResponse(
                { error: "Name, phone, email and country are required." },
                400
            );
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            return jsonResponse(
                { error: "Please enter a valid email address." },
                400
            );
        }

        let validProgramID = null;

        if (programID !== undefined && programID !== null && programID !== "") {
            validProgramID = Number(programID);

            if (!Number.isInteger(validProgramID) || validProgramID <= 0) {
                return jsonResponse(
                    { error: "Invalid programme ID." },
                    400
                );
            }
        }

        try {
            const result = addStudent({
                name: name.trim(),
                phone: phone.trim(),
                email: email.trim(),
                programID: validProgramID,
                country: country.trim()
            });

            return jsonResponse(
                {
                    message: "Student added successfully.",
                    studentID: Number(result.lastInsertRowid)
                },
                201
            );
        } catch (error) {
            if (error.message.includes("UNIQUE")) {
                return jsonResponse(
                    { error: "This email address is already registered." },
                    409
                );
            }

            if (error.message.includes("FOREIGN KEY")) {
                return jsonResponse(
                    { error: "The selected programme does not exist." },
                    400
                );
            }

            console.error(error);
            return jsonResponse(
                { error: "Unable to add student." },
                500
            );
        }
    }

    // PUT /students/1
    if (method === "PUT" && /^\/students\/\d+$/.test(url.pathname)) {
        const studentID = Number(url.pathname.split("/")[2]);

        if (!getStudentById(studentID)) {
            return jsonResponse(
                { error: "Student not found." },
                404
            );
        }

        let student;

        try {
            student = await request.json();
        } catch {
            return jsonResponse(
                { error: "Invalid JSON data." },
                400
            );
        }

        const { name, phone, email, programID, country } = student;

        if (
            typeof name !== "string" || !name.trim() ||
            typeof phone !== "string" || !phone.trim() ||
            typeof email !== "string" || !email.trim() ||
            typeof country !== "string" || !country.trim()
        ) {
            return jsonResponse(
                { error: "All student fields are required." },
                400
            );
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            return jsonResponse(
                { error: "Please enter a valid email address." },
                400
            );
        }

        let validProgramID = null;

        if (programID !== undefined && programID !== null && programID !== "") {
            validProgramID = Number(programID);

            if (!Number.isInteger(validProgramID) || validProgramID <= 0) {
                return jsonResponse(
                    { error: "Invalid programme ID." },
                    400
                );
            }
        }

        try {
            updateStudent(studentID, {
                name: name.trim(),
                phone: phone.trim(),
                email: email.trim(),
                programID: validProgramID,
                country: country.trim()
            });

            return jsonResponse({
                message: "Student updated successfully."
            });
        } catch (error) {
            if (error.message.includes("UNIQUE")) {
                return jsonResponse(
                    { error: "This email address is already registered." },
                    409
                );
            }

            if (error.message.includes("FOREIGN KEY")) {
                return jsonResponse(
                    { error: "The selected programme does not exist." },
                    400
                );
            }

            console.error(error);
            return jsonResponse(
                { error: "Unable to update student." },
                500
            );
        }
    }

    // DELETE /students/1
    if (method === "DELETE" && /^\/students\/\d+$/.test(url.pathname)) {
        const studentID = Number(url.pathname.split("/")[2]);

        if (!getStudentById(studentID)) {
            return jsonResponse(
                { error: "Student not found." },
                404
            );
        }

        try {
            deleteStudent(studentID);

            return jsonResponse({
                message: "Student deleted successfully."
            });
        } catch (error) {
            if (error.message.includes("FOREIGN KEY")) {
                return jsonResponse(
                    { error: "This student has fee records and cannot be deleted." },
                    409
                );
            }

            console.error(error);
            return jsonResponse(
                { error: "Unable to delete student." },
                500
            );
        }
    }

    return jsonResponse(
        { error: "Student route not found." },
        404
    );
}
