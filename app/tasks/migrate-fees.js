
import { db } from "../db.js";

const columns = db.prepare("PRAGMA table_info(fees)").all();
const columnNames = columns.map(column => column.name);

if (columnNames.includes("paymentDate") && columnNames.includes("isActive")) {
    console.log("Fee table is already updated.");
} else {
    try {
        db.exec("PRAGMA foreign_keys = OFF");
        db.exec("BEGIN TRANSACTION");

        db.exec(`
            CREATE TABLE fees_new (
                feeID INTEGER PRIMARY KEY AUTOINCREMENT,
                studentID INTEGER NOT NULL,
                programID INTEGER,
                courseFee REAL NOT NULL DEFAULT 0,
                paymentStatus TEXT NOT NULL DEFAULT 'Unpaid',
                paymentDate TEXT,
                isActive INTEGER NOT NULL DEFAULT 1,

                FOREIGN KEY (studentID)
                    REFERENCES students(studentID)
                    ON DELETE CASCADE,

                FOREIGN KEY (programID)
                    REFERENCES programmes(programID)
                    ON DELETE SET NULL,

                CHECK (courseFee >= 0),
                CHECK (paymentStatus IN (
                    'Unpaid', 'Partially Paid', 'Paid'
                )),
                CHECK (isActive IN (0, 1))
            )
        `);

        db.exec(`
            INSERT INTO fees_new (
                feeID, studentID, programID,
                courseFee, paymentStatus, paymentDate, isActive
            )
            SELECT
                feeID, studentID, programID,
                courseFee, paymentStatus, NULL, 1
            FROM fees
        `);

        db.exec("DROP TABLE fees");
        db.exec("ALTER TABLE fees_new RENAME TO fees");

        db.exec("COMMIT");
        db.exec("PRAGMA foreign_keys = ON");

        console.log("Fee table updated successfully.");
        console.log("Existing fee records have been preserved.");
    } catch (error) {
        db.exec("ROLLBACK");
        db.exec("PRAGMA foreign_keys = ON");
        throw error;
    }
}
