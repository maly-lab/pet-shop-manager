/**
* script.js
* Front end code for the pet shop page. Loads the pets from the API and shows them in a table,
* and lets the user add, edit and delete pets using the form.
* Author: Mikolaj Borowiec Date: 27/11/2026
*/

// gets the pet form
const form = document.getElementById('pet-form');
// gets the table body where the pet rows go
const tableBody = document.getElementById('pet-table-body');
// gets the place where messages are shown
const message = document.getElementById('message');
// gets the save button
const saveButton = document.getElementById('save-button');
// gets the cancel button
const cancelButton = document.getElementById('cancel-button');

// id of the pet being edited, null means adding a new pet
let editingId = null;

/**
 * Gets all the pets from the API and shows them as rows in the table.
 * @returns {Promise<void>} nothing is returned, the table is updated
 */
async function loadPets() {
  // sends a GET request to /api/pets to get all the pets
  const response = await fetch('/api/pets');
  // converts the response into an array of pets
  const pets = await response.json();

  // clears the old rows so pets are not shown twice
  tableBody.innerHTML = '';

  // loops through each pet
  pets.forEach((pet) => {
    // creates a new table row
    const row = document.createElement('tr');
    // fills the row with the pet's details and the edit and delete buttons
    row.innerHTML = `
      <td>${pet.name}</td>
      <td>${pet.species}</td>
      <td>${pet.age}</td>
      <td>£${Number(pet.price).toFixed(2)}</td>
      <td>${pet.available ? 'Yes' : 'Sold'}</td>
      <td>
        <button onclick="editPet(${pet.id})">Edit</button>
        <button onclick="deletePet(${pet.id})">Delete</button>
      </td>`;
    // adds the row to the table
    tableBody.appendChild(row);
  });
}

/**
 * Saves the pet from the form. Adds a new pet or updates one depending on editingId.
 * @param {Event} event - the submit event from the form
 * @returns {Promise<void>} nothing is returned, the message and table are updated
 */
async function savePet(event) {
  // stops the page from refreshing when the form is submitted
  event.preventDefault();

  // makes a pet object from the form inputs
  const pet = {
    // the name typed in
    name: document.getElementById('name').value,
    // the species typed in
    species: document.getElementById('species').value,
    // the age as a number
    age: Number(document.getElementById('age').value),
    // the price as a number
    price: Number(document.getElementById('price').value),
    // true if the checkbox is ticked
    available: document.getElementById('available').checked
  };

  // uses /api/pets to add or /api/pets/ plus the id to update
  const url = editingId === null ? '/api/pets' : `/api/pets/${editingId}`;
  // uses POST to add a new pet or PUT to update one
  const method = editingId === null ? 'POST' : 'PUT';

  // sends the pet to the API as JSON
  const response = await fetch(url, {
    method: method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(pet)
  });
  // converts the API's reply into an object
  const result = await response.json();

  // checks if the server sent an error
  if (!response.ok) {
    // shows the error message
    message.textContent = result.error;
    // stops here so the form is not cleared
    return;
  }

  // shows if the pet was added or updated
  message.textContent = editingId === null ? 'Pet added' : 'Pet updated';
  // clears the form and goes back to add mode
  resetForm();
  // reloads the table to show the change
  loadPets();
}

/**
 * Gets one pet from the API and puts its details into the form so it can be edited.
 * @param {number} id - the id of the pet to edit
 * @returns {Promise<void>} nothing is returned, the form is filled in
 */
async function editPet(id) {
  // sends a GET request to /api/pets/ plus the id to get just this one pet
  const response = await fetch(`/api/pets/${id}`);
  // converts the response into a variable
  const pet = await response.json();

  // puts the pet's name into the input
  document.getElementById('name').value = pet.name;
  // puts the pet's species into the input
  document.getElementById('species').value = pet.species;
  // puts the pet's age into the input
  document.getElementById('age').value = pet.age;
  // puts the pet's price into the input
  document.getElementById('price').value = pet.price;
  // ticks the checkbox if the pet is available, unticked if sold
  document.getElementById('available').checked = pet.available === 1;

  // remembers the id of the pet being edited
  editingId = id;
  // changes the save button to update pet
  saveButton.textContent = 'Update pet';
  // shows the cancel button so the user can go back
  cancelButton.hidden = false;
}

/**
 * Deletes a pet after the user confirms, then refreshes the table.
 * @param {number} id - the id of the pet to delete
 * @returns {Promise<void>} nothing is returned, the message and table are updated
 */
async function deletePet(id) {
  // asks the user to confirm, stops here if they click Cancel
  if (!confirm('Delete this pet?')) return;

  // sends a DELETE request to /api/pets/ plus the id
  await fetch(`/api/pets/${id}`, { method: 'DELETE' });

  // shows that the pet was deleted
  message.textContent = 'Pet deleted';
  // reloads the table so the pet is gone
  loadPets();
}

/**
 * Clears the form and goes back to add mode.
 * @returns {void} nothing is returned
 */
function resetForm() {
  // empties the form inputs
  form.reset();
  // no pet is being edited now
  editingId = null;
  // changes the save button back to add pet
  saveButton.textContent = 'Add pet';
  // hides the cancel button
  cancelButton.hidden = true;
}

// runs savePet when the form is submitted
form.addEventListener('submit', savePet);

// runs resetForm when the cancel button is clicked
cancelButton.addEventListener('click', resetForm);

// loads the pets when the page first opens
loadPets();