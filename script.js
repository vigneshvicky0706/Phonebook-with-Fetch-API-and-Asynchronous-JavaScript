const API_URL = "https://jsonplaceholder.typicode.com/users";

let contacts = [];
let filteredContacts = [];
let isSearching = false;

let currentPage = 1;
const itemsPerPage = 10;

// Names & cities
const maleNames = ["Arun","Karthik","Ravi","Vijay","Ajith","Rahul","Suresh","Manoj"];
const femaleNames = ["Priya","Anitha","Divya","Kavya","Sneha","Meena","Pooja","Nithya"];
const lastNames = ["Kumar","Sharma","Iyer","Reddy","Singh","Patel","Nair"];
const cities = ["Chennai","Bangalore","Hyderabad","Mumbai","Delhi","Pune","Coimbatore"];

// 🔊 Click sound
const clickSound = document.getElementById("clickSound");
document.addEventListener("click", e => {
  if (e.target.tagName === "BUTTON") {
    clickSound.currentTime = 0;
    clickSound.play().catch(() => {});
  }
});

// 📞 Lottie
lottie.loadAnimation({
  container: document.getElementById("lottiePhone"),
  renderer: "svg",
  loop: true,
  autoplay: true,
  path: "https://assets9.lottiefiles.com/packages/lf20_0fhlytwe.json"
});

// Fetch API contacts
document.addEventListener("DOMContentLoaded", fetchContacts);

async function fetchContacts() {
  const res = await fetch(API_URL);
  const data = await res.json();

  contacts.push(
    ...data.map(u => ({
      id: u.id,
      name: u.name,
      phone: u.phone,
      gender: "Male",
      city: "Chennai"
    }))
  );

  sortContacts();
  renderPaginatedContacts();
}

// Generate 100 realistic contacts
function generate100Contacts() {
  for (let i = 0; i < 100; i++) {
    const isMale = Math.random() > 0.5;
    const first = isMale
      ? maleNames[Math.floor(Math.random() * maleNames.length)]
      : femaleNames[Math.floor(Math.random() * femaleNames.length)];
    const last = lastNames[Math.floor(Math.random() * lastNames.length)];
    const city = cities[Math.floor(Math.random() * cities.length)];

    contacts.push({
      id: Date.now() + i,
      name: `${first} ${last}`,
      phone: "9" + Math.floor(100000000 + Math.random() * 900000000),
      gender: isMale ? "Male" : "Female",
      city
    });
  }

  sortContacts();
  currentPage = 1;
  renderPaginatedContacts();
}

// Sort A–Z
function sortContacts() {
  contacts.sort((a, b) => a.name.localeCompare(b.name));
}

// Pagination render
function renderPaginatedContacts() {
  const list = document.getElementById("contactList");
  list.innerHTML = "";

  const source = isSearching ? filteredContacts : contacts;

  const start = (currentPage - 1) * itemsPerPage;
  const pageItems = source.slice(start, start + itemsPerPage);

  pageItems.forEach(c => {
    const li = document.createElement("li");
    li.innerHTML = `
      <strong>${c.name}</strong>
      <div>${c.phone}</div>
      <small>${c.gender} • ${c.city}</small>
      <div class="actions">
        <button onclick="editContact(${c.id})">Edit</button>
        <button onclick="deleteContact(${c.id})">Delete</button>
      </div>
    `;
    list.appendChild(li);
  });

  document.getElementById("pageInfo").textContent =
    `Page ${currentPage} of ${Math.ceil(source.length / itemsPerPage)}`;
}

function nextPage() {
  const source = isSearching ? filteredContacts : contacts;
  if (currentPage < Math.ceil(source.length / itemsPerPage)) {
    currentPage++;
    renderPaginatedContacts();
  }
}

function prevPage() {
  if (currentPage > 1) {
    currentPage--;
    renderPaginatedContacts();
  }
}

// Add / Update
document.getElementById("contactForm").addEventListener("submit", e => {
  e.preventDefault();

  const id = document.getElementById("contactId").value;
  const name = document.getElementById("name").value;
  const phone = document.getElementById("phone").value;

  if (id) {
    const c = contacts.find(x => x.id == id);
    c.name = name;
    c.phone = phone;
  } else {
    contacts.push({
      id: Date.now(),
      name,
      phone,
      gender: "Male",
      city: "Chennai"
    });
  }

  sortContacts();
  isSearching = false;
  currentPage = 1;
  renderPaginatedContacts();

  e.target.reset();
  document.getElementById("contactId").value = "";
});

// Edit
function editContact(id) {
  const c = contacts.find(x => x.id === id);
  document.getElementById("contactId").value = c.id;
  document.getElementById("name").value = c.name;
  document.getElementById("phone").value = c.phone;
}

// Delete
function deleteContact(id) {
  contacts = contacts.filter(c => c.id !== id);
  isSearching = false;
  renderPaginatedContacts();
}

// ✅ FIXED SEARCH (STABLE)
document.getElementById("search").addEventListener("input", e => {
  const val = e.target.value.toLowerCase();

  if (val === "") {
    isSearching = false;
    currentPage = 1;
    renderPaginatedContacts();
    return;
  }

  isSearching = true;
  filteredContacts = contacts.filter(c =>
    c.name.toLowerCase().includes(val) ||
    c.phone.includes(val)
  );

  currentPage = 1;
  renderPaginatedContacts();
});
