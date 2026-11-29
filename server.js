/**
* server.js
* Express server for the Pet Shop Manager. Provides 5 CRUD routes for the
pets table.
* Author: Mikolaj Borowiec Date: 27/11/2026
*/

const express = require('express'); // imports express
const db = require('./db'); // adds connection to db.js
const app = express(); // creates express app
const PORT = 3000; // port number
app.use(express.json()); // lets the server read json in browers
app.use(express.static('public')); // sends files to public

/**
* READ ALL - GET /api/pets
* Sends every all db enteries into json
*/
app.get('/api/pets', (req, res) => {
    // SQL script to get all values from db
    const pets = db.prepare('SELECT * FROM pets ORDER BY name').all();
    res.json(pets); // sends the db entires to json
});

/**
* READ ONE - GET /api/pets/:id
* Gets on pet from ID or 404 if it doesn't exist
*/
app.get('/api/pets/:id', (req, res) => {
    // checks url for pet variable (e.g. url?id=2)
    const pet = db.prepare('SELECT * FROM pets WHERE id =?').get(req.params.id);
    // if no return, 404 error
    if (!pet) return res.status(404).json({ error: 'Pet not found' });
    // sends pet if found
    res.json(pet);
});

/**
* Checks that pet insert data is valid.
* @param {Object} pet - pet adat sent by the browser.
* @returns {string|null} An error message, or null if the data is valid.
*/

function validatePet(pet) {
    // checks if the name is empty
    if (!pet.name || pet.name.trim() === '') return 'Name is required';
    // checks if the specifies is empty
    if (!pet.species || pet.species.trim() === '') return 'Species is required';
    // checks age is a number above 0
    if (isNaN(pet.age) || Number(pet.age) < 0) return 'Age must be 0 or more';
    // checks price is a number above 0
    if (isNaN(pet.price) || Number(pet.price) <= 0) return 'Price must be more than 0';
    // if no issues occur
    return null;
}

/**
* CREATE - POST /api/pets
* Adds a new pet to the db
*/
app.post('/api/pets', (req, res) => {
    // checks if the data is valid
    const error = validatePet(req.body);
    // if any issues sends a 400 error
    if (error) return res.status(400).json({ error: error });
    // creates an sql script to insert the new pet
    const result = db.prepare('INSERT INTO pets (name, species, age, price, available) VALUES (?, ?, ?, ?, ?)').run(req.body.name, req.body.species, req.body.age, req.body.price,req.body.available ? 1 : 0);
    // sends 201 if successful
    res.status(201).json({ id: result.lastInsertRowid });
});

/**
* UPDATE - PUT /api/pets/:id
* changges a pet entry in the db
*/
app.put('/api/pets/:id', (req, res) => {
    // checks pet data
    const error = validatePet(req.body);
    if (error) return res.status(400).json({ error: error });
    // updates the row that matches the id
    const result = db.prepare('UPDATE pets SET name = ?, species = ?, age = ?, price = ?,available = ? WHERE id = ?').run(req.body.name, req.body.species, req.body.age, req.body.price, req.body.available ? 1 : 0, req.params.id);
    // if no changes (so row can't be found) occur 404 error
    if (result.changes === 0) return res.status(404).json({ error: 'Pet not found' });
    // sends a message if it worked
    res.json({ message: 'Pet updated' });
});

/**
* DELETE - DELETE /api/pets/:id
* removes a pet entry from db
*/
app.delete('/api/pets/:id', (req, res) => {
    // deletes row with specified id
    const result = db.prepare('DELETE FROM pets WHERE id =?').run(req.params.id);
    // sends 404 if it can't find a row with that id
    if (result.changes === 0) return res.status(404).json({ error: 'Pet not found' });
    // sends a message if it worked
    res.json({ message: 'Pet deleted' });
});

// start the server and shows port in terminal (always do at the end)
app.listen(PORT, () => {
    console.log(`Pet Shop Manager running at http://localhost:${PORT}`);
});