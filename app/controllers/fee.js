
import {
    getAllFees,
    getFeeById,
    searchFees,
    addFee,
    updateFee,
    recordFeePayment,
    deleteFee
} from "../models/fee.js";

function jsonResponse(data, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: {
            "content-type": "application/json"
        }
    });
}

function validID(value) {
    return Number.isInteger(Number(value)) && Number(value) > 0;
}

function validMoney(value) {
    return value !== "" &&
        value !== null &&
        value !== undefined &&
        Number.isFinite(Number(value)) &&
        Number(value) >= 0;
}

async function readJSON(request) {
    try {
        return await request.json();
    } catch {
        return null;
    }
}

function handleDatabaseError(error) {
    console.error(error);

    if (error.message.includes("FOREIGN KEY")) {
        return jsonResponse({
            error: "The selected student or programme does not exist."
        }, 400);
    }

    return jsonResponse({
        error: "A database error occurred."
    }, 500);
}

export default async function feeController({ request }) {
    const url = new URL(request.url);
    const method = request.method;

    // GET /fees
    // GET /fees?search=Sirsa
    if (method === "GET" && url.pathname === "/fees") {
        const search = url.searchParams.get("search");

        try {
            return jsonResponse(
                search ? searchFees(search) : getAllFees()
            );
        } catch (error) {
            return handleDatabaseError(error);
        }
    }

    // GET /fees/1
    if (
        method === "GET" &&
        /^\/fees\/\d+$/.test(url.pathname)
    ) {
        const feeID = Number(url.pathname.split("/")[2]);

        try {
            const fee = getFeeById(feeID);

            if (!fee) {
                return jsonResponse({ error: "Fee record not found." }, 404);
            }

            return jsonResponse(fee);
        } catch (error) {
            return handleDatabaseError(error);
        }
    }

    // POST /fees - Create a fee record
    if (method === "POST" && url.pathname === "/fees") {
        const fee = await readJSON(request);

        if (!fee) {
            return jsonResponse({ error: "Invalid JSON data." }, 400);
        }

        const { studentID, programID, courseFee, amountPaid } = fee;

        if (!validID(studentID) || !validID(programID)) {
            return jsonResponse({
                error: "Valid student ID and programme ID are required."
            }, 400);
        }

        if (!validMoney(courseFee) || !validMoney(amountPaid)) {
            return jsonResponse({
                error: "Enter valid course fee and amount paid."
            }, 400);
        }

        if (Number(courseFee) <= 0) {
            return jsonResponse({
                error: "Course fee must be greater than zero."
            }, 400);
        }

        if (Number(amountPaid) > Number(courseFee)) {
            return jsonResponse({
                error: "Amount paid cannot exceed the course fee."
            }, 400);
        }

        try {
            const result = addFee({
                studentID: Number(studentID),
                programID: Number(programID),
                courseFee: Number(courseFee),
                amountPaid: Number(amountPaid)
            });

            return jsonResponse({
                message: "Fee record added successfully.",
                feeID: Number(result.lastInsertRowid)
            }, 201);
        } catch (error) {
            return handleDatabaseError(error);
        }
    }

    // PUT /fees/1 - Update a fee record
    if (
        method === "PUT" &&
        /^\/fees\/\d+$/.test(url.pathname)
    ) {
        const feeID = Number(url.pathname.split("/")[2]);
        const existingFee = getFeeById(feeID);

        if (!existingFee) {
            return jsonResponse({ error: "Fee record not found." }, 404);
        }

        const fee = await readJSON(request);

        if (!fee) {
            return jsonResponse({ error: "Invalid JSON data." }, 400);
        }

        const { courseFee, amountPaid } = fee;

        if (!validMoney(courseFee) || !validMoney(amountPaid)) {
            return jsonResponse({
                error: "Enter valid course fee and amount paid."
            }, 400);
        }

        if (
            Number(courseFee) <= 0 ||
            Number(amountPaid) > Number(courseFee)
        ) {
            return jsonResponse({
                error: "Course fee must be greater than zero and amount paid cannot exceed it."
            }, 400);
        }

        try {
            updateFee(feeID, {
                courseFee: Number(courseFee),
                amountPaid: Number(amountPaid)
            });

            return jsonResponse({
                message: "Fee record updated successfully."
            });
        } catch (error) {
            return handleDatabaseError(error);
        }
    }

    // PATCH /fees/1/payment - Record an additional payment
    if (
        method === "PATCH" &&
        /^\/fees\/\d+\/payment$/.test(url.pathname)
    ) {
        const feeID = Number(url.pathname.split("/")[2]);
        const fee = getFeeById(feeID);

        if (!fee) {
            return jsonResponse({ error: "Fee record not found." }, 404);
        }

        const body = await readJSON(request);

        if (!body || !validMoney(body.paymentAmount) ||
            Number(body.paymentAmount) <= 0) {
            return jsonResponse({
                error: "Enter a valid payment amount greater than zero."
            }, 400);
        }

        if (Number(body.paymentAmount) > fee.balance) {
            return jsonResponse({
                error: "Payment cannot exceed the outstanding balance."
            }, 400);
        }

        try {
            recordFeePayment(feeID, Number(body.paymentAmount));

            return jsonResponse({
                message: "Payment recorded successfully."
            });
        } catch (error) {
            return handleDatabaseError(error);
        }
    }

    // DELETE /fees/1
    if (
        method === "DELETE" &&
        /^\/fees\/\d+$/.test(url.pathname)
    ) {
        const feeID = Number(url.pathname.split("/")[2]);

        if (!getFeeById(feeID)) {
            return jsonResponse({ error: "Fee record not found." }, 404);
        }

        try {
            deleteFee(feeID);

            return jsonResponse({
                message: "Fee record deleted successfully."
            });
        } catch (error) {
            return handleDatabaseError(error);
        }
    }

    return jsonResponse({ error: "Fee route not found." }, 404);
}
