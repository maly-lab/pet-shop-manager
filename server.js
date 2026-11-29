/**
* server.js
* Express server for the Pet Shop Manager. Provides 5 CRUD routes for the
pets table.
* Author: Mikolaj Borowiec Date: 25/11/2026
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

// start the server and shows port in terminal
app.listen(PORT, () => {
    console.log(`Pet Shop Manager running at http://localhost:${PORT}`);
});