
// Shared backend API configuration

const isLocal = 
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1";

window.API_BASE_URL = isLocal
    ? "http://localhost:8080/api"
    : "https://YOUR-BACKEND-SERVICE.onrender.com/api";
