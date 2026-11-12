import { db } from "../db.js";

// Get all programmes
export function getAllProgrammes() {
    const query = db.prepare(`
        SELECT
            programID,
            programName,
            description
        FROM programmes
        ORDER BY programID DESC
    `);

    return query.all();
}

// Get one programme by ID
export function getProgrammeById(programID) {
    const query = db.prepare(`
        SELECT *
        FROM programmes
        WHERE programID = ?
    `);

    return query.get(programID);
}

// Search programmes by ID or name
export function searchProgrammes(searchTerm) {
    const query = db.prepare(`
        SELECT
            programID,
            programName,
            description
        FROM programmes
        WHERE
            CAST(programID AS TEXT) LIKE ?
            OR programName LIKE ?
        ORDER BY programID DESC
    `);

    const search = `%${searchTerm}%`;

    return query.all(search, search);
}

// Add a new programme
export function addProgramme(programme) {
    const query = db.prepare(`
        INSERT INTO programmes (programName, description)
        VALUES (?, ?)
    `);

    return query.run(
        programme.programName,
        programme.description
    );
}

// Update an existing programme
export function updateProgramme(programID, programme) {
    const query = db.prepare(`
        UPDATE programmes
        SET
            programName = ?,
            description = ?
        WHERE programID = ?
    `);

    return query.run(
        programme.programName,
        programme.description,
        programID
    );
}

// Delete a programme
export function deleteProgramme(programID) {
    const query = db.prepare(`
        DELETE FROM programmes
        WHERE programID = ?
    `);

    return query.run(programID);
}