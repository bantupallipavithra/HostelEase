
const studentsContainer = document.getElementById("studentsContent");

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

// Initial student loading
loadStudents();
