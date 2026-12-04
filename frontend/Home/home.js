document.addEventListener("DOMContentLoaded", () => {

    // Smooth scrolling for navbar links
    const navLinks = document.querySelectorAll(
        'a[href^="#"]'
    );

    navLinks.forEach(link => {
        link.addEventListener("click", function (e) {
            const targetId = this.getAttribute("href");

            if (targetId.length > 1) {
                const target = document.querySelector(targetId);

                if (target) {
                    e.preventDefault();

                    target.scrollIntoView({
                        behavior: "smooth"
                    });
                }
            }
        });
    });

    // Register navigation
    const registerButtons = document.querySelectorAll(
        'a[href*="register"]'
    );

    registerButtons.forEach(button => {
        button.addEventListener("click", () => {
            window.location.href = "../register/register.html";
        });
    });

    // Login navigation
    const loginButtons = document.querySelectorAll(
        'a[href*="login"]'
    );

    loginButtons.forEach(button => {
        button.addEventListener("click", () => {
            window.location.href = "../login/login.html";
        });
    });

});