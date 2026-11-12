
import { db } from "../db.js";

// Get all programmes
export function getAllProgrammes() {
    return db.prepare(`
        SELECT *
        FROM programmes
        ORDER BY programID DESC
    `).all();
}

// Get one programme
export function getProgrammeById(programID) {
    return db.prepare(`
        SELECT *
        FROM programmes
        WHERE programID = ?
    `).get(programID);
}

// Search programmes
export function searchProgrammes(search) {
    const term = `%${search}%`;

    return db.prepare(`
        SELECT *
        FROM programmes
        WHERE
            CAST(programID AS TEXT) LIKE ?
            OR programName LIKE ?
            OR description LIKE ?
            OR duration LIKE ?
            OR programLevel LIKE ?
        ORDER BY programID DESC
    `).all(term, term, term, term, term);
}

// Add programme
export function addProgramme(programme) {
    return db.prepare(`
        INSERT INTO programmes (
            programName,
            description,
            duration,
            startDate,
            isActive,
            programLevel
        )
        VALUES (?, ?, ?, ?, ?, ?)
    `).run(
        programme.programName,
        programme.description,
        programme.duration,
        programme.startDate,
        programme.isActive,
        programme.programLevel
    );
}

// Update programme
export function updateProgramme(programID, programme) {
    return db.prepare(`
        UPDATE programmes
        SET
            programName = ?,
            description = ?,
            duration = ?,
            startDate = ?,
            isActive = ?,
            programLevel = ?
        WHERE programID = ?
    `).run(
        programme.programName,
        programme.description,
        programme.duration,
        programme.startDate,
        programme.isActive,
        programme.programLevel,
        programID
    );
}

// Delete programme
export function deleteProgramme(programID) {
    return db.prepare(`
        DELETE FROM programmes
        WHERE programID = ?
    `).run(programID);
}
