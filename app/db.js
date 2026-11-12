
import { DatabaseSync } from "node:sqlite";

// Connect to the Edu Tech Solutions database
export const db = new DatabaseSync("edutech.sqlite");

// Enable foreign key relationships
db.exec("PRAGMA foreign_keys = ON;");
