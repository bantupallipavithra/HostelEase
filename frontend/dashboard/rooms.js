
const roomsContainer = document.getElementById("roomsContent");

// =====================================
// LOAD ALL ROOMS
// =====================================

async function loadRooms() {
    try {
        const response = await fetch(`${API_URL}/rooms`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Unable to fetch rooms");
        }

        const rooms = await response.json();

        if (!Array.isArray(rooms)) {
            throw new Error("Invalid room data received");
        }

        let content = `
            <div class="rooms-header">
                <h3>Room Records</h3>
                <button class="add-room-btn" id="addRoomButton">
                    + Add Room
                </button>
            </div>
        `;

        if (rooms.length === 0) {
            content += "<p>No rooms added yet.</p>";
            roomsContainer.innerHTML = content;
            return;
        }

        content += `
            <table class="data-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Room Number</th>
                        <th>Floor</th>
                        <th>Capacity</th>
                        <th>Occupied</th>
                        <th>Available</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
        `;

        rooms.forEach(room => {
            let statusClass = "status-available";

            if (room.status === "FULL") {
                statusClass = "status-full";
            } else if (room.status === "MAINTENANCE") {
                statusClass = "status-maintenance";
            }

            content += `
                <tr>
                    <td>${room.id ?? ""}</td>
                    <td>${escapeHtml(room.roomNumber)}</td>
                    <td>${room.floor}</td>
                    <td>${room.capacity}</td>
                    <td>${room.occupiedBeds}</td>
                    <td>${room.availableBeds}</td>

                    <td>
                        <span class="room-status ${statusClass}">
                            ${escapeHtml(room.status)}
                        </span>
                    </td>

                    <td>
                        <button class="room-edit-btn"
                            data-room-action="edit"
                            data-id="${room.id}">
                            Edit
                        </button>

                        ${room.status === "MAINTENANCE"
                            ? `
                                <button class="room-restore-btn"
                                    data-room-action="restore"
                                    data-id="${room.id}">
                                    Restore
                                </button>
                            `
                            : `
                                <button class="room-maintenance-btn"
                                    data-room-action="maintenance"
                                    data-id="${room.id}"
                                    ${room.occupiedBeds > 0 ? "disabled" : ""}>
                                    Maintenance
                                </button>
                            `
                        }

                        <button class="room-delete-btn"
                            data-room-action="delete"
                            data-id="${room.id}">
                            Delete
                        </button>
                    </td>
                </tr>
            `;
        });

        content += `
                </tbody>
            </table>
        `;

        roomsContainer.innerHTML = content;

    } catch (error) {
        console.error("Room Error:", error);

        roomsContainer.innerHTML =
            "<p>Unable to load room records.</p>";
    }
}

// =====================================
// ROOM BUTTON ACTIONS
// =====================================

roomsContainer.addEventListener("click", event => {
    const addButton = event.target.closest("#addRoomButton");

    if (addButton) {
        openRoomForm();
        return;
    }

    const button = event.target.closest("button[data-room-action]");

    if (!button || button.disabled) return;

    const id = button.dataset.id;
    const action = button.dataset.roomAction;

    if (action === "edit") editRoom(id);
    if (action === "delete") deleteRoom(id);
    if (action === "maintenance") markMaintenance(id);
    if (action === "restore") restoreRoom(id);
});

// =====================================
// ADD ROOM / EDIT ROOM FORM
// =====================================

function openRoomForm(room = null) {
    const isEdit = room !== null;

    const modal = document.createElement("div");
    modal.className = "modal-overlay";

    modal.innerHTML = `
        <div class="room-modal">
            <h2>${isEdit ? "Edit Room" : "Add New Room"}</h2>

            <form id="roomForm" autocomplete="off">

                <div class="room-form-group">
                    <label>Room Number</label>
                    <input type="text"
                        id="roomNumber"
                        autocomplete="off"
                        value="${isEdit ? escapeHtml(room.roomNumber) : ""}"
                        required>
                </div>

                <div class="room-form-group">
                    <label>Floor</label>
                    <input type="number"
                        id="roomFloor"
                        min="0"
                        value="${isEdit ? room.floor : ""}"
                        required>
                </div>

                <div class="room-form-group">
                    <label>Capacity</label>
                    <input type="number"
                        id="roomCapacity"
                        min="1"
                        value="${isEdit ? room.capacity : ""}"
                        required>
                </div>

                <div class="room-modal-actions">
                    <button type="button" class="cancel-room-btn">
                        Cancel
                    </button>

                    <button type="submit" class="save-room-btn">
                        ${isEdit ? "Save Changes" : "Add Room"}
                    </button>
                </div>

            </form>
        </div>
    `;

    document.body.appendChild(modal);

    modal.querySelector(".cancel-room-btn")
        .addEventListener("click", () => modal.remove());

    modal.addEventListener("click", event => {
        if (event.target === modal) modal.remove();
    });

    modal.querySelector("#roomForm")
        .addEventListener("submit", async event => {

            event.preventDefault();

            const roomData = {
                roomNumber: document.getElementById("roomNumber").value.trim(),
                floor: Number(document.getElementById("roomFloor").value),
                capacity: Number(document.getElementById("roomCapacity").value)
            };

            if (!roomData.roomNumber) {
                showMessage("Room number is required", "error");
                return;
            }

            if (!Number.isInteger(roomData.floor) || roomData.floor < 0) {
                showMessage("Floor cannot be negative", "error");
                return;
            }

            if (!Number.isInteger(roomData.capacity) || roomData.capacity < 1) {
                showMessage("Capacity must be at least 1", "error");
                return;
            }

            const saveButton = modal.querySelector(".save-room-btn");

            saveButton.disabled = true;
            saveButton.textContent = "Saving...";

            try {
                const url = isEdit
                    ? `${API_URL}/rooms/${room.id}`
                    : `${API_URL}/rooms`;

                const response = await fetch(url, {
                    method: isEdit ? "PUT" : "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify(roomData)
                });

                if (!response.ok) {
                    const message = await response.text();
                    throw new Error(message || "Unable to save room");
                }

                modal.remove();

                await loadRooms();
                await loadDashboard();

                showMessage(
                    isEdit
                        ? "Room updated successfully!"
                        : "Room added successfully!"
                );

            } catch (error) {
                console.error("Save Room Error:", error);

                saveButton.disabled = false;
                saveButton.textContent = isEdit
                    ? "Save Changes"
                    : "Add Room";

                showMessage(error.message, "error");
            }
        });
}

// =====================================
// EDIT ROOM
// =====================================

async function editRoom(id) {
    try {
        const response = await fetch(`${API_URL}/rooms/${id}`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Unable to fetch room details");
        }

        const room = await response.json();

        openRoomForm(room);

    } catch (error) {
        console.error("Edit Room Error:", error);
        showMessage(error.message, "error");
    }
}

// =====================================
// DELETE ROOM
// =====================================

async function deleteRoom(id) {
    showConfirm("Are you sure you want to delete this room?", async () => {
        try {
            const response = await fetch(`${API_URL}/rooms/${id}`, {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            if (!response.ok) {
                const error = await response.text();
                throw new Error(error || "Failed to delete room");
            }

            await loadRooms();
            await loadDashboard();

            showMessage("Room deleted successfully!");

        } catch (error) {
            showMessage(error.message, "error");
        }
    });
}

// =====================================
// MARK ROOM FOR MAINTENANCE
// =====================================

async function markMaintenance(id) {
    showConfirm("Mark this room as under maintenance?", async () => {
        try {
            const response = await fetch(
                `${API_URL}/rooms/${id}/maintenance`,
                {
                    method: "PATCH",
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                const message = await response.text();
                throw new Error(message || "Unable to mark room for maintenance");
            }

            await loadRooms();
            await loadDashboard();

            showMessage("Room marked for maintenance successfully!");

        } catch (error) {
            showMessage(error.message, "error");
        }
    });
}

// =====================================
// RESTORE ROOM
// =====================================

async function restoreRoom(id) {
    showConfirm("Restore this room from maintenance?", async () => {
        try {
            const response = await fetch(
                `${API_URL}/rooms/${id}/restore`,
                {
                    method: "PATCH",
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                }
            );

            if (!response.ok) {
                const message = await response.text();
                throw new Error(message || "Unable to restore room");
            }

            await loadRooms();
            await loadDashboard();

            showMessage("Room restored successfully!");

        } catch (error) {
            showMessage(error.message, "error");
        }
    });
}

// Initial room loading
loadRooms();
