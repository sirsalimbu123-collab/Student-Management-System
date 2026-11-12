import { DatabaseSync } from "node:sqlite";

const db = new DatabaseSync("edutech.sqlite");

db.exec("PRAGMA foreign_keys = ON");

export { db };