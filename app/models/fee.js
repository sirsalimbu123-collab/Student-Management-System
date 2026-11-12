
import { db } from "../db.js";

// Get all fee records
export function getAllFees() {
    return db.prepare(`
        SELECT
            fees.*,
            students.name AS studentName,
            programmes.programName
        FROM fees
        LEFT JOIN students
            ON fees.studentID = students.studentID
        LEFT JOIN programmes
            ON fees.programID = programmes.programID
        ORDER BY fees.feeID DESC
    `).all();
}

// Get one fee record
export function getFeeById(feeID) {
    return db.prepare(`
        SELECT
            fees.*,
            students.name AS studentName,
            programmes.programName
        FROM fees
        LEFT JOIN students
            ON fees.studentID = students.studentID
        LEFT JOIN programmes
            ON fees.programID = programmes.programID
        WHERE fees.feeID = ?
    `).get(feeID);
}

// Search fee records
export function searchFees(search) {
    return db.prepare(`
        SELECT
            fees.*,
            students.name AS studentName,
            programmes.programName
        FROM fees
        LEFT JOIN students
            ON fees.studentID = students.studentID
        LEFT JOIN programmes
            ON fees.programID = programmes.programID
        WHERE
            CAST(fees.feeID AS TEXT) LIKE ?
            OR CAST(fees.studentID AS TEXT) LIKE ?
            OR students.name LIKE ?
            OR programmes.programName LIKE ?
            OR fees.paymentStatus LIKE ?
        ORDER BY fees.feeID DESC
    `).all(
        `%${search}%`,
        `%${search}%`,
        `%${search}%`,
        `%${search}%`,
        `%${search}%`
    );
}

// Add a fee record
export function addFee(fee) {
    return db.prepare(`
        INSERT INTO fees (
            studentID,
            programID,
            courseFee,
            paymentStatus,
            paymentDate,
            isActive
        )
        VALUES (?, ?, ?, ?, ?, ?)
    `).run(
        fee.studentID,
        fee.programID,
        fee.courseFee,
        fee.paymentStatus,
        fee.paymentDate,
        fee.isActive
    );
}

// Update a fee record
export function updateFee(feeID, fee) {
    return db.prepare(`
        UPDATE fees
        SET
            studentID = ?,
            programID = ?,
            courseFee = ?,
            paymentStatus = ?,
            paymentDate = ?,
            isActive = ?
        WHERE feeID = ?
    `).run(
        fee.studentID,
        fee.programID,
        fee.courseFee,
        fee.paymentStatus,
        fee.paymentDate,
        fee.isActive,
        feeID
    );
}

// Delete a fee record
export function deleteFee(feeID) {
    return db.prepare(`
        DELETE FROM fees
        WHERE feeID = ?
    `).run(feeID);
}
