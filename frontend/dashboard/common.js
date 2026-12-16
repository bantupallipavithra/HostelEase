
var API_URL = window.API_BASE_URL;
var token = localStorage.getItem("token");

function checkAdminAuthentication() {
    const currentToken = localStorage.getItem("token");
    const currentRole = localStorage.getItem("role");

    if (!currentToken || currentRole !== "ADMIN") {
        window.location.replace("../login/login.html");
        return false;
    }

    return true;
}

// Check authentication when page loads
checkAdminAuthentication();

// Prevent protected page from being restored after logout
window.addEventListener("pageshow", function () {
    checkAdminAuthentication();
});

// Common toast message
function showMessage(message, type = "success") {
    let toast = document.getElementById("toastMessage");

    if (!toast) {
        toast = document.createElement("div");
        toast.id = "toastMessage";

        toast.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            padding: 14px 24px;
            border-radius: 8px;
            color: white;
            font-size: 14px;
            z-index: 999999;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        `;

        document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.style.background =
        type === "error" ? "#dc3545" : "#28a745";

    toast.style.display = "block";

    clearTimeout(toast.hideTimer);

    toast.hideTimer = setTimeout(() => {
        toast.style.display = "none";
    }, 3000);
}

// Escape HTML
function escapeHtml(value) {
    if (value === null || value === undefined) return "";

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// Common confirmation popup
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
    <div class="confirm-modal">
        <div class="confirm-icon">!</div>

        <h3>Confirm Action</h3>

        <p id="confirmMessage"></p>

        <div class="confirm-actions">
            <button id="confirmNo" class="confirm-cancel-btn">
                Cancel
            </button>

            <button id="confirmYes" class="confirm-yes-btn">
                Yes, Continue
            </button>
        </div>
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

// Logout
document.getElementById("logoutButton")?.addEventListener("click", () => {

    localStorage.removeItem("token");
    localStorage.removeItem("username");
    localStorage.removeItem("role");

    window.location.replace("../login/login.html");

});