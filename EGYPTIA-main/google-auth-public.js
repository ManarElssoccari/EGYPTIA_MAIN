/**
 * Public Google OAuth 2.0 Web client ID (not a secret — exposed in browser).
 * Used when /api/public/config is empty or unreachable (e.g. static hosting without API).
 * The backend must still set the same GOOGLE_CLIENT_ID in .env to verify tokens.
 *
 * Error 400 "origin_mismatch": in Google Cloud Console → Credentials → this OAuth client →
 * "Authorized JavaScript origins", add the exact origin you see in the address bar
 * (e.g. http://127.0.0.1:5500). localhost vs 127.0.0.1 counts as two different origins.
 */
window.__EGYPTIA_GOOGLE_CLIENT_ID__ =
    "758283347395-kqtta6k2ksfeg82jjhokcgpfi170sm2d.apps.googleusercontent.com";
