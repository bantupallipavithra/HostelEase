
// ==========================================
// 1. BACKEND API URLS
// ==========================================

const COMPLAINT_API = "http://localhost:8080/api/complaints";
const STUDENT_API = "http://localhost:8080/api/students";


// ==========================================
// 2. GET HTML ELEMENTS
// ==========================================

const complaintTableBody = document.getElementById("complaintTableBody");

const addComplaintBtn = document.getElementById("addComplaintBtn");

const complaintModal = document.getElementById("complaintModal");
const modalTitle = document.getElementById("modalTitle");

const complaintForm = document.getElementById("complaintForm");

const studentSelect = document.getElementById("studentSelect");
const titleInput = document.getElementById("title");
const descriptionInput = document.getElementById("description");
const categorySelect = document.getElementById("category");

const saveComplaintBtn = document.getElementById("saveComplaintBtn");

const closeModalBtn = document.getElementById("closeModalBtn");
const cancelModalBtn = document.getElementById("cancelModalBtn");

// Delete modal elements
const deleteModal = document.getElementById("deleteModal");
const deleteMessage = document.getElementById("deleteMessage");

const closeDeleteModalBtn = document.getElementById("closeDeleteModalBtn");
const cancelDeleteBtn = document.getElementById("cancelDeleteBtn");
const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");


// ==========================================
// 3. GLOBAL VARIABLES
// ==========================================

let editingComplaintId = null;
let deletingComplaintId = null;


// ==========================================
// 4. LOAD STUDENTS INTO DROPDOWN
// ==========================================

async function loadStudents() {

    try {

        const response = await fetch(STUDENT_API);

        if (!response.ok) {
            throw new Error("Failed to load students");
        }

        const students = await response.json();

        studentSelect.innerHTML =
            '<option value="">Select Student</option>';

        if (students.length === 0) {

            studentSelect.innerHTML =
                '<option value="">No students available</option>';

            return;
        }

        students.forEach(student => {

            const option = document.createElement("option");

            option.value = student.id;

            option.textContent =
                `${student.name} (ID: ${student.id})`;

            studentSelect.appendChild(option);

        });

    } catch (error) {

        console.error("Error loading students:", error);

        studentSelect.innerHTML =
            '<option value="">Error loading students</option>';

    }

}


// ==========================================
// 5. LOAD ALL COMPLAINTS
// ==========================================

async function loadComplaints() {

    try {

        const response = await fetch(COMPLAINT_API);

        if (!response.ok) {
            throw new Error("Failed to load complaints");
        }

        const complaints = await response.json();

        complaintTableBody.innerHTML = "";

        if (complaints.length === 0) {

            complaintTableBody.innerHTML = `
                <tr>
                    <td colspan="8">No complaints found</td>
                </tr>
            `;

            return;
        }

        complaints.forEach(complaint => {

            const row = document.createElement("tr");

            const idCell = document.createElement("td");
            idCell.textContent = complaint.id;

            const studentCell = document.createElement("td");
            studentCell.textContent =
                complaint.student?.name || "Unknown";

            const titleCell = document.createElement("td");
            titleCell.textContent = complaint.title;

            const categoryCell = document.createElement("td");
            categoryCell.textContent = complaint.category;

            const descriptionCell = document.createElement("td");
            descriptionCell.textContent = complaint.description;

            const statusCell = document.createElement("td");
            statusCell.textContent = complaint.status;

            const dateCell = document.createElement("td");

            dateCell.textContent = complaint.createdAt
                ? new Date(complaint.createdAt).toLocaleString()
                : "-";

            const actionCell = document.createElement("td");

            // Edit button
            const editBtn = document.createElement("button");
            editBtn.textContent = "Edit";
            editBtn.style.backgroundColor = "#0284c7";
            editBtn.style.color = "white";

            editBtn.addEventListener("click", function () {
                editComplaint(complaint.id);
            });

            // Delete button
            const deleteBtn = document.createElement("button");
            deleteBtn.textContent = "Delete";
            deleteBtn.style.backgroundColor = "#dc2626";
            deleteBtn.style.color = "white";

            deleteBtn.addEventListener("click", function () {
                openDeleteModal(complaint.id);
            });

            // Update status button
            const statusBtn = document.createElement("button");
            statusBtn.textContent = "Update Status";
            statusBtn.style.backgroundColor = "#16a34a";
            statusBtn.style.color = "white";

            statusBtn.addEventListener("click", function () {
                updateComplaintStatus(complaint.id);
            });

            actionCell.appendChild(editBtn);
            actionCell.appendChild(deleteBtn);
            actionCell.appendChild(statusBtn);

            row.appendChild(idCell);
            row.appendChild(studentCell);
            row.appendChild(titleCell);
            row.appendChild(categoryCell);
            row.appendChild(descriptionCell);
            row.appendChild(statusCell);
            row.appendChild(dateCell);
            row.appendChild(actionCell);

            complaintTableBody.appendChild(row);

        });

    } catch (error) {

        console.error("Error loading complaints:", error);

        complaintTableBody.innerHTML = `
            <tr>
                <td colspan="8">Unable to load complaints</td>
            </tr>
        `;

    }

}


// ==========================================
// 6. OPEN ADD COMPLAINT MODAL
// ==========================================

addComplaintBtn.addEventListener("click", function () {

    editingComplaintId = null;

    complaintForm.reset();

    studentSelect.disabled = false;

    modalTitle.textContent = "Add New Complaint";

    saveComplaintBtn.textContent = "Save Complaint";

    complaintModal.style.display = "flex";

});


// ==========================================
// 7. CLOSE COMPLAINT MODAL
// ==========================================

function closeComplaintModal() {

    complaintModal.style.display = "none";

    complaintForm.reset();

    editingComplaintId = null;

    studentSelect.disabled = false;

}

closeModalBtn.addEventListener("click", closeComplaintModal);

cancelModalBtn.addEventListener("click", closeComplaintModal);

complaintModal.addEventListener("click", function (event) {

    if (event.target === complaintModal) {
        closeComplaintModal();
    }

});


// ==========================================
// 8. ADD OR UPDATE COMPLAINT
// ==========================================

complaintForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const studentId = studentSelect.value;

    const complaintData = {

        title: titleInput.value.trim(),

        description: descriptionInput.value.trim(),

        category: categorySelect.value

    };

    if (!complaintData.title ||
        !complaintData.description ||
        !complaintData.category) {

        alert("Please fill all complaint details.");

        return;
    }

    // Student selection is required only when adding
    if (editingComplaintId === null && !studentId) {

        alert("Please select a student.");

        return;
    }

    try {

        let url;
        let method;

        if (editingComplaintId === null) {

            // Add complaint
            url = `${COMPLAINT_API}/student/${studentId}`;

            method = "POST";

        } else {

            // Update complaint
            url = `${COMPLAINT_API}/${editingComplaintId}`;

            method = "PUT";

        }

        const response = await fetch(url, {

            method: method,

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(complaintData)

        });

        const result = await response.text();

        if (!response.ok) {
            throw new Error(result || "Complaint operation failed");
        }

        if (editingComplaintId === null) {

            alert("Complaint submitted successfully!");

        } else {

            alert("Complaint updated successfully!");

        }

        closeComplaintModal();

        await loadComplaints();

    } catch (error) {

        console.error("Complaint error:", error);

        alert(error.message);

    }

});


// ==========================================
// 9. EDIT COMPLAINT
// ==========================================

async function editComplaint(id) {

    try {

        const response = await fetch(`${COMPLAINT_API}/${id}`);

        if (!response.ok) {
            throw new Error("Failed to fetch complaint");
        }

        const complaint = await response.json();

        editingComplaintId = id;

        // Student association is preserved during editing
        studentSelect.value = complaint.student?.id || "";
        studentSelect.disabled = true;

        titleInput.value = complaint.title;

        descriptionInput.value = complaint.description;

        categorySelect.value = complaint.category;

        modalTitle.textContent = "Edit Complaint";

        saveComplaintBtn.textContent = "Update Complaint";

        complaintModal.style.display = "flex";

    } catch (error) {

        console.error("Edit complaint error:", error);

        alert(error.message);

    }

}


// ==========================================
// 10. UPDATE COMPLAINT STATUS
// ==========================================

async function updateComplaintStatus(id) {

    const status = prompt(
        "Enter complaint status:\nPENDING\nIN_PROGRESS\nRESOLVED"
    );

    if (status === null) {
        return;
    }

    const updatedStatus = status.trim().toUpperCase();

    const allowedStatuses = [
        "PENDING",
        "IN_PROGRESS",
        "RESOLVED"
    ];

    if (!allowedStatuses.includes(updatedStatus)) {

        alert(
            "Invalid status! Use PENDING, IN_PROGRESS or RESOLVED."
        );

        return;
    }

    try {

        const response = await fetch(
            `${COMPLAINT_API}/${id}/status?status=${encodeURIComponent(updatedStatus)}`,
            {
                method: "PATCH"
            }
        );

        const result = await response.text();

        if (!response.ok) {
            throw new Error(result || "Failed to update status");
        }

        alert("Complaint status updated successfully!");

        await loadComplaints();

    } catch (error) {

        console.error("Status update error:", error);

        alert(error.message);

    }

}


// ==========================================
// 11. OPEN DELETE CONFIRMATION MODAL
// ==========================================

function openDeleteModal(id) {

    deletingComplaintId = id;

    deleteMessage.textContent =
        `Are you sure you want to delete complaint ID ${id}?`;

    deleteModal.style.display = "flex";

}


// ==========================================
// 12. CLOSE DELETE MODAL
// ==========================================

function closeDeleteModal() {

    deleteModal.style.display = "none";

    deletingComplaintId = null;

}

closeDeleteModalBtn.addEventListener("click", closeDeleteModal);

cancelDeleteBtn.addEventListener("click", closeDeleteModal);

deleteModal.addEventListener("click", function (event) {

    if (event.target === deleteModal) {
        closeDeleteModal();
    }

});


// ==========================================
// 13. CONFIRM DELETE COMPLAINT
// ==========================================

confirmDeleteBtn.addEventListener("click", async function () {

    if (deletingComplaintId === null) {
        return;
    }

    try {

        const response = await fetch(
            `${COMPLAINT_API}/${deletingComplaintId}`,
            {
                method: "DELETE"
            }
        );

        const result = await response.text();

        if (!response.ok) {
            throw new Error(result || "Failed to delete complaint");
        }

        alert("Complaint deleted successfully!");

        closeDeleteModal();

        await loadComplaints();

    } catch (error) {

        console.error("Delete complaint error:", error);

        alert(error.message);

    }

});


// ==========================================
// 14. LOAD DATA WHEN PAGE OPENS
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    loadStudents();

    loadComplaints();

});
