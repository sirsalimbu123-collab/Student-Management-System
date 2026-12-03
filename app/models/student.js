
import { db } from "../db.js";

// Get all students
export function getAllStudents() {
    return db.prepare(`
        SELECT
            students.studentID,
            students.fullName,
            students.dateOfBirth,
            students.email,
            students.phoneNumber,
            students.programID,
            students.isActive,
            programmes.programName
        FROM students
        LEFT JOIN programmes
            ON students.programID = programmes.programID
        ORDER BY students.studentID ASC
    `).all().map(student => ({
        ...student,
        isActive: Boolean(student.isActive)
    }));
}

// Get one student
export function getStudentById(id) {
    const student = db.prepare(`
        SELECT
            students.studentID,
            students.fullName,
            students.dateOfBirth,
            students.email,
            students.phoneNumber,
            students.programID,
            students.isActive,
            programmes.programName
        FROM students
        LEFT JOIN programmes
            ON students.programID = programmes.programID
        WHERE students.studentID = ?
    `).get(id);

    if (!student) return null;

    return {
        ...student,
        isActive: Boolean(student.isActive)
    };
}

// Search students
// Search students
export function searchStudents(search) {
    const keyword = `%${search}%`;

    return db.prepare(`
        SELECT
            students.studentID,
            students.fullName,
            students.dateOfBirth,
            students.email,
            students.phoneNumber,
            students.programID,
            students.isActive,
            programmes.programName
        FROM students
        LEFT JOIN programmes
            ON students.programID = programmes.programID
        WHERE
            students.fullName LIKE ?
            OR students.email LIKE ?
            OR students.phoneNumber LIKE ?
            OR programmes.programName LIKE ?
        ORDER BY students.studentID ASC
    `).all(keyword, keyword, keyword, keyword).map(student => ({
        ...student,
        isActive: Boolean(student.isActive)
    }));
}

// Check whether programme exists
export function programmeExists(programID) {
    return Boolean(
        db.prepare(`
            SELECT programID
            FROM programmes
            WHERE programID = ?
        `).get(programID)
    );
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
        student.isActive ? 1 : 0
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
        student.isActive ? 1 : 0,
        id
    ).changes;
}

// Delete student
export function deleteStudent(id) {
    return db.prepare(`
        DELETE FROM students
        WHERE studentID = ?
    `).run(id).changes;
}
