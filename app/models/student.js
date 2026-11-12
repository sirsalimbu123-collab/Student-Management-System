
import { db } from "../db.js";

// Add a new student
export function addStudent(student) {
    const query = db.prepare(`
        INSERT INTO students
        (name, phone, email, programID, country)
        VALUES (?, ?, ?, ?, ?)
    `);

    return query.run(
        student.name,
        student.phone,
        student.email,
        student.programID || null,
        student.country
    );
}

// Get all students
export function getAllStudents() {
    const query = db.prepare(`
        SELECT
            students.studentID,
            students.name,
            students.phone,
            students.email,
            students.programID,
            programmes.programName,
            students.country
        FROM students
        LEFT JOIN programmes
        ON students.programID = programmes.programID
        ORDER BY students.studentID DESC
    `);

    return query.all();
}

// Get one student using ID
export function getStudentById(studentID) {
    const query = db.prepare(`
        SELECT *
        FROM students
        WHERE studentID = ?
    `);

    return query.get(studentID);
}

// Search students by ID, name or email
export function searchStudents(searchTerm) {
    const query = db.prepare(`
        SELECT
            students.studentID,
            students.name,
            students.phone,
            students.email,
            students.programID,
            programmes.programName,
            students.country
        FROM students
        LEFT JOIN programmes
        ON students.programID = programmes.programID
        WHERE
            CAST(students.studentID AS TEXT) LIKE ?
            OR students.name LIKE ?
            OR students.email LIKE ?
        ORDER BY students.studentID DESC
    `);

    const search = `%${searchTerm}%`;

    return query.all(search, search, search);
}

// Update student information
export function updateStudent(studentID, student) {
    const query = db.prepare(`
        UPDATE students
        SET
            name = ?,
            phone = ?,
            email = ?,
            programID = ?,
            country = ?
        WHERE studentID = ?
    `);

    return query.run(
        student.name,
        student.phone,
        student.email,
        student.programID || null,
        student.country,
        studentID
    );
}

// Delete a student
export function deleteStudent(studentID) {
    const query = db.prepare(`
        DELETE FROM students
        WHERE studentID = ?
    `);

    return query.run(studentID);
}
