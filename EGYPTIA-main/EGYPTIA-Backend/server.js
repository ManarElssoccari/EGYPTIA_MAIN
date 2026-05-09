import "./loadEnv.js";
import express from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import connectDB from "./config/dbconnect.js";
import { ensureDefaultAdmin } from "./config/bootstrapAdmin.js";
import { seedDemoBookingsIfEmpty } from "./config/seedDemoBookings.js";
import publicRoutes from "./routes/publicRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import corsMiddleware from "./middlewares/corsMiddleware.js";
import userRoutes from "./routes/userRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import autho from "./middlewares/authoMiddleware.js";
import requireAdmin from "./middlewares/adminMiddleware.js";
import adminRoutes from "./routes/adminRoutes.js";
import mailRoutes from "./routes/mailRoutes.js";
import chatBotRoutes from "./routes/chatBotRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");
const adminTemplateDist = path.join(projectRoot, "admin dashboard", "dist");
const adminAppFallback = path.join(projectRoot, "admin-app");

function resolveAdminStaticDir() {
    try {
        if (fs.existsSync(path.join(adminTemplateDist, "index.html"))) {
            return adminTemplateDist;
        }
    } catch (_) {
        /* ignore */
    }
    return adminAppFallback;
}

const app = express();
app.use(express.json());

const PORT = parseInt(String(process.env.PORT ?? "").trim(), 10) || 8080;

corsMiddleware(app);

/* Same-origin API when pages are served by this app (must be before express.static). */
app.get("/api-config.js", (req, res) => {
    res.type("application/javascript; charset=utf-8");
    res.set("Cache-Control", "no-store");
    res.send("window.API_ORIGIN='';\n");
});

const faviconPath = path.join(projectRoot, "images", "logo.png");
app.get("/favicon.ico", (req, res) => {
    if (fs.existsSync(faviconPath)) {
        res.type("image/png");
        return res.sendFile(faviconPath);
    }
    res.status(204).end();
});

app.use("/api/public", publicRoutes);

app.use("/api/auth", authRoutes);

app.use("/api/ticket", autho, bookingRoutes);

const uploadsDir = path.join(__dirname, "uploads");
app.use("/uploads", express.static(uploadsDir));

app.use("/api/mail", mailRoutes);

app.use("/api/user", autho, userRoutes);

app.use("/api/chatbot", autho, chatBotRoutes);

app.use("/api/admin", autho, requireAdmin, adminRoutes);

const adminStaticDir = resolveAdminStaticDir();
app.use("/admin", express.static(adminStaticDir));

app.use(express.static(projectRoot));

connectDB()
    .then(async () => {
        await ensureDefaultAdmin();
        const seed = await seedDemoBookingsIfEmpty();
        if (seed.seeded) {
            console.log(
                `Demo bookings seeded (${seed.count}) — admin dashboard revenue charts will show sample data.`,
            );
        } else if (seed.skipped === "production") {
            console.log(
                "Demo bookings skipped (NODE_ENV=production). Add SEED_DEMO_BOOKINGS=true to .env to seed sample chart data.",
            );
        } else if (seed.reason === "no_users") {
            console.warn("Demo bookings not seeded: no user or admin account in database yet.");
        }
        app.listen(PORT, () => {
            console.log(`server is running on port ${PORT}`);
            console.log(`Public site: http://localhost:${PORT}/`);
            console.log(`Admin panel: http://localhost:${PORT}/admin/`);
        });
    })
    .catch((err) => {
        console.error("Failed to start server:", err);
        process.exit(1);
    });
