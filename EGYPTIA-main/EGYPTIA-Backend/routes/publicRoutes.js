import express from "express";

const router = express.Router();

function envClientId(name) {
    const raw = process.env[name];
    if (raw == null) return "";
    return String(raw)
        .trim()
        .replace(/^["']|["']$/g, "");
}

/** Public values safe for the browser (OAuth client IDs are not secrets). */
router.get("/config", (req, res) => {
    res.json({
        googleClientId: envClientId("GOOGLE_CLIENT_ID"),
        facebookAppId: envClientId("FACEBOOK_APP_ID"),
    });
});

export default router;
