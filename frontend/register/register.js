
const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");
const registerForm = document.getElementById("registerForm");
const message = document.getElementById("message");

// Show / Hide Password
togglePassword.addEventListener("click", function () {

    if (passwordInput.type === "password") {
        passwordInput.type = "text";
        togglePassword.textContent = "Hide";
    } else {
        passwordInput.type = "password";
        togglePassword.textContent = "Show";
    }

});

// Student Registration
registerForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const registerButton = document.querySelector(".register-submit-btn");

    const studentData = {
        username: document.getElementById("username").value.trim(),
        name: document.getElementById("name").value.trim(),
        email: document.getElementById("email").value.trim(),
        phone: document.getElementById("phone").value.trim(),
        course: document.getElementById("course").value.trim(),
        college: document.getElementById("college").value.trim(),
        password: passwordInput.value
    };

    message.textContent = "";
    message.style.color = "";

    registerButton.disabled = true;
    registerButton.textContent = "Creating Account...";

    try {

        const response = await fetch("http://localhost:8080/api/auth/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(studentData)
        });

        const result = await response.text();

        if (!response.ok) {
            throw new Error(result || "Registration failed");
        }

        message.textContent = "Registered successfully! Redirecting to login...";
        message.style.color = "green";

        registerForm.reset();
        togglePassword.textContent = "Show";

        setTimeout(() => {
            window.location.href = "../login/login.html";
        }, 2000);

    } catch (error) {

        message.textContent = error.message;
        message.style.color = "red";

    } finally {

        registerButton.disabled = false;
        registerButton.textContent = "Create Account";

    }

});
