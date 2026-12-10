
const API_URL = `${window.API_BASE_URL}/auth/login`;

document.addEventListener("DOMContentLoaded", () => {

    const loginForm = document.getElementById("loginForm");
    const errorMessage = document.getElementById("errorMessage");
    const loginButton = document.getElementById("loginButton");

    loginForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const username = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value;

        errorMessage.textContent = "";
        loginButton.disabled = true;
        loginButton.textContent = "Logging in...";

        try {

            const response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    username: username,
                    password: password
                })
            });

            const responseText = await response.text();

            let data = {};

            if (responseText) {
                try {
                    data = JSON.parse(responseText);
                } catch {
                    throw new Error(
                        `Server returned an invalid response (HTTP ${response.status})`
                    );
                }
            }

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    data.error ||
                    responseText ||
                    `Login failed (HTTP ${response.status})`
                );
            }

            if (!data.token || !data.role) {
                throw new Error("Login response is missing token or role.");
            }

            localStorage.setItem("token", data.token);
            localStorage.setItem("username", data.username);
            localStorage.setItem("role", data.role);

            if (data.role === "ADMIN") {
                window.location.href = "../dashboard/dashboard.html";
            } else if (data.role === "STUDENT") {
                window.location.href = "../student/student.html";
            } else {
                throw new Error("Invalid user role");
            }

        } catch (error) {

            console.error("Login error:", error);
            errorMessage.textContent =
                error.message || "Unable to connect to server";

        } finally {

            loginButton.disabled = false;
            loginButton.textContent = "Login";

        }

    });

});
