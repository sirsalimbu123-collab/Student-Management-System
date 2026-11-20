
import {
    getAllProgrammes,
    getProgrammeById,
    searchProgrammes,
    addProgramme,
    updateProgramme,
    deleteProgramme
} from "../models/programme.js";

function jsonResponse(data, status = 200) {
    return Response.json(data, { status });
}

function validateProgramme(body) {
    const programName = String(body.programName || "").trim();
    const description = String(body.description || "").trim();
    const duration = String(body.duration || "").trim();
    const startDate = body.startDate || null;
    const programLevel = String(body.programLevel || "").trim();

    const isActive =
        body.isActive === true ||
        body.isActive === 1 ||
        body.isActive === "1";

    if (!programName) {
        return { error: "Programme name is required." };
    }

    if (!duration) {
        return { error: "Programme duration is required." };
    }

    if (!programLevel) {
        return { error: "Programme level is required." };
    }

    if (
        startDate &&
        !/^\d{4}-\d{2}-\d{2}$/.test(startDate)
    ) {
        return { error: "Enter a valid start date." };
    }

    return {
        programme: {
            programName,
            description,
            duration,
            startDate,
            isActive: isActive ? 1 : 0,
            programLevel
        }
    };
}

export default async function programmeController({ request }) {
    const url = new URL(request.url);
    const path = url.pathname;

    try {
        // Get all or search programmes
        if (request.method === "GET" && path === "/programmes") {
            const search = url.searchParams.get("search");

            return jsonResponse(
                search
                    ? searchProgrammes(search)
                    : getAllProgrammes()
            );
        }

        // Get one programme
        if (
            request.method === "GET" &&
            /^\/programmes\/\d+$/.test(path)
        ) {
            const programID = Number(path.split("/")[2]);
            const programme = getProgrammeById(programID);

            if (!programme) {
                return jsonResponse(
                    { error: "Programme not found." },
                    404
                );
            }

            return jsonResponse(programme);
        }

        // Add programme
        if (request.method === "POST" && path === "/programmes") {
            const body = await request.json();
            const result = validateProgramme(body);

            if (result.error) {
                return jsonResponse({ error: result.error }, 400);
            }

            const added = addProgramme(result.programme);

            return jsonResponse({
                message: "Programme added successfully.",
                programID: Number(added.lastInsertRowid)
            }, 201);
        }

        // Update programme
        if (
            request.method === "PUT" &&
            /^\/programmes\/\d+$/.test(path)
        ) {
            const programID = Number(path.split("/")[2]);
            const body = await request.json();
            const result = validateProgramme(body);

            if (result.error) {
                return jsonResponse({ error: result.error }, 400);
            }

            const updated = updateProgramme(
                programID,
                result.programme
            );

            if (updated.changes === 0) {
                return jsonResponse(
                    { error: "Programme not found." },
                    404
                );
            }

            return jsonResponse({
                message: "Programme updated successfully."
            });
        }

        // Delete programme
        if (
            request.method === "DELETE" &&
            /^\/programmes\/\d+$/.test(path)
        ) {
            const programID = Number(path.split("/")[2]);
            const deleted = deleteProgramme(programID);

            if (deleted.changes === 0) {
                return jsonResponse(
                    { error: "Programme not found." },
                    404
                );
            }

            return jsonResponse({
                message: "Programme deleted successfully."
            });
        }

        return jsonResponse(
            { error: "Programme route not found." },
            404
        );

    } catch (error) {
        if (error instanceof SyntaxError) {
            return jsonResponse(
                { error: "Invalid request data." },
                400
            );
        }

        if (
            error.code === "ERR_SQLITE_ERROR" &&
            String(error.message).includes("UNIQUE")
        ) {
            return jsonResponse({
                error: "A programme with this name already exists."
            }, 400);
        }

        if (
            error.code === "ERR_SQLITE_ERROR" &&
            String(error.message).includes("FOREIGN KEY")
        ) {
            return jsonResponse({
                error: "This programme has associated students and cannot be deleted."
            }, 400);
        }

        console.error(error);

        return jsonResponse({
            error: "An unexpected error occurred."
        }, 500);
    }
}
