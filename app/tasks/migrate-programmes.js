
import { db } from "../db.js";

const columns = db.prepare("PRAGMA table_info(programmes)").all();
const columnNames = columns.map(column => column.name);

const requiredColumns = [
    "duration",
    "startDate",
    "isActive",
    "programLevel"
];

if (requiredColumns.every(column => columnNames.includes(column))) {
    console.log("Programme table is already updated.");
} else {
    try {
        db.exec("PRAGMA foreign_keys = OFF");
        db.exec("BEGIN TRANSACTION");

        db.exec(`
            CREATE TABLE programmes_new (
                programID INTEGER PRIMARY KEY AUTOINCREMENT,
                programName TEXT NOT NULL UNIQUE,
                description TEXT,
                duration TEXT NOT NULL,
                startDate TEXT,
                isActive INTEGER NOT NULL DEFAULT 1,
                programLevel TEXT NOT NULL,

                CHECK (isActive IN (0, 1))
            )
        `);

        db.exec(`
            INSERT INTO programmes_new (
                programID,
                programName,
                description,
                duration,
                startDate,
                isActive,
                programLevel
            )
            SELECT
                programID,
                programName,
                description,
                'Not specified',
                NULL,
                1,
                'Not specified'
            FROM programmes
        `);

        db.exec("DROP TABLE programmes");
        db.exec("ALTER TABLE programmes_new RENAME TO programmes");

        db.exec("COMMIT");
        db.exec("PRAGMA foreign_keys = ON");

        console.log("Programme table updated successfully.");
        console.log("Existing programme records have been preserved.");
    } catch (error) {
        db.exec("ROLLBACK");
        db.exec("PRAGMA foreign_keys = ON");
        throw error;
    }
}
