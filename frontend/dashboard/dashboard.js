
const API_URL = "http://localhost:8080/api/dashboard";

// Fetch dashboard data from Spring Boot
async function loadDashboardData() {

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to fetch dashboard data");
        }

        const data = await response.json();

        // Update dashboard cards
        document.getElementById("totalStudents").textContent =
            data.totalStudents;

        document.getElementById("totalRooms").textContent =
            data.totalRooms;

        document.getElementById("totalOccupiedBeds").textContent =
            data.totalOccupiedBeds;

        document.getElementById("totalAvailableBeds").textContent =
            data.totalAvailableBeds;

        document.getElementById("fullRooms").textContent =
            data.fullRooms;

        document.getElementById("pendingComplaints").textContent =
            data.pendingComplaints;

        document.getElementById("resolvedComplaints").textContent =
            data.resolvedComplaints;

    } catch (error) {

        console.error("Dashboard Error:", error);

        document.querySelectorAll(".dashboard-cards .card p")
            .forEach(card => {
                card.textContent = "Error";
            });

    }
}

// Load dashboard data when page opens
document.addEventListener("DOMContentLoaded", () => {

    loadDashboardData();

    // Automatically refresh dashboard every 10 seconds
    setInterval(loadDashboardData, 10000);

});