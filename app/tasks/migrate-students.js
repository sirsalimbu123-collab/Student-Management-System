import { db } from "../db.js";

const columns = db.prepare("PRAGMA table_info(students)").all();
const columnNames = columns.map(column => column.name);

const requiredColumns = [
    "fullName",
    "dateOfBirth",
    "email",
    "phoneNumber",
    "programID",
    "isActive"
];

if (requiredColumns.every(column => columnNames.includes(column))) {
    console.log("Student table is already updated.");
} else {
    try {
        db.exec("PRAGMA foreign_keys = OFF");
        db.exec("BEGIN TRANSACTION");

        db.exec(`
            CREATE TABLE students_new (
                studentID INTEGER PRIMARY KEY AUTOINCREMENT,
                fullName TEXT NOT NULL,
                dateOfBirth TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                phoneNumber TEXT NOT NULL,
                programID INTEGER,
                isActive INTEGER NOT NULL DEFAULT 1,

                FOREIGN KEY (programID)
                    REFERENCES programmes(programID)
                    ON DELETE RESTRICT,

                CHECK (isActive IN (0, 1))
            )
        `);

        db.exec(`
            INSERT INTO students_new (
                studentID,
                fullName,
                dateOfBirth,
                email,
                phoneNumber,
                programID,
                isActive
            )
            SELECT
                studentID,
                name,
                '2000-01-01',
                email,
                phone,
                programID,
                1
            FROM students
            
        `);

        db.exec("DROP TABLE students");
        db.exec("ALTER TABLE students_new RENAME TO students");

        db.exec("COMMIT");
        db.exec("PRAGMA foreign_keys = ON");

        console.log("Student table updated successfully.");
        console.log("Existing students with a programme ID have been preserved.");
        console.log("Old records received 2000-01-01 as a temporary date of birth.");
    } catch (error) {
        db.exec("ROLLBACK");
        db.exec("PRAGMA foreign_keys = ON");
        throw error;
    }
}