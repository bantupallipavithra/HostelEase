
const complaintsContainer = document.getElementById("complaintsContent");

// =====================================
// LOAD ALL COMPLAINTS
// =====================================

async function loadComplaints() {
    try {
        const response = await fetch(`${API_URL}/complaints`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Unable to load complaints");
        }

        const complaints = await response.json();

        let content = `
            <div class="complaints-header">
    <h3>All Complaints</h3>
</div>
        `;

        if (complaints.length === 0) {
            content += "<p>No complaints submitted yet.</p>";
            complaintsContainer.innerHTML = content;
            return;
        }

        content += `
            <table class="data-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Student</th>
                        <th>Title</th>
                        <th>Category</th>
                        <th>Priority</th>
                        <th>Status</th>
                        <th>Date</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
        `;

        complaints.forEach(complaint => {
            const statusClass =
                complaint.status === "RESOLVED" ? "status-available" :
                    complaint.status === "REJECTED" ? "status-full" :
                        complaint.status === "IN_PROGRESS" ? "status-maintenance" :
                            "status-pending";

            const studentName = complaint.student?.name
                || complaint.student?.user?.username
                || "Student";

            content += `
                <tr>
                    <td>${complaint.id}</td>
                    <td>${escapeHtml(studentName)}</td>
                    <td>${escapeHtml(complaint.title)}</td>
                    <td>${escapeHtml(complaint.category)}</td>
                    <td>${escapeHtml(complaint.priority || "Not analysed")}</td>
                    <td>
                        <span class="${statusClass}">
                            ${escapeHtml(complaint.status)}
                        </span>
                    </td>
                    <td>${complaint.createdAt
                    ? new Date(complaint.createdAt).toLocaleDateString()
                    : "-"}</td>
                    <td>
    <button data-complaint-action="view"
        data-id="${complaint.id}">
        View
    </button>

    ${complaint.status === "PENDING" ? `
        <button data-complaint-action="edit"
            data-id="${complaint.id}">
            Edit
        </button>
    ` : ""}

    <button data-complaint-action="status"
        data-id="${complaint.id}">
        Update Status
    </button>

    <button class="delete-complaint-btn"
        data-complaint-action="delete"
        data-id="${complaint.id}">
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

        complaintsContainer.innerHTML = content;

    } catch (error) {
        console.error("Complaint Error:", error);
        complaintsContainer.innerHTML =
            "<p>Unable to load complaints.</p>";
    }
}

// =====================================
// COMPLAINT BUTTON ACTIONS
// =====================================

complaintsContainer.addEventListener("click", event => {
    const button = event.target.closest("button[data-complaint-action]");

    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.complaintAction;

    if (action === "view") viewComplaint(id);
    if (action === "edit") editComplaint(id);
    if (action === "status") updateComplaintStatus(id);
    if (action === "delete") deleteComplaint(id);
});

// =====================================
// VIEW COMPLAINT DETAILS
// =====================================

async function viewComplaint(id) {
    try {
        const response = await fetch(`${API_URL}/complaints/${id}`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Unable to fetch complaint details");
        }

        const complaint = await response.json();

        const studentName = complaint.student?.name
            || complaint.student?.user?.username
            || "Student";

        const modal = document.createElement("div");
        modal.className = "modal-overlay";

        modal.innerHTML = `
            <div class="complaint-modal">
                <h2>Complaint Details</h2>

                <p><strong>Student:</strong> ${escapeHtml(studentName)}</p>
                <p><strong>Title:</strong> ${escapeHtml(complaint.title)}</p>
                <p><strong>Description:</strong> ${escapeHtml(complaint.description)}</p>
                <p><strong>Category:</strong> ${escapeHtml(complaint.category)}</p>
                <p><strong>Status:</strong> ${escapeHtml(complaint.status)}</p>
                <p><strong>Priority:</strong> ${escapeHtml(complaint.priority || "Not analysed")}</p>
                <p><strong>Sentiment:</strong> ${escapeHtml(complaint.sentiment || "Not analysed")}</p>
                <p><strong>AI Summary:</strong> ${escapeHtml(complaint.aiSummary || "Not available")}</p>
                <p><strong>Suggested Action:</strong> ${escapeHtml(complaint.suggestedAction || "Not available")}</p>
                <p><strong>AI Suggested Category:</strong> ${escapeHtml(complaint.aiSuggestedCategory || "Not available")}</p>

                <button class="cancel-room-btn">Close</button>
            </div>
        `;

        document.body.appendChild(modal);

        modal.querySelector(".cancel-room-btn")
            .addEventListener("click", () => modal.remove());

        modal.addEventListener("click", event => {
            if (event.target === modal) modal.remove();
        });

    } catch (error) {
        showMessage(error.message, "error");
    }
}

// =====================================
// EDIT PENDING COMPLAINT
// =====================================

async function editComplaint(id) {
    try {
        const response = await fetch(`${API_URL}/complaints/${id}`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Unable to fetch complaint");
        }

        const complaint = await response.json();

        if (complaint.status !== "PENDING") {
            showMessage("Only pending complaints can be edited", "error");
            return;
        }

        const modal = document.createElement("div");
        modal.className = "modal-overlay";


        modal.innerHTML = `
    <div class="complaint-modal">
        <h2>Edit Complaint</h2>

        <form id="complaintEditForm">

            <div class="complaint-form-group">
                <label for="complaintTitle">Complaint Title</label>
                <input
                    type="text"
                    id="complaintTitle"
                    placeholder="Enter complaint title"
                    required
                    maxlength="255">
            </div>

            <div class="complaint-form-group">
                <label for="complaintDescription">Description</label>
                <textarea
                    id="complaintDescription"
                    placeholder="Enter complaint description"
                    required
                    maxlength="2000"></textarea>
            </div>

            <div class="complaint-form-group">
                <label for="complaintCategory">Category</label>
                <input
                    type="text"
                    id="complaintCategory"
                    placeholder="Enter category"
                    required>
            </div>

            <div class="complaint-status-actions">
                <button type="button" class="cancel-room-btn">
                    Cancel
                </button>

                <button type="submit" class="save-room-btn">
                    Save Changes
                </button>
            </div>

        </form>
    </div>
`;


        document.body.appendChild(modal);

        modal.querySelector("#complaintTitle").value = complaint.title;
        modal.querySelector("#complaintDescription").value = complaint.description;
        modal.querySelector("#complaintCategory").value = complaint.category;

        modal.querySelector(".cancel-room-btn")
            .addEventListener("click", () => modal.remove());

        modal.querySelector("#complaintEditForm")
            .addEventListener("submit", async event => {
                event.preventDefault();

                const requestData = {
                    title: modal.querySelector("#complaintTitle").value.trim(),
                    description: modal.querySelector("#complaintDescription").value.trim(),
                    category: modal.querySelector("#complaintCategory").value.trim()
                };

                if (!requestData.title ||
                    !requestData.description ||
                    !requestData.category) {
                    showMessage("All fields are required", "error");
                    return;
                }

                try {
                    const updateResponse = await fetch(
                        `${API_URL}/complaints/${id}`,
                        {
                            method: "PUT",
                            headers: {
                                "Content-Type": "application/json",
                                "Authorization": `Bearer ${token}`
                            },
                            body: JSON.stringify(requestData)
                        }
                    );

                    if (!updateResponse.ok) {
                        const message = await updateResponse.text();
                        throw new Error(message || "Unable to update complaint");
                    }

                    modal.remove();

                    await loadComplaints();
                    await loadDashboard();

                    showMessage("Complaint updated successfully!");

                } catch (error) {
                    showMessage(error.message, "error");
                }
            });

        modal.addEventListener("click", event => {
            if (event.target === modal) modal.remove();
        });

    } catch (error) {
        showMessage(error.message, "error");
    }
}

// =====================================
// UPDATE COMPLAINT STATUS
// =====================================

async function updateComplaintStatus(id) {
    try {
        const response = await fetch(`${API_URL}/complaints/${id}`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Unable to fetch complaint");
        }

        const complaint = await response.json();

        const modal = document.createElement("div");
        modal.className = "modal-overlay";


        modal.innerHTML = `
    <div class="complaint-modal">
        <h2>Update Complaint Status</h2>

        <div class="complaint-form-group">
            <label>Complaint</label>
            <p class="complaint-title-display">
                ${escapeHtml(complaint.title)}
            </p>
        </div>

        <div class="complaint-form-group">
            <label for="complaintStatus">Select Status</label>

            <select id="complaintStatus">
                <option value="PENDING">Pending</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESOLVED">Resolved</option>
                <option value="REJECTED">Rejected</option>
            </select>
        </div>

        <div class="complaint-status-actions">
            <button type="button" class="cancel-room-btn">
                Cancel
            </button>

            <button type="button" class="save-room-btn">
                Update Status
            </button>
           <button class="delete-complaint-btn"
    data-complaint-action="delete"
    data-id="${complaint.id}">
    Delete
</button>
        </div>
    </div>
`;


        document.body.appendChild(modal);

        modal.querySelector("#complaintStatus").value = complaint.status;

        modal.querySelector(".cancel-room-btn")
            .addEventListener("click", () => modal.remove());

        modal.querySelector(".save-room-btn")
            .addEventListener("click", async () => {
                const status = modal.querySelector("#complaintStatus").value;

                try {
                    const updateResponse = await fetch(
                        `${API_URL}/complaints/${id}/status?status=${encodeURIComponent(status)}`,
                        {
                            method: "PATCH",
                            headers: {
                                "Authorization": `Bearer ${token}`
                            }
                        }
                    );

                    if (!updateResponse.ok) {
                        const message = await updateResponse.text();
                        throw new Error(message || "Unable to update status");
                    }

                    modal.remove();

                    await loadComplaints();
                    await loadDashboard();

                    showMessage("Complaint status updated successfully!");

                } catch (error) {
                    showMessage(error.message, "error");
                }
            });

        modal.addEventListener("click", event => {
            if (event.target === modal) modal.remove();
        });

    } catch (error) {
        showMessage(error.message, "error");
    }
}


async function deleteComplaint(id) {

    showConfirm(
        "Are you sure you want to delete this complaint?",
        async () => {

            try {
                const response = await fetch(
                    `${API_URL}/complaints/${id}`,
                    {
                        method: "DELETE",
                        headers: {
                            "Authorization": `Bearer ${token}`
                        }
                    }
                );

                if (!response.ok) {
                    throw new Error("Unable to delete complaint");
                }

                await loadComplaints();
                await loadDashboard();

                showMessage("Complaint deleted successfully!");

            } catch (error) {
                showMessage(error.message, "error");
            }
        },
        "Delete"
    );
}

// =====================================
// INITIAL LOAD
// =====================================

loadComplaints();
