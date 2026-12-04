
const API_URL = "http://localhost:8080/api/auth/login";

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

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Invalid username or password");
            }

            // Store login details
            localStorage.setItem("token", data.token);
            localStorage.setItem("username", data.username);
            localStorage.setItem("role", data.role);

            // Redirect based on role
            if (data.role === "ADMIN") {
                window.location.href = "../dashboard/dashboard.html";
            }
            else if (data.role === "STUDENT") {
                window.location.href = "../student/student.html";
            }
            else {
                throw new Error("Invalid user role");
            }

        } catch (error) {

            errorMessage.textContent =
                error.message || "Unable to connect to server";

        } finally {

            loginButton.disabled = false;
            loginButton.textContent = "Login";

        }

    });

});
