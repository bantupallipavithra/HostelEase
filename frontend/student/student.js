
// Backend API URL
const API_URL = "http://localhost:8080/api/students";

// Store the ID of the student being edited
let editingStudentId = null;

// Store the ID of the student selected for deletion
let deletingStudentId = null;

// ========================================
// LOAD ALL STUDENTS
// ========================================

async function loadStudents() {

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to fetch students");
        }

        const students = await response.json();

        displayStudents(students);

    } catch (error) {

        console.error("Student Error:", error);

        document.getElementById("studentTableBody").innerHTML =
            `<tr><td colspan="7">Unable to load students. Please check the backend.</td></tr>`;

    }
}


// ========================================
// DISPLAY STUDENTS IN TABLE
// ========================================

function displayStudents(students) {

    const tableBody = document.getElementById("studentTableBody");

    tableBody.innerHTML = "";

    if (students.length === 0) {

        tableBody.innerHTML =
            `<tr><td colspan="7">No students found</td></tr>`;

        return;
    }

    students.forEach(student => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${student.id}</td>
            <td>${student.name}</td>
            <td>${student.email}</td>
            <td>${student.phone}</td>
            <td>${student.course}</td>
            <td>${student.college}</td>
            <td>
                <button onclick="editStudent(${student.id})">Edit</button>
                <button onclick="deleteStudent(${student.id})">Delete</button>
            </td>
        `;

        tableBody.appendChild(row);

    });

}


// ========================================
// GET MODAL ELEMENTS
// ========================================

const studentModal = document.getElementById("studentModal");

const addStudentBtn = document.getElementById("addStudentBtn");

const closeModalBtn = document.getElementById("closeModalBtn");

const cancelModalBtn = document.getElementById("cancelModalBtn");

const addStudentForm = document.getElementById("addStudentForm");

// Delete Modal Elements
const deleteModal = document.getElementById("deleteModal");

const closeDeleteModalBtn = document.getElementById("closeDeleteModalBtn");

const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");

const cancelDeleteBtn = document.getElementById("cancelDeleteBtn");


// ========================================
// OPEN ADD STUDENT MODAL
// ========================================

addStudentBtn.addEventListener("click", function () {

    // Reset editing mode
    editingStudentId = null;

    addStudentForm.reset();

    document.getElementById("modalTitle").textContent = "Add New Student";

    document.getElementById("saveStudentBtn").textContent = "Save Student";

    studentModal.style.display = "flex";

});


// ========================================
// CLOSE MODAL
// ========================================

function closeStudentModal() {

    studentModal.style.display = "none";

    addStudentForm.reset();

    editingStudentId = null;

    document.getElementById("modalTitle").textContent = "Add New Student";

    document.getElementById("saveStudentBtn").textContent = "Save Student";

}


// Close using X button
closeModalBtn.addEventListener("click", closeStudentModal);


// Close using Cancel button
cancelModalBtn.addEventListener("click", closeStudentModal);


// Close when clicking outside
studentModal.addEventListener("click", function (event) {

    if (event.target === studentModal) {
        closeStudentModal();
    }

});


// ========================================
// EDIT STUDENT
// ========================================

async function editStudent(studentId) {

    try {

        // Fetch student details by ID
        const response = await fetch(`${API_URL}/${studentId}`);

        if (!response.ok) {
            throw new Error("Failed to fetch student details");
        }

        const student = await response.json();

        // Store the selected student ID
        editingStudentId = studentId;

        // Fill existing student details
        document.getElementById("name").value = student.name;

        document.getElementById("email").value = student.email;

        document.getElementById("phone").value = student.phone;

        document.getElementById("course").value = student.course;

        document.getElementById("college").value = student.college;

        // Update modal title
        document.getElementById("modalTitle").textContent = "Edit Student";

        // Update button text
        document.getElementById("saveStudentBtn").textContent = "Update Student";

        // Open modal
        studentModal.style.display = "flex";

    } catch (error) {

        console.error("Edit Student Error:", error);

        alert("Unable to load student details: " + error.message);

    }

}


// ========================================
// ADD / UPDATE STUDENT
// ========================================

addStudentForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    // Collect form data
    const studentData = {

        name: document.getElementById("name").value.trim(),

        email: document.getElementById("email").value.trim(),

        phone: document.getElementById("phone").value.trim(),

        course: document.getElementById("course").value.trim(),

        college: document.getElementById("college").value.trim()

    };

    // Determine operation
    const isEditing = editingStudentId !== null;

    const url = isEditing
        ? `${API_URL}/${editingStudentId}`
        : API_URL;

    const method = isEditing ? "PUT" : "POST";

    try {

        // Send request to Spring Boot
        const response = await fetch(url, {

            method: method,

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(studentData)

        });

        if (!response.ok) {

            const errorMessage = await response.text();

            throw new Error(errorMessage || "Student operation failed");

        }

        // Show correct success message
        if (isEditing) {

            alert("Student updated successfully!");

        } else {

            alert("Student added successfully!");

        }

        // Reset form and modal
        closeStudentModal();

        // Refresh student list
        await loadStudents();

    } catch (error) {

        console.error("Student Operation Error:", error);

        alert("Unable to save student: " + error.message);

    }

});

// ========================================
// DELETE STUDENT
// ========================================

// Open Delete Confirmation Modal
function deleteStudent(studentId) {

    deletingStudentId = studentId;

    deleteModal.style.display = "flex";

}


// Close Delete Modal
function closeDeleteModal() {

    deleteModal.style.display = "none";

    deletingStudentId = null;

}


// Close using X button
closeDeleteModalBtn.addEventListener("click", function () {

    closeDeleteModal();

});


// Close using Cancel button
cancelDeleteBtn.addEventListener("click", function () {

    closeDeleteModal();

});


// Close when clicking outside
deleteModal.addEventListener("click", function (event) {

    if (event.target === deleteModal) {

        closeDeleteModal();

    }

});


// Confirm and Delete Student
confirmDeleteBtn.addEventListener("click", async function () {

    if (deletingStudentId === null) {
        return;
    }

    try {

        const response = await fetch(`${API_URL}/${deletingStudentId}`, {

            method: "DELETE"

        });

        if (!response.ok) {

            const errorMessage = await response.text();

            throw new Error(errorMessage || "Failed to delete student");

        }

        alert("Student deleted successfully!");

        closeDeleteModal();

        await loadStudents();

    } catch (error) {

        console.error("Delete Student Error:", error);

        alert("Unable to delete student: " + error.message);

    }

});


// ========================================
// LOAD STUDENTS WHEN PAGE OPENS
// ========================================

loadStudents();
