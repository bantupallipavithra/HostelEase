
const allocationsContainer = document.getElementById("allocationsContent");


// Load active allocations
async function loadAllocations() {
    try {
        const response = await fetch(`${API_URL}/students`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Unable to load students");
        }

        const students = await response.json();

        let allocations = [];

        for (const student of students) {
            const allocationResponse = await fetch(
                `${API_URL}/room-allocations/student/${student.id}/current`,
                {
                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                }
            );

            if (allocationResponse.ok) {
                const responseText = await allocationResponse.text();

                if (responseText.trim()) {
                    const allocation = JSON.parse(responseText);

                    if (allocation && allocation.id) {
                        allocations.push(allocation);
                    }
                }
            } else if (allocationResponse.status !== 404) {
                console.error(
                    `Failed to load allocation for student ${student.id}:`,
                    allocationResponse.status,
                    await allocationResponse.text()
                );
            }
        }

        displayAllocations(allocations);

    } catch (error) {
        console.error("Allocation Error:", error);

        allocationsContainer.innerHTML =
            "<p>Unable to load room allocations.</p>";
    }
}


// Display allocations

function displayAllocations(allocations) {

    let content = `
        <div class="allocations-header">
    <div>
        <h3>Room Allocations</h3>
        <p>Manage student room assignments</p>
    </div>

    <button id="allocateRoomBtn" class="allocate-room-btn">
        <span>+</span> Allocate Room
    </button>
</div>
    `;

    if (allocations.length === 0) {
        content += "<p>No active room allocations found.</p>";
        allocationsContainer.innerHTML = content;
        return;
    }

    content += `
        <table class="data-table">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Student</th>
                    <th>Email</th>
                    <th>Room</th>
                    <th>Floor</th>
                    <th>Allocated Date</th>
                    <th>Status</th>
                    <th>Action</th>
                </tr>
            </thead>
            <tbody>
    `;

    allocations.forEach(allocation => {
        content += `
            <tr>
                <td>${allocation.id}</td>
                <td>${escapeHtml(allocation.student?.name || "-")}</td>
                <td>${escapeHtml(allocation.student?.email || "-")}</td>
                <td>${escapeHtml(allocation.room?.roomNumber || "-")}</td>
                <td>${allocation.room?.floor ?? "-"}</td>
                <td>
                    ${allocation.allocationDate
                        ? new Date(allocation.allocationDate).toLocaleDateString()
                        : "-"}
                </td>
                <td>
                    <span class="status-available">ACTIVE</span>
                </td>
                <td>
                    <button
                        class="vacate-allocation-btn"
                        data-id="${allocation.id}">
                        Vacate
                    </button>
                </td>
            </tr>
        `;
    });

    content += `
            </tbody>
        </table>
    `;

    allocationsContainer.innerHTML = content;
}


 // Refresh and Vacate button actions
allocationsContainer.addEventListener("click", event => {


    if (event.target.id === "allocateRoomBtn") {
        openAllocateModal();
    }

    const vacateButton = event.target.closest(".vacate-allocation-btn");

    if (vacateButton) {
        const allocationId = vacateButton.dataset.id;
        vacateAllocation(allocationId);
    }
});

// Vacate room
async function vacateAllocation(allocationId) {

    showConfirm(
        "Are you sure you want to vacate this room?",
        async () => {
            try {
                const response = await fetch(
                    `${API_URL}/room-allocations/${allocationId}/vacate`,
                    {
                        method: "PATCH",
                        headers: {
                            "Authorization": `Bearer ${token}`
                        }
                    }
                );

                if (!response.ok) {
                    const message = await response.text();
                    throw new Error(message || "Unable to vacate room");
                }

                await loadAllocations();
                await loadDashboard();

                showMessage("Room vacated successfully!");

            } catch (error) {
                showMessage(error.message, "error");
            }
        },
        "Yes, Vacate"
    );
}


// Open Allocate Room Modal
async function openAllocateModal() {

    try {
        const [studentResponse, roomResponse] = await Promise.all([
            fetch(`${API_URL}/students`, {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }),

            fetch(`${API_URL}/rooms`, {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            })
        ]);

        if (!studentResponse.ok || !roomResponse.ok) {
            throw new Error("Unable to load students or rooms");
        }

        const students = await studentResponse.json();
        const rooms = await roomResponse.json();

        const availableRooms = rooms.filter(room =>
            room.status !== "MAINTENANCE" &&
            room.availableBeds > 0
        );

        const modal = document.createElement("div");
        modal.className = "modal-overlay";

        modal.innerHTML = `
            <div class="allocation-modal">

                <h2>Allocate Room</h2>

                <div class="allocation-form-group">
                    <label for="allocationStudent">Select Student</label>

                    <select id="allocationStudent" required>
                        <option value="">Choose Student</option>
                        ${students.map(student => `
                            <option value="${student.id}">
                                ${escapeHtml(student.name)}
                                (ID: ${student.id})
                            </option>
                        `).join("")}
                    </select>
                </div>

                <div class="allocation-form-group">
                    <label for="allocationRoom">Select Room</label>

                    <select id="allocationRoom" required>
                        <option value="">Choose Available Room</option>
                        ${availableRooms.map(room => `
                            <option value="${room.id}">
                                Room ${escapeHtml(room.roomNumber)}
                                - Floor ${room.floor}
                                - ${room.availableBeds} Beds Available
                            </option>
                        `).join("")}
                    </select>
                </div>

                ${students.length === 0
                    ? "<p>No students found.</p>"
                    : ""}

                ${availableRooms.length === 0
                    ? "<p>No rooms with available beds.</p>"
                    : ""}

                <div class="allocation-modal-actions">
                    <button type="button" class="allocation-cancel-btn">
                        Cancel
                    </button>

                    <button type="button" class="allocation-save-btn"
                        ${students.length === 0 || availableRooms.length === 0
                            ? "disabled"
                            : ""}>
                        Allocate Room
                    </button>
                </div>

            </div>
        `;

        document.body.appendChild(modal);

        modal.querySelector(".allocation-cancel-btn")
            .addEventListener("click", () => modal.remove());

        modal.addEventListener("click", event => {
            if (event.target === modal) modal.remove();
        });

        modal.querySelector(".allocation-save-btn")
            .addEventListener("click", () => {
                allocateSelectedRoom(modal);
            });

    } catch (error) {
        console.error("Allocation Modal Error:", error);
        showMessage(error.message, "error");
    }
}

// Allocate selected student to selected room
async function allocateSelectedRoom(modal) {

    const studentId = modal.querySelector("#allocationStudent").value;
    const roomId = modal.querySelector("#allocationRoom").value;

    if (!studentId || !roomId) {
        showMessage("Please select both student and room", "error");
        return;
    }

    const saveButton = modal.querySelector(".allocation-save-btn");
    saveButton.disabled = true;
    saveButton.textContent = "Allocating...";

    try {
        const response = await fetch(
            `${API_URL}/room-allocations/student/${studentId}/room/${roomId}`,
            {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        if (!response.ok) {
            const message = await response.text();
            throw new Error(message || "Unable to allocate room");
        }

        modal.remove();

        await loadAllocations();
        await loadDashboard();

        showMessage("Room allocated successfully!");

    } catch (error) {
        showMessage(error.message, "error");

        saveButton.disabled = false;
        saveButton.textContent = "Allocate Room";
    }
}

// Initial load
loadAllocations();
