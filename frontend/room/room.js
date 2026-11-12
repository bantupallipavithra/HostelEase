
// Backend API URL
const API_URL = "http://localhost:8080/api/rooms";

// ========================================
// LOAD ALL ROOMS
// ========================================

async function loadRooms() {

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to fetch rooms");
        }

        const rooms = await response.json();

        displayRooms(rooms);

    } catch (error) {

        console.error("Room Error:", error);

        document.getElementById("roomTableBody").innerHTML =
            `<tr><td colspan="8">Unable to load rooms. Please check the backend.</td></tr>`;

    }
}


// ========================================
// DISPLAY ROOMS IN TABLE
// ========================================

function displayRooms(rooms) {

    const tableBody = document.getElementById("roomTableBody");

    tableBody.innerHTML = "";

    if (rooms.length === 0) {

        tableBody.innerHTML =
            `<tr><td colspan="8">No rooms found</td></tr>`;

        return;
    }

    rooms.forEach(room => {

        const statusClass = room.status === "FULL"
            ? "status-full"
            : "status-available";

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${room.id}</td>
            <td>${room.roomNumber}</td>
            <td>${room.floor}</td>
            <td>${room.capacity}</td>
            <td>${room.occupiedBeds}</td>
            <td>${room.availableBeds}</td>
            <td>
                <span class="status ${statusClass}">
                    ${room.status}
                </span>
            </td>
            <td>
                <button class="edit-btn" onclick="editRoom(${room.id})">Edit</button>
                <button class="delete-btn" onclick="openDeleteModal(${room.id})">
                         Delete
                    </button>
            </td>
        `;

        tableBody.appendChild(row);

    });

}


// ========================================
// ROOM MODAL ELEMENTS
// ========================================

const roomModal = document.getElementById("roomModal");

const addRoomBtn = document.getElementById("addRoomBtn");

const closeModalBtn = document.getElementById("closeModalBtn");

const cancelModalBtn = document.getElementById("cancelModalBtn");

const roomForm = document.getElementById("roomForm");

// Store the ID of the room being edited
let editingRoomId = null;

// Delete Modal Elements
const deleteModal = document.getElementById("deleteModal");

const closeDeleteModalBtn = document.getElementById("closeDeleteModalBtn");

const cancelDeleteBtn = document.getElementById("cancelDeleteBtn");

const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");

const deleteMessage = document.getElementById("deleteMessage");

// Store the ID of the room being deleted
let deletingRoomId = null;

// ========================================
// OPEN ADD ROOM MODAL
// ========================================

addRoomBtn.addEventListener("click", function () {

    editingRoomId = null;

    roomForm.reset();

    document.getElementById("modalTitle").textContent = "Add New Room";

    document.getElementById("saveRoomBtn").textContent = "Save Room";

    roomModal.style.display = "flex";

});


// ========================================
// CLOSE ROOM MODAL
// ========================================

function closeRoomModal() {

    roomModal.style.display = "none";

    roomForm.reset();

    editingRoomId = null;

    document.getElementById("modalTitle").textContent = "Add New Room";

    document.getElementById("saveRoomBtn").textContent = "Save Room";

}


// Close using X button
closeModalBtn.addEventListener("click", closeRoomModal);


// Close using Cancel button
cancelModalBtn.addEventListener("click", closeRoomModal);


// Close when clicking outside
roomModal.addEventListener("click", function (event) {

    if (event.target === roomModal) {
        closeRoomModal();
    }

});


// ========================================
// ADD / UPDATE ROOM
// ========================================

roomForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    // Collect form data
    const roomData = {

        roomNumber: document.getElementById("roomNumber").value.trim(),

        floor: Number(document.getElementById("floor").value),

        capacity: Number(document.getElementById("capacity").value),

        occupiedBeds: Number(document.getElementById("occupiedBeds").value)

    };

    try {

        let url;
        let method;

        // Decide whether to ADD or UPDATE
        if (editingRoomId === null) {

            url = API_URL;
            method = "POST";

        } else {

            url = `${API_URL}/${editingRoomId}`;
            method = "PUT";

        }

        // Send request to Spring Boot
        const response = await fetch(url, {

            method: method,

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(roomData)

        });

        if (!response.ok) {

            const errorMessage = await response.text();

            throw new Error(errorMessage || "Room operation failed");

        }

        // Success message
        if (editingRoomId === null) {

            alert("Room added successfully!");

        } else {

            alert("Room updated successfully!");

        }

        // Close modal and reset form
        closeRoomModal();

        // Refresh room table
        await loadRooms();

    } catch (error) {

        console.error("Room Error:", error);

        alert("Unable to save room: " + error.message);

    }

});


// ========================================
// OPEN DELETE CONFIRMATION MODAL
// ========================================

function openDeleteModal(roomId) {

    deletingRoomId = roomId;

    deleteMessage.textContent =
        `Are you sure you want to delete Room ID ${roomId}?`;

    deleteModal.style.display = "flex";

}


// ========================================
// CLOSE DELETE CONFIRMATION MODAL
// ========================================

function closeDeleteModal() {

    deleteModal.style.display = "none";

    deletingRoomId = null;

}


// ========================================
// DELETE ROOM
// ========================================

confirmDeleteBtn.addEventListener("click", async function () {

    if (deletingRoomId === null) {
        return;
    }

    try {

        const response = await fetch(`${API_URL}/${deletingRoomId}`, {

            method: "DELETE"

        });

        if (!response.ok) {

            const errorMessage = await response.text();

            throw new Error(errorMessage || "Failed to delete room");

        }

        alert("Room deleted successfully!");

        // Close confirmation modal
        closeDeleteModal();

        // Refresh room table
        await loadRooms();

    } catch (error) {

        console.error("Delete Room Error:", error);

        alert("Unable to delete room: " + error.message);

    }

});


// Close using X button
closeDeleteModalBtn.addEventListener("click", closeDeleteModal);


// Close using Cancel button
cancelDeleteBtn.addEventListener("click", closeDeleteModal);


// Close when clicking outside
deleteModal.addEventListener("click", function (event) {

    if (event.target === deleteModal) {
        closeDeleteModal();
    }

});


// ========================================
// EDIT ROOM
// ========================================

async function editRoom(roomId) {

    try {

        // Get existing room details from backend
        const response = await fetch(`${API_URL}/${roomId}`);

        if (!response.ok) {
            throw new Error("Failed to fetch room details");
        }

        const room = await response.json();

        // Store the room ID
        editingRoomId = roomId;

        // Fill the form with existing room details
        document.getElementById("roomNumber").value = room.roomNumber;

        document.getElementById("floor").value = room.floor;

        document.getElementById("capacity").value = room.capacity;

        document.getElementById("occupiedBeds").value = room.occupiedBeds;

        // Change modal title and button text
        document.getElementById("modalTitle").textContent = "Edit Room";

        document.getElementById("saveRoomBtn").textContent = "Update Room";

        // Open modal
        roomModal.style.display = "flex";

    } catch (error) {

        console.error("Edit Room Error:", error);

        alert("Unable to load room details: " + error.message);

    }

}


// ========================================
// LOAD ROOMS WHEN PAGE OPENS
// ========================================

loadRooms();
