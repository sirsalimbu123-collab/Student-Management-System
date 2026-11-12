import { db } from "../db.js";

// Get all students
export function getAllStudents() {
    return db.prepare(`
        SELECT
            s.studentID,
            s.fullName,
            s.dateOfBirth,
            s.email,
            s.phoneNumber,
            s.programID,
            p.programName,
            s.isActive
        FROM students s
        LEFT JOIN programmes p
            ON s.programID = p.programID
        ORDER BY s.studentID
    `).all();
}

// Get one student
export function getStudentById(id) {
    return db.prepare(`
        SELECT
            s.studentID,
            s.fullName,
            s.dateOfBirth,
            s.email,
            s.phoneNumber,
            s.programID,
            p.programName,
            s.isActive
        FROM students s
        LEFT JOIN programmes p
            ON s.programID = p.programID
        WHERE s.studentID = ?
    `).get(id);
}

// Search students
export function searchStudents(search) {
    const term = `%${search}%`;

    return db.prepare(`
        SELECT
            s.studentID,
            s.fullName,
            s.dateOfBirth,
            s.email,
            s.phoneNumber,
            s.programID,
            p.programName,
            s.isActive
        FROM students s
        LEFT JOIN programmes p
            ON s.programID = p.programID
        WHERE
            CAST(s.studentID AS TEXT) LIKE ?
            OR s.fullName LIKE ?
            OR s.email LIKE ?
            OR s.phoneNumber LIKE ?
            OR CAST(s.programID AS TEXT) LIKE ?
            OR p.programName LIKE ?
        ORDER BY s.studentID
    `).all(term, term, term, term, term, term);
}

// Add student
export function addStudent(student) {
    const result = db.prepare(`
        INSERT INTO students (
            fullName,
            dateOfBirth,
            email,
            phoneNumber,
            programID,
            isActive
        )
        VALUES (?, ?, ?, ?, ?, ?)
    `).run(
        student.fullName,
        student.dateOfBirth,
        student.email,
        student.phoneNumber,
        student.programID,
        student.isActive
    );

    return Number(result.lastInsertRowid);
}

// Update student
export function updateStudent(id, student) {
    return db.prepare(`
        UPDATE students
        SET
            fullName = ?,
            dateOfBirth = ?,
            email = ?,
            phoneNumber = ?,
            programID = ?,
            isActive = ?
        WHERE studentID = ?
    `).run(
        student.fullName,
        student.dateOfBirth,
        student.email,
        student.phoneNumber,
        student.programID,
        student.isActive,
        id
    );
}

// Delete student
export function deleteStudent(id) {
    return db.prepare(`
        DELETE FROM students
        WHERE studentID = ?
    `).run(id);
}