/* API base URL. When you open the site from THIS Node server, /api-config.js is overridden
   and API_ORIGIN stays empty (same host/port as the page).
   For Live Server / other front-end ports, this must match EGYPTIA-Backend PORT in .env
   (this repo’s .env often uses 8000; server.js defaults to 8080 if PORT is unset).
   Override anytime: localStorage.setItem('EGYPTIA_API_ORIGIN','http://127.0.0.1:8000') */
(function () {
    if (typeof window.__EGYPTIA_API_ORIGIN__ === "string" && window.__EGYPTIA_API_ORIGIN__.length) {
        window.API_ORIGIN = String(window.__EGYPTIA_API_ORIGIN__).replace(/\/$/, "");
        return;
    }
    var saved =
        typeof localStorage !== "undefined" && localStorage.getItem("EGYPTIA_API_ORIGIN");
    if (saved) {
        window.API_ORIGIN = String(saved).replace(/\/$/, "");
        return;
    }
    if (window.location.protocol === "file:" || !window.location.host) {
        window.API_ORIGIN = "http://127.0.0.1:8000";
        return;
    }
    var port = window.location.port;
    var host = window.location.hostname || "localhost";
    var frontEndOnly = { "5500": 1, "5501": 1, "3000": 1, "5173": 1, "4200": 1 };
    if (frontEndOnly[port]) {
        window.API_ORIGIN = "http://" + host + ":8000";
        return;
    }
    window.API_ORIGIN = "";
})();
