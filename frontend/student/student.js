
// Sidebar Navigation
const menuItems = document.querySelectorAll(".menu-item");
const sections = document.querySelectorAll(".dashboard-section");
const pageTitle = document.getElementById("pageTitle");

menuItems.forEach(item => {

    item.addEventListener("click", () => {

        // Remove active class from all menu items
        menuItems.forEach(menu => {
            menu.classList.remove("active");
        });

        // Hide all sections
        sections.forEach(section => {
            section.classList.remove("active");
        });

        // Activate selected menu
        item.classList.add("active");

        // Show selected section
        const sectionId = item.dataset.section;

        document.getElementById(sectionId).classList.add("active");

        // Update page title
        pageTitle.textContent = item.textContent.trim();
    });

});

// Logout
document.getElementById("logoutButton").addEventListener("click", () => {

    localStorage.clear();

    window.location.href = "../login/login.html";

});
const API_URL = "http://localhost:8080/api";
const token = localStorage.getItem("token");

let currentStudent = null;

// Escape HTML to safely display text

function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

async function loadStudentProfile() {
    try {
        const response = await fetch(`${API_URL}/students/me`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Unable to load student profile");
        }

        currentStudent = await response.json();

document.getElementById("studentName").textContent =
    currentStudent.name;
  
displayStudentProfile();     
    } catch (error) {
        console.error("Profile Error:", error);
    }
}
function displayStudentProfile() {

    const profileSection = document.getElementById("profile");

    profileSection.innerHTML = `
        <h2>My Profile</h2>

        <div class="profile-card">

            <div class="profile-detail">
                <label>Full Name</label>
                <p id="profileName"></p>
            </div>

            <div class="profile-detail">
                <label>Email Address</label>
                <p id="profileEmail"></p>
            </div>

            <div class="profile-detail">
                <label>Phone Number</label>
                <p id="profilePhone"></p>
            </div>

            <div class="profile-detail">
                <label>Course</label>
                <p id="profileCourse"></p>
            </div>

            <div class="profile-detail">
                <label>College</label>
                <p id="profileCollege"></p>
            </div>

        </div>
    `;

    document.getElementById("profileName").textContent =
        currentStudent.name || "-";

    document.getElementById("profileEmail").textContent =
        currentStudent.email || "-";

    document.getElementById("profilePhone").textContent =
        currentStudent.phone || "-";

    document.getElementById("profileCourse").textContent =
        currentStudent.course || "-";

    document.getElementById("profileCollege").textContent =
        currentStudent.college || "-";
}


async function loadMyRoom() {

    const roomSection = document.getElementById("room");

    try {
        const response = await fetch(
            `${API_URL}/room-allocations/my/current`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        if (response.status === 404) {
            roomSection.innerHTML = `
                <h2>My Room</h2>
                <div class="no-room-card">
                    <h3>No Room Allocated</h3>
                    <p>Your room has not been allocated yet.</p>
                    <p>Please contact the hostel administrator.</p>
                </div>
            `;

            document.getElementById("roomNumber").textContent =
                "Not Allocated";

            return;
        }

        if (!response.ok) {
            throw new Error("Unable to load room details");
        }

        const allocation = await response.json();
        const room = allocation.room;

        displayMyRoom(allocation);

        document.getElementById("roomNumber").textContent =
            room.roomNumber || "-";

    } catch (error) {
        console.error("My Room Error:", error);

        roomSection.innerHTML = `
            <h2>My Room</h2>
            <p>Unable to load room details. Please try again.</p>
        `;
    }
}


function showStudentMessage(message, type = "success") {

    let toast = document.getElementById("studentToast");

    if (!toast) {
        toast = document.createElement("div");
        toast.id = "studentToast";
        toast.className = "student-toast";
        document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.className = `student-toast ${type} show`;

    setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}


// Submit Student Complaint
const complaintForm = document.getElementById("complaintForm");

complaintForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const complaintData = {
        title: document.getElementById("complaintTitle").value.trim(),
        category: document.getElementById("complaintCategory").value,
        description: document.getElementById("complaintDescription").value.trim()
    };

    try {

        const response = await fetch(`${API_URL}/complaints/my`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(complaintData)
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || "Unable to submit complaint");
        }

        complaintForm.reset();

       showStudentMessage("Complaint submitted successfully!", "success");
       loadMyComplaints();

    } catch (error) {

        console.error("Complaint Error:", error);
        showStudentMessage(error.message, "error");

    }

});



async function loadMyComplaints() {

    const complaintsList = document.getElementById("myComplaintsList");

    try {

        const response = await fetch(`${API_URL}/complaints/my`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (!response.ok) {

    const errorText = await response.text();

    console.error("Complaint API Status:", response.status);
    console.error("Complaint API Error:", errorText);

    throw new Error("Unable to load complaints");
}

        const complaints = await response.json();
        // Update Overview complaint counts

document.getElementById("complaintCount").textContent =
    complaints.length;

document.getElementById("pendingComplaints").textContent =
    complaints.filter(c => c.status === "PENDING").length;

        if (complaints.length === 0) {
            complaintsList.innerHTML = `
                <p class="no-complaints">
                    You haven't submitted any complaints yet.
                </p>
            `;
            return;
        }

        displayMyComplaints(complaints);

    } catch (error) {

        console.error("Load Complaints Error:", error);

        complaintsList.innerHTML = `
            <p class="no-complaints">
                Unable to load complaints. Please try again.
            </p>
        `;
    }
}


// Load Student Allocation History

async function loadAllocationHistory() {

    const historyList = document.getElementById("allocationHistoryList");

    try {

        const response = await fetch(`${API_URL}/room-allocations/my`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Unable to load allocation history");
        }

        const allocations = await response.json();

        if (allocations.length === 0) {
            historyList.innerHTML = `
                <p class="no-complaints">
                    No room allocation history available.
                </p>
            `;
            return;
        }

        displayAllocationHistory(allocations);

    } catch (error) {

        console.error("Allocation History Error:", error);

        historyList.innerHTML = `
            <p class="no-complaints">
                Unable to load allocation history. Please try again.
            </p>
        `;
    }
}


// Display Allocation History

function displayAllocationHistory(allocations) {

    const historyList = document.getElementById("allocationHistoryList");

    historyList.innerHTML = allocations.map(allocation => {

        const room = allocation.room || {};

        const status = allocation.active ? "ACTIVE" : "VACATED";

        return `
            <div class="allocation-history-item">

                <div class="allocation-history-header">
                    <h3>Room ${escapeHtml(room.roomNumber || "-")}</h3>

                    <span class="allocation-status ${status.toLowerCase()}">
                        ${status}
                    </span>
                </div>

                <div class="allocation-history-details">

                    <div class="allocation-history-detail">
                        <label>Floor</label>
                        <p>${room.floor ?? "-"}</p>
                    </div>

                    <div class="allocation-history-detail">
                        <label>Allocation Date</label>
                        <p>
                            ${allocation.allocationDate
                                ? new Date(allocation.allocationDate).toLocaleDateString()
                                : "-"}
                        </p>
                    </div>

                    <div class="allocation-history-detail">
                        <label>Vacated Date</label>
                        <p>
                            ${allocation.vacatedAt
                                ? new Date(allocation.vacatedAt).toLocaleDateString()
                                : "-"}
                        </p>
                    </div>

                </div>

            </div>
        `;

    }).join("");
}





function displayMyComplaints(complaints) {

    const complaintsList = document.getElementById("myComplaintsList");

    complaintsList.innerHTML = complaints.map(complaint => `
        <div class="student-complaint-item">

            <div class="student-complaint-header">
                <h4>${escapeHtml(complaint.title)}</h4>
                <span class="complaint-status ${complaint.status.toLowerCase()}">
                    ${complaint.status.replace("_", " ")}
                </span>
            </div>

            <p class="student-complaint-category">
                Category: ${escapeHtml(complaint.category)}
            </p>

            <p class="student-complaint-description">
                ${escapeHtml(complaint.description)}
            </p>

            <small>
                Submitted:
                ${complaint.createdAt
                    ? new Date(complaint.createdAt).toLocaleDateString()
                    : "-"}
            </small>

        </div>
    `).join("");
}

loadMyComplaints();


function displayMyRoom(allocation) {

    const room = allocation.room;
    const roomSection = document.getElementById("room");

    roomSection.innerHTML = `
        <h2>My Room</h2>

        <div class="my-room-card">

            <div class="room-card-header">
                <div>
                    <p>YOUR ALLOCATED ROOM</p>
                    <h3>Room ${escapeHtml(room.roomNumber)}</h3>
                </div>

                <span class="room-active-badge">ACTIVE</span>
            </div>

            <div class="room-details-grid">

                <div class="room-detail">
                    <label>Floor</label>
                    <p>${room.floor ?? "-"}</p>
                </div>

                <div class="room-detail">
                    <label>Total Capacity</label>
                    <p>${room.capacity ?? "-"}</p>
                </div>

                <div class="room-detail">
                    <label>Occupied Beds</label>
                    <p>${room.occupiedBeds ?? "-"}</p>
                </div>

                <div class="room-detail">
                    <label>Available Beds</label>
                    <p>${room.availableBeds ?? "-"}</p>
                </div>

                <div class="room-detail">
                    <label>Allocation Date</label>
                    <p>
                        ${allocation.allocationDate
                            ? new Date(allocation.allocationDate).toLocaleDateString()
                            : "-"}
                    </p>
                </div>

            </div>

        </div>
    `;
}


loadStudentProfile();
loadMyRoom();
loadAllocationHistory();