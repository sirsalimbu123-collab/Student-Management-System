import {
    getAllProgrammes,
    getProgrammeById,
    searchProgrammes,
    addProgramme,
    updateProgramme,
    deleteProgramme
} from "../models/programme.js";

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

async function readJSON(request) {
    try {
        return await request.json();
    } catch {
        return null;
    }
}

function handleDatabaseError(error) {
    console.error(error);

    if (error.message.includes("UNIQUE")) {
        return jsonResponse({
            error: "This programme name already exists."
        }, 400);
    }

    if (error.message.includes("FOREIGN KEY")) {
        return jsonResponse({
            error: "This programme cannot be deleted because it is linked to student or fee records."
        }, 400);
    }

    return jsonResponse({
        error: "A database error occurred."
    }, 500);
}

export default async function programmeController({ request }) {
    const url = new URL(request.url);
    const method = request.method;

    // GET all programmes or search programmes
    if (method === "GET" && url.pathname === "/programmes") {
        const search = url.searchParams.get("search");

        try {
            const programmes = search
                ? searchProgrammes(search)
                : getAllProgrammes();

            return jsonResponse(programmes);
        } catch (error) {
            return handleDatabaseError(error);
        }
    }

    // GET one programme by ID
    if (
        method === "GET" &&
        /^\/programmes\/\d+$/.test(url.pathname)
    ) {
        const programID = Number(url.pathname.split("/")[2]);

        try {
            const programme = getProgrammeById(programID);

            if (!programme) {
                return jsonResponse({
                    error: "Programme not found."
                }, 404);
            }

            return jsonResponse(programme);
        } catch (error) {
            return handleDatabaseError(error);
        }
    }

    // POST - Add a programme
    if (method === "POST" && url.pathname === "/programmes") {
        const body = await readJSON(request);

        if (!body) {
            return jsonResponse({
                error: "Invalid JSON data."
            }, 400);
        }

        const programName = body.programName?.trim();
        const description = body.description?.trim() || "";

        if (!programName) {
            return jsonResponse({
                error: "Programme name is required."
            }, 400);
        }

        try {
            const result = addProgramme({
                programName,
                description
            });

            return jsonResponse({
                message: "Programme added successfully.",
                programID: Number(result.lastInsertRowid)
            }, 201);
        } catch (error) {
            return handleDatabaseError(error);
        }
    }

    // PUT - Update a programme
    if (
        method === "PUT" &&
        /^\/programmes\/\d+$/.test(url.pathname)
    ) {
        const programID = Number(url.pathname.split("/")[2]);

        const existingProgramme = getProgrammeById(programID);

        if (!existingProgramme) {
            return jsonResponse({
                error: "Programme not found."
            }, 404);
        }

        const body = await readJSON(request);

        if (!body) {
            return jsonResponse({
                error: "Invalid JSON data."
            }, 400);
        }

        const programName = body.programName?.trim();
        const description = body.description?.trim() || "";

        if (!programName) {
            return jsonResponse({
                error: "Programme name is required."
            }, 400);
        }

        try {
            updateProgramme(programID, {
                programName,
                description
            });

            return jsonResponse({
                message: "Programme updated successfully."
            });
        } catch (error) {
            return handleDatabaseError(error);
        }
    }

    // DELETE - Delete a programme
    if (
        method === "DELETE" &&
        /^\/programmes\/\d+$/.test(url.pathname)
    ) {
        const programID = Number(url.pathname.split("/")[2]);

        const existingProgramme = getProgrammeById(programID);

        if (!existingProgramme) {
            return jsonResponse({
                error: "Programme not found."
            }, 404);
        }

        try {
            deleteProgramme(programID);

            return jsonResponse({
                message: "Programme deleted successfully."
            });
        } catch (error) {
            return handleDatabaseError(error);
        }
    }

    return jsonResponse({
        error: "Programme route not found."
    }, 404);
}