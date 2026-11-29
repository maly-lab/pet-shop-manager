/**
* db.js
* Connects to the SQLite database (pets.db) and creates the pets table.
* Author: Mikolaj Borowiec Date: 25/11/2026
*/

const Database = require('better-sqlite3'); // imports sqllite3
const db = new Database('pets.db'); // creates new db file

// Create the pets table, if it doesn't exist
db.exec(`
    CREATE TABLE IF NOT EXISTS pets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    species TEXT NOT NULL,
    age INTEGER NOT NULL,
    price REAL NOT NULL,
    available INTEGER NOT NULL DEFAULT 1
    )`
);
// gets the number of rows in the table
const count = db.prepare('SELECT COUNT(*) AS total FROM pets').get();

if (count.total === 0) { // checks if the table is empty
    const insert = db.prepare( // inserts prepares a insert SQL script
        'INSERT INTO pets (name, species, age, price, available) VALUES (?, ?, ?,?, ?)'
    );
    // runs the SQL script with the values inserting 2 rows
    insert.run('cupcake', 'Dog', 2, 150, 1);
    insert.run('Astroid-destroyer', 'Cat', 1, 80, 1);
}

module.exports = db; // allows other files to access db