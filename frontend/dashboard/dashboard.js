
const API_URL = "http://localhost:8080/api";

document.addEventListener("DOMContentLoaded", () => {

    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    if (!token || role !== "ADMIN") {
        window.location.href = "../login/login.html";
        return;
    }

    const studentsContainer = document.getElementById("studentsContent");
    const roomsContainer = document.getElementById("roomsContent");

    loadDashboard();
    loadStudents();
    loadRooms();

    // =====================================
    // NORMAL MESSAGE - NO ALERT POPUPS
    // =====================================

    function showMessage(message, type = "success") {

        let messageBox = document.getElementById("dashboardMessage");

        if (!messageBox) {
            messageBox = document.createElement("div");
            messageBox.id = "dashboardMessage";

            messageBox.style.position = "fixed";
            messageBox.style.top = "20px";
            messageBox.style.left = "50%";
            messageBox.style.transform = "translateX(-50%)";
            messageBox.style.textAlign = "center";
            messageBox.style.zIndex = "99999";
            messageBox.style.padding = "14px 22px";
            messageBox.style.borderRadius = "8px";
            messageBox.style.fontWeight = "600";
            messageBox.style.boxShadow = "0 4px 15px rgba(0,0,0,0.12)";

            document.body.appendChild(messageBox);
        }

        messageBox.textContent = message;

        messageBox.style.background =
            type === "error" ? "#fde8e8" : "#e5f7ed";

        messageBox.style.color =
            type === "error" ? "#c62828" : "#16834a";

        clearTimeout(messageBox.timer);

        messageBox.timer = setTimeout(() => {
            messageBox.remove();
        }, 3000);
    }

    // =====================================
    // LOAD DASHBOARD STATISTICS
    // =====================================

    async function loadDashboard() {

        try {
            const response = await fetch(`${API_URL}/dashboard`, {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error("Unable to load dashboard");
            }

            const data = await response.json();

            document.getElementById("totalStudents").textContent =
                data.totalStudents;

            document.getElementById("totalRooms").textContent =
                data.totalRooms;

            document.getElementById("totalOccupiedBeds").textContent =
                data.totalOccupiedBeds;

            document.getElementById("pendingComplaints").textContent =
                data.pendingComplaints;

        } catch (error) {
            console.error("Dashboard Error:", error);
        }
    }

    // =====================================
    // LOAD ALL STUDENTS
    // =====================================

    async function loadStudents() {

        try {
            const response = await fetch(`${API_URL}/students`, {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error("Unable to fetch students");
            }

            const students = await response.json();

            if (!Array.isArray(students)) {
                throw new Error("Invalid student data received");
            }

            if (students.length === 0) {
                studentsContainer.innerHTML =
                    "<p>No students registered yet.</p>";
                return;
            }

            let table = `
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Phone</th>
                            <th>Course</th>
                            <th>College</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
            `;

            students.forEach(student => {

                table += `
                    <tr>
                        <td>${student.id ?? ""}</td>
                        <td>${escapeHtml(student.name)}</td>
                        <td>${escapeHtml(student.email)}</td>
                        <td>${escapeHtml(student.phone)}</td>
                        <td>${escapeHtml(student.course)}</td>
                        <td>${escapeHtml(student.college)}</td>
                        <td>
                            <button class="edit-btn"
                                data-action="edit"
                                data-id="${student.id}">
                                Edit
                            </button>

                            <button class="deactivate-btn"
                                data-action="delete"
                                data-id="${student.id}">
                                Delete
                            </button>
                        </td>
                    </tr>
                `;
            });

            table += `
                    </tbody>
                </table>
            `;

            studentsContainer.innerHTML = table;

        } catch (error) {
            console.error("Student Error:", error);

            studentsContainer.innerHTML =
                "<p>Unable to load student records.</p>";
        }
    }

    // =====================================
    // STUDENT BUTTON ACTIONS
    // =====================================

    studentsContainer.addEventListener("click", (event) => {

        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const id = button.dataset.id;
        const action = button.dataset.action;

        if (action === "edit") editStudent(id);
        if (action === "delete") deleteStudent(id);
    });

    // =====================================
    // EDIT STUDENT
    // =====================================

    async function editStudent(id) {

        try {
            const response = await fetch(`${API_URL}/students/${id}`, {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            });

            if (!response.ok) {
                throw new Error("Unable to fetch student details");
            }

            const student = await response.json();

            const modal = document.createElement("div");
            modal.className = "modal-overlay";

            modal.innerHTML = `
                <div class="edit-modal">
                    <h2>Edit Student</h2>

                    <form id="editStudentForm">

                        <div class="edit-form-group">
                            <label>Name</label>
                            <input type="text" id="editName" required>
                        </div>

                        <div class="edit-form-group">
                            <label>Email</label>
                            <input type="email" id="editEmail" required>
                        </div>

                        <div class="edit-form-group">
                            <label>Phone</label>
                            <input type="text" id="editPhone"
                                pattern="[0-9]{10}" required>
                        </div>

                        <div class="edit-form-group">
                            <label>Course</label>
                            <input type="text" id="editCourse" required>
                        </div>

                        <div class="edit-form-group">
                            <label>College</label>
                            <input type="text" id="editCollege" required>
                        </div>

                        <div class="edit-modal-actions">
                            <button type="button" class="cancel-edit-btn">
                                Cancel
                            </button>

                            <button type="submit" class="save-edit-btn">
                                Save Changes
                            </button>
                        </div>

                    </form>
                </div>
            `;

            document.body.appendChild(modal);

            document.getElementById("editName").value = student.name ?? "";
            document.getElementById("editEmail").value = student.email ?? "";
            document.getElementById("editPhone").value = student.phone ?? "";
            document.getElementById("editCourse").value = student.course ?? "";
            document.getElementById("editCollege").value = student.college ?? "";

            modal.querySelector(".cancel-edit-btn")
                .addEventListener("click", () => modal.remove());

            modal.addEventListener("click", event => {
                if (event.target === modal) modal.remove();
            });

            document.getElementById("editStudentForm")
                .addEventListener("submit", async event => {

                    event.preventDefault();

                    const updatedStudent = {
                        name: document.getElementById("editName").value.trim(),
                        email: document.getElementById("editEmail").value.trim(),
                        phone: document.getElementById("editPhone").value.trim(),
                        course: document.getElementById("editCourse").value.trim(),
                        college: document.getElementById("editCollege").value.trim()
                    };

                    if (Object.values(updatedStudent).some(value => !value)) {
                        showMessage("All fields are required", "error");
                        return;
                    }

                    if (!/^[0-9]{10}$/.test(updatedStudent.phone)) {
                        showMessage("Phone number must contain exactly 10 digits", "error");
                        return;
                    }

                    const saveButton = modal.querySelector(".save-edit-btn");

                    saveButton.disabled = true;
                    saveButton.textContent = "Saving...";

                    try {
                        const updateResponse = await fetch(
                            `${API_URL}/students/${id}`,
                            {
                                method: "PUT",
                                headers: {
                                    "Content-Type": "application/json",
                                    "Authorization": `Bearer ${token}`
                                },
                                body: JSON.stringify(updatedStudent)
                            }
                        );

                        if (!updateResponse.ok) {
                            const message = await updateResponse.text();
                            throw new Error(message || "Student update failed");
                        }

                        modal.remove();

                        await loadStudents();
                        await loadDashboard();

                        showMessage("Student updated successfully!");

                    } catch (error) {
                        console.error("Edit Error:", error);

                        saveButton.disabled = false;
                        saveButton.textContent = "Save Changes";

                        showMessage(error.message, "error");
                    }
                });

        } catch (error) {
            console.error("Edit Error:", error);
            showMessage(error.message, "error");
        }
    }

    // =====================================
    // DELETE STUDENT
    // =====================================

    async function deleteStudent(id) {

        const modal = document.createElement("div");
        modal.className = "modal-overlay";

        modal.innerHTML = `
            <div class="deactivate-modal">
                <h2>Delete Student?</h2>

                <p>
                    Are you sure you want to permanently delete
                    this student? This action cannot be undone.
                </p>

                <div class="deactivate-modal-actions">
                    <button type="button" class="cancel-deactivate-btn">
                        Cancel
                    </button>

                    <button type="button" class="confirm-deactivate-btn">
                        Yes, Delete
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        modal.querySelector(".cancel-deactivate-btn")
            .addEventListener("click", () => modal.remove());

        modal.addEventListener("click", event => {
            if (event.target === modal) modal.remove();
        });

        modal.querySelector(".confirm-deactivate-btn")
            .addEventListener("click", async () => {

                const button = modal.querySelector(".confirm-deactivate-btn");

                button.disabled = true;
                button.textContent = "Deleting...";

                try {
                    const response = await fetch(`${API_URL}/students/${id}`, {
                        method: "DELETE",
                        headers: {
                            "Authorization": `Bearer ${token}`
                        }
                    });

                    const message = await response.text();

                    if (!response.ok) {
                        throw new Error(message || "Unable to delete student");
                    }

                    modal.remove();

                    await loadStudents();
                    await loadDashboard();

                    showMessage(message || "Student deleted successfully!");

                } catch (error) {
                    console.error("Delete Error:", error);

                    button.disabled = false;
                    button.textContent = "Yes, Delete";

                    showMessage(error.message, "error");
                }
            });
    }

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
    // SAFE HTML TEXT
    // =====================================

    function escapeHtml(value) {

        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);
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

            showMessage("Room deleted successfully!");

            loadRooms();
            loadDashboard();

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

    // =====================================
    // LOGOUT
    // =====================================

    document.getElementById("logoutButton")
        .addEventListener("click", () => {

            localStorage.clear();

            window.location.href = "../login/login.html";
        });

});

function showConfirm(message, onConfirm, confirmText = "Yes, Continue") {

    const overlay = document.createElement("div");

    overlay.style.cssText = `
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 100000;
    `;

    overlay.innerHTML = `
        <div style="
            background: white;
            padding: 25px;
            border-radius: 12px;
            width: 350px;
            max-width: 90%;
            text-align: center;
        ">
            <h3 style="margin-bottom: 12px;">Confirm Action</h3>

            <p id="confirmMessage" style="margin-bottom: 22px;"></p>

            <button id="confirmYes" style="
                background: #dc3545;
                color: white;
                border: none;
                padding: 10px 20px;
                border-radius: 6px;
                cursor: pointer;
                margin-right: 10px;
            "></button>

            <button id="confirmNo" style="
                background: #6c757d;
                color: white;
                border: none;
                padding: 10px 20px;
                border-radius: 6px;
                cursor: pointer;
            ">Cancel</button>
        </div>
    `;

    overlay.querySelector("#confirmMessage").textContent = message;
    overlay.querySelector("#confirmYes").textContent = confirmText;

    document.body.appendChild(overlay);

    overlay.querySelector("#confirmNo").onclick = () => {
        overlay.remove();
    };

    overlay.querySelector("#confirmYes").onclick = async () => {
        overlay.remove();

        try {
            await onConfirm();
        } catch (error) {
            console.error("Confirmation Action Error:", error);
        }
    };
}
