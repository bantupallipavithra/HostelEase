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

loadDashboard();