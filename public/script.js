/*
 * script.js  (GIVEN TO YOU - do not change the code)
 * YOUR TASK (Step 7):
 *   1. Replace this box with a file header comment (file name, what it does, your name, date).
 *   2. Add a JSDoc comment above EVERY function (what it does, @param, @returns).
 *   3. Add a line comment above every important line, in your own words.
 */

const form = document.getElementById('pet-form');
const tableBody = document.getElementById('pet-table-body');
const message = document.getElementById('message');
const saveButton = document.getElementById('save-button');
const cancelButton = document.getElementById('cancel-button');

let editingId = null;

async function loadPets() {
  const response = await fetch('/api/pets');
  const pets = await response.json();

  tableBody.innerHTML = '';

  pets.forEach((pet) => {
    const row = document.createElement('tr');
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
    tableBody.appendChild(row);
  });
}

async function savePet(event) {
  event.preventDefault();

  const pet = {
    name: document.getElementById('name').value,
    species: document.getElementById('species').value,
    age: Number(document.getElementById('age').value),
    price: Number(document.getElementById('price').value),
    available: document.getElementById('available').checked
  };

  const url = editingId === null ? '/api/pets' : `/api/pets/${editingId}`;
  const method = editingId === null ? 'POST' : 'PUT';

  const response = await fetch(url, {
    method: method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(pet)
  });
  const result = await response.json();

  if (!response.ok) {
    message.textContent = result.error;
    return;
  }

  message.textContent = editingId === null ? 'Pet added' : 'Pet updated';
  resetForm();
  loadPets();
}

async function editPet(id) {
  const response = await fetch(`/api/pets/${id}`);
  const pet = await response.json();

  document.getElementById('name').value = pet.name;
  document.getElementById('species').value = pet.species;
  document.getElementById('age').value = pet.age;
  document.getElementById('price').value = pet.price;
  document.getElementById('available').checked = pet.available === 1;

  editingId = id;
  saveButton.textContent = 'Update pet';
  cancelButton.hidden = false;
}

async function deletePet(id) {
  if (!confirm('Delete this pet?')) return;

  await fetch(`/api/pets/${id}`, { method: 'DELETE' });

  message.textContent = 'Pet deleted';
  loadPets();
}

function resetForm() {
  form.reset();
  editingId = null;
  saveButton.textContent = 'Add pet';
  cancelButton.hidden = true;
}

form.addEventListener('submit', savePet);

cancelButton.addEventListener('click', resetForm);

loadPets();
