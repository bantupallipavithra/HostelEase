const STUDENT_API = "http://localhost:8080/api/students";
const ROOM_API = "http://localhost:8080/api/rooms";

// Get HTML elements
const allocationForm = document.getElementById("allocationForm");
const studentSelect = document.getElementById("studentSelect");
const roomSelect = document.getElementById("roomSelect");
const allocationMessage = document.getElementById("allocationMessage");

const unallocatedStudentTable = document.getElementById("unallocatedStudentTable");
const availableRoomTable = document.getElementById("availableRoomTable");

// Load students who are not allocated to any room
async function loadUnallocatedStudents() {

    try {

        const response = await fetch(`${STUDENT_API}/unallocated`);

        if (!response.ok) {
            throw new Error("Failed to load students");
        }

        const students = await response.json();

        // Clear existing dropdown options
        studentSelect.innerHTML = '<option value="">Select Student</option>';

        // Clear existing table rows
        unallocatedStudentTable.innerHTML = "";

        if (students.length === 0) {

            studentSelect.innerHTML = '<option value="">No students available</option>';

            unallocatedStudentTable.innerHTML = `
                <tr>
                    <td colspan="5">No unallocated students found</td>
                </tr>
            `;

            return;
        }

        students.forEach(student => {

            // Add student to dropdown
            const option = document.createElement("option");

            option.value = student.id;
            option.textContent = `${student.name} (ID: ${student.id})`;

            studentSelect.appendChild(option);

            // Add student to table
            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${student.id}</td>
                <td>${student.name}</td>
                <td>${student.email}</td>
                <td>${student.course}</td>
                <td>${student.college}</td>
            `;

            unallocatedStudentTable.appendChild(row);

        });

    } catch (error) {

        console.error("Error loading students:", error);

        studentSelect.innerHTML = '<option value="">Error loading students</option>';

        unallocatedStudentTable.innerHTML = `
            <tr>
                <td colspan="5">Unable to load students</td>
            </tr>
        `;
    }
}

// Load rooms that have available beds
async function loadAvailableRooms() {

    try {

        const response = await fetch(ROOM_API);

        if (!response.ok) {
            throw new Error("Failed to load rooms");
        }

        const rooms = await response.json();

        // Filter rooms that have at least one available bed
        const availableRooms = rooms.filter(room => room.availableBeds > 0);

        // Clear existing dropdown options
        roomSelect.innerHTML = '<option value="">Select Room</option>';

        // Clear existing table rows
        availableRoomTable.innerHTML = "";

        if (availableRooms.length === 0) {

            roomSelect.innerHTML = '<option value="">No rooms available</option>';

            availableRoomTable.innerHTML = `
                <tr>
                    <td colspan="6">No rooms with available beds</td>
                </tr>
            `;

            return;
        }

        availableRooms.forEach(room => {

            // Add room to dropdown
            const option = document.createElement("option");

            option.value = room.id;
            option.textContent =
                `Room ${room.roomNumber} - ${room.availableBeds} beds available`;

            roomSelect.appendChild(option);

            // Add room to table
            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${room.roomNumber}</td>
                <td>${room.floor}</td>
                <td>${room.capacity}</td>
                <td>${room.occupiedBeds}</td>
                <td>${room.availableBeds}</td>
                <td>${room.status}</td>
            `;

            availableRoomTable.appendChild(row);

        });

    } catch (error) {

        console.error("Error loading rooms:", error);

        roomSelect.innerHTML = '<option value="">Error loading rooms</option>';

        availableRoomTable.innerHTML = `
            <tr>
                <td colspan="6">Unable to load rooms</td>
            </tr>
        `;
    }
}

// Handle room allocation form submission
allocationForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    // Get selected student and room IDs
    const studentId = studentSelect.value;
    const roomId = roomSelect.value;

    // Validate selections
    if (!studentId || !roomId) {

        allocationMessage.textContent =
            "Please select both student and room.";

        allocationMessage.style.color = "red";

        return;
    }

    try {

        const response = await fetch(
            `${STUDENT_API}/${studentId}/allocate-room/${roomId}`,
            {
                method: "PUT"
            }
        );

        const result = await response.text();

        if (!response.ok) {
            throw new Error(result || "Room allocation failed");
        }

        // Display success message
        allocationMessage.textContent = result;
        allocationMessage.style.color = "green";

        // Reload students and rooms
        await loadUnallocatedStudents();
        await loadAvailableRooms();

    } catch (error) {

        console.error("Allocation error:", error);

        allocationMessage.textContent = error.message;
        allocationMessage.style.color = "red";

    }

});

// Load students and rooms when the page opens
document.addEventListener("DOMContentLoaded", function () {

    loadUnallocatedStudents();

    loadAvailableRooms();

});