// ---------- LOGIN ----------
function login() {
    let u = document.getElementById("username").value.trim();
    let p = document.getElementById("password").value.trim();
    let role = document.getElementById("role").value;

    if (!u || !p || !role) {
        document.getElementById("error").innerText = "All fields required!";
        return;
    }

    if ((role === "admin" && u === "admin" && p === "1234") ||
        (role === "user" && u === "user" && p === "1234")) {

        localStorage.setItem("loggedIn", "true");
        localStorage.setItem("role", role);
        localStorage.setItem("username", u);
        window.location.href = "dashboard.html";
    } else {
        document.getElementById("error").innerText = "Invalid credentials!";
    }
}

function logout() {
    localStorage.clear();
    window.location.href = "login.html";
}

// ---------- AUTH ----------
if (["dashboard.html", "students.html", "profile.html"].some(p => window.location.pathname.includes(p))) {
    if (localStorage.getItem("loggedIn") !== "true") {
        window.location.href = "login.html";
    }
}

// ---------- THEME ----------
function toggleTheme() {
    document.body.classList.toggle("dark");
    localStorage.setItem("theme", document.body.classList.contains("dark") ? "dark" : "light");
}
if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark");
}

// ---------- NAV ----------
function goStudents() {
    window.location.href = "students.html";
}

// ---------- PROFILE ----------
let profileName = document.getElementById("profileName");
let profileRole = document.getElementById("profileRole");
if (profileName && profileRole) {
    profileName.innerText = localStorage.getItem("username");
    profileRole.innerText = "Role: " + localStorage.getItem("role");
}

// ---------- TOAST ----------
function showToast(msg) {
    let toast = document.getElementById("toast");
    if (!toast) return;
    toast.innerText = msg;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2500);
}

// ---------- ROLE UI CONTROL ----------
let role = localStorage.getItem("role");
let adminForm = document.getElementById("adminForm");
let actionHeader = document.getElementById("actionHeader");

if (role === "user") {
    if (adminForm) adminForm.style.display = "none";
    if (actionHeader) actionHeader.style.display = "none";
}

// ---------- CRUD ----------
let students = JSON.parse(localStorage.getItem("students")) || [];
let currentPage = 1;
let rowsPerPage = 5;

function addStudent() {
    let name = document.getElementById("name").value;
    let age = document.getElementById("age").value;
    let email = document.getElementById("email").value;

    students.push({ id: Date.now(), name, age, email });
    saveAndRefresh();
    showToast("Student Added ✅");
}

function displayStudents(list = students) {
    let table = document.getElementById("studentTable");
    if (!table) return;

    table.innerHTML = "";

    let start = (currentPage - 1) * rowsPerPage;
    let end = start + rowsPerPage;
    let paginated = list.slice(start, end);

    paginated.forEach(s => {
        if (role === "admin") {
            table.innerHTML += `
                <tr>
                    <td>${s.name}</td>
                    <td>${s.age}</td>
                    <td>${s.email}</td>
                    <td class="action-cell">
                        <button onclick="editStudent(${s.id})">Edit</button>
                        <button onclick="deleteStudent(${s.id})">Delete</button>
                    </td>
                </tr>
            `;
        } else {
            table.innerHTML += `
                <tr>
                    <td>${s.name}</td>
                    <td>${s.age}</td>
                    <td>${s.email}</td>
                </tr>
            `;
        }
    });

    let pageInfo = document.getElementById("pageInfo");
    if (pageInfo) pageInfo.innerText = `Page ${currentPage}`;
}

function deleteStudent(id) {
    if (confirm("Are you sure you want to delete this student?")) {
        students = students.filter(s => s.id !== id);
        saveAndRefresh();
        showToast("Student Deleted ❌");
    }
}

function editStudent(id) {
    let s = students.find(st => st.id === id);

    document.getElementById("editId").value = s.id;
    document.getElementById("name").value = s.name;
    document.getElementById("age").value = s.age;
    document.getElementById("email").value = s.email;

    document.getElementById("addBtn").style.display = "none";
    document.getElementById("updateBtn").style.display = "block";
    document.getElementById("formTitle").innerText = "Update Student";
}

function updateStudent() {
    let id = document.getElementById("editId").value;
    let index = students.findIndex(s => s.id == id);

    students[index].name = document.getElementById("name").value;
    students[index].age = document.getElementById("age").value;
    students[index].email = document.getElementById("email").value;

    document.getElementById("addBtn").style.display = "block";
    document.getElementById("updateBtn").style.display = "none";
    document.getElementById("formTitle").innerText = "Add Student";

    saveAndRefresh();
    showToast("Student Updated ✏️");
}

function saveAndRefresh() {
    localStorage.setItem("students", JSON.stringify(students));
    clearForm();
    displayStudents();
}

function clearForm() {
    if (document.getElementById("editId")) document.getElementById("editId").value = "";
    if (document.getElementById("name")) document.getElementById("name").value = "";
    if (document.getElementById("age")) document.getElementById("age").value = "";
    if (document.getElementById("email")) document.getElementById("email").value = "";
}

// SEARCH
function searchStudents() {
    let keyword = document.getElementById("searchInput").value.toLowerCase();
    let filtered = students.filter(s => s.name.toLowerCase().includes(keyword));
    currentPage = 1;
    displayStudents(filtered);
}

// FILTER
function filterStudents() {
    let age = document.getElementById("ageFilter").value;
    let filtered = age ? students.filter(s => s.age == age) : students;
    currentPage = 1;
    displayStudents(filtered);
}

// PAGINATION
function nextPage() {
    if (currentPage * rowsPerPage < students.length) {
        currentPage++;
        displayStudents();
    }
}

function prevPage() {
    if (currentPage > 1) {
        currentPage--;
        displayStudents();
    }
}

// AUTO LOAD
displayStudents();
