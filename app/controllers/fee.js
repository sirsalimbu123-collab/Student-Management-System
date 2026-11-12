
import { db } from "../db.js";
import {
    getAllFees,
    getFeeById,
    searchFees,
    addFee,
    updateFee,
    deleteFee
} from "../models/fee.js";

function jsonResponse(data, status = 200) {
    return Response.json(data, { status });
}

function validateFee(body) {
    const studentID = Number(body.studentID);
    const programID =
        body.programID === "" || body.programID == null
            ? null
            : Number(body.programID);

    const courseFee = Number(body.courseFee);
    const paymentStatus = body.paymentStatus;
    const paymentDate = body.paymentDate || null;

    const isActive =
        body.isActive === true ||
        body.isActive === 1 ||
        body.isActive === "1";

    if (!Number.isInteger(studentID) || studentID <= 0) {
        return { error: "Enter a valid Student ID." };
    }

    if (
        programID !== null &&
        (!Number.isInteger(programID) || programID <= 0)
    ) {
        return { error: "Enter a valid Programme ID." };
    }

    if (!Number.isFinite(courseFee) || courseFee < 0) {
        return { error: "Enter a valid course fee." };
    }

    if (!["Unpaid", "Partially Paid", "Paid"].includes(paymentStatus)) {
        return { error: "Select a valid payment status." };
    }

    if (paymentDate && !/^\d{4}-\d{2}-\d{2}$/.test(paymentDate)) {
        return { error: "Enter a valid payment date." };
    }

    if (paymentStatus === "Unpaid" && paymentDate) {
        return { error: "An unpaid fee should not have a payment date." };
    }

    if (
        (paymentStatus === "Paid" ||
            paymentStatus === "Partially Paid") &&
        !paymentDate
    ) {
        return { error: "Enter the payment date." };
    }

    return {
        fee: {
            studentID,
            programID,
            courseFee,
            paymentStatus,
            paymentDate,
            isActive: isActive ? 1 : 0
        }
    };
}

export default async function feeController({ request }) {
    const url = new URL(request.url);
    const path = url.pathname;

    try {
        // Get all fees or search fees
        if (request.method === "GET" && path === "/fees") {
            const search = url.searchParams.get("search");

            return jsonResponse(
                search ? searchFees(search) : getAllFees()
            );
        }

        // Get one fee
        if (
            request.method === "GET" &&
            /^\/fees\/\d+$/.test(path)
        ) {
            const feeID = Number(path.split("/")[2]);
            const fee = getFeeById(feeID);

            if (!fee) {
                return jsonResponse(
                    { error: "Fee record not found." },
                    404
                );
            }

            return jsonResponse(fee);
        }

        // Add a fee
        if (request.method === "POST" && path === "/fees") {
            const body = await request.json();
            const result = validateFee(body);

            if (result.error) {
                return jsonResponse({ error: result.error }, 400);
            }

            const studentExists = db.prepare(`
                SELECT studentID FROM students WHERE studentID = ?
            `).get(result.fee.studentID);

            if (!studentExists) {
                return jsonResponse({
                    error: "This Student ID does not exist. Check Student Management."
                }, 400);
            }

            if (result.fee.programID !== null) {
                const programmeExists = db.prepare(`
                    SELECT programID FROM programmes WHERE programID = ?
                `).get(result.fee.programID);

                if (!programmeExists) {
                    return jsonResponse({
                        error: "This Programme ID does not exist. Check Programme Management."
                    }, 400);
                }
            }

            const added = addFee(result.fee);

            return jsonResponse({
                message: "Fee record added successfully.",
                feeID: Number(added.lastInsertRowid)
            }, 201);
        }

        // Update a fee
        if (
            request.method === "PUT" &&
            /^\/fees\/\d+$/.test(path)
        ) {
            const feeID = Number(path.split("/")[2]);
            const body = await request.json();
            const result = validateFee(body);

            if (result.error) {
                return jsonResponse({ error: result.error }, 400);
            }

            const studentExists = db.prepare(`
                SELECT studentID FROM students WHERE studentID = ?
            `).get(result.fee.studentID);

            if (!studentExists) {
                return jsonResponse({
                    error: "This Student ID does not exist. Check Student Management."
                }, 400);
            }

            if (result.fee.programID !== null) {
                const programmeExists = db.prepare(`
                    SELECT programID FROM programmes WHERE programID = ?
                `).get(result.fee.programID);

                if (!programmeExists) {
                    return jsonResponse({
                        error: "This Programme ID does not exist. Check Programme Management."
                    }, 400);
                }
            }

            const updated = updateFee(feeID, result.fee);

            if (updated.changes === 0) {
                return jsonResponse(
                    { error: "Fee record not found." },
                    404
                );
            }

            return jsonResponse({
                message: "Fee record updated successfully."
            });
        }

        // Delete a fee
        if (
            request.method === "DELETE" &&
            /^\/fees\/\d+$/.test(path)
        ) {
            const feeID = Number(path.split("/")[2]);
            const deleted = deleteFee(feeID);

            if (deleted.changes === 0) {
                return jsonResponse(
                    { error: "Fee record not found." },
                    404
                );
            }

            return jsonResponse({
                message: "Fee record deleted successfully."
            });
        }

        return jsonResponse(
            { error: "Fee route not found." },
            404
        );

    } catch (error) {
        console.error("Fee Management Error:", error);

        if (error instanceof SyntaxError) {
            return jsonResponse({
                error: "Invalid request data."
            }, 400);
        }

        return jsonResponse({
            error: "An unexpected database error occurred. Check the terminal for details."
        }, 500);
    }
}
