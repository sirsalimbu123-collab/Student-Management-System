
import { db } from "../db.js";

// Get all fee records
export function getAllFees() {
    const query = db.prepare(`
        SELECT
            fees.feeID,
            fees.studentID,
            students.name,
            students.email,
            fees.programID,
            programmes.programName,
            fees.courseFee,
            fees.amountPaid,
            fees.balance,
            fees.paymentStatus
        FROM fees
        INNER JOIN students
            ON fees.studentID = students.studentID
        INNER JOIN programmes
            ON fees.programID = programmes.programID
        ORDER BY fees.feeID DESC
    `);

    return query.all();
}

// Get one fee record
export function getFeeById(feeID) {
    const query = db.prepare(`
        SELECT *
        FROM fees
        WHERE feeID = ?
    `);

    return query.get(feeID);
}

// Search fee records by student name or ID
export function searchFees(searchTerm) {
    const query = db.prepare(`
        SELECT
            fees.feeID,
            fees.studentID,
            students.name,
            students.email,
            fees.programID,
            programmes.programName,
            fees.courseFee,
            fees.amountPaid,
            fees.balance,
            fees.paymentStatus
        FROM fees
        INNER JOIN students
            ON fees.studentID = students.studentID
        INNER JOIN programmes
            ON fees.programID = programmes.programID
        WHERE
            CAST(fees.studentID AS TEXT) LIKE ?
            OR students.name LIKE ?
        ORDER BY fees.feeID DESC
    `);

    const search = `%${searchTerm}%`;

    return query.all(search, search);
}

// Create a fee record
export function addFee(fee) {
    const balance = fee.courseFee - fee.amountPaid;

    let paymentStatus = "Unpaid";

    if (balance === 0) {
        paymentStatus = "Paid";
    } else if (fee.amountPaid > 0) {
        paymentStatus = "Partially Paid";
    }

    const query = db.prepare(`
        INSERT INTO fees
        (
            studentID,
            programID,
            courseFee,
            amountPaid,
            balance,
            paymentStatus
        )
        VALUES (?, ?, ?, ?, ?, ?)
    `);

    return query.run(
        fee.studentID,
        fee.programID,
        fee.courseFee,
        fee.amountPaid,
        balance,
        paymentStatus
    );
}
// Update an existing fee record
export function updateFee(feeID, fee) {
    const balance = Math.round(
        (fee.courseFee - fee.amountPaid) * 100
    ) / 100;

    let paymentStatus = "Unpaid";

    if (balance === 0) {
        paymentStatus = "Paid";
    } else if (fee.amountPaid > 0) {
        paymentStatus = "Partially Paid";
    }

    const query = db.prepare(`
        UPDATE fees
        SET
            courseFee = ?,
            amountPaid = ?,
            balance = ?,
            paymentStatus = ?
        WHERE feeID = ?
    `);

    return query.run(
        fee.courseFee,
        fee.amountPaid,
        balance,
        paymentStatus,
        feeID
    );
}
// Record or update a student payment

// Record an additional student payment
export function recordFeePayment(feeID, paymentAmount) {
    const fee = getFeeById(feeID);

    if (!fee) {
        return null;
    }

    const newAmountPaid = Math.round(
        (fee.amountPaid + paymentAmount) * 100
    ) / 100;

    const balance = Math.round(
        (fee.courseFee - newAmountPaid) * 100
    ) / 100;

    let paymentStatus = "Unpaid";

    if (balance === 0) {
        paymentStatus = "Paid";
    } else if (newAmountPaid > 0) {
        paymentStatus = "Partially Paid";
    }

    const query = db.prepare(`
        UPDATE fees
        SET
            amountPaid = ?,
            balance = ?,
            paymentStatus = ?
        WHERE feeID = ?
    `);

    return query.run(
        newAmountPaid,
        balance,
        paymentStatus,
        feeID
    );
}
// Delete a fee record
export function deleteFee(feeID) {
    const query = db.prepare(`
        DELETE FROM fees
        WHERE feeID = ?
    `);

    return query.run(feeID);
}
