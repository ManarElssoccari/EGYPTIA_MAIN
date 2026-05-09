import User from "../models/userModel.js";
import bcrypt from "bcryptjs";

function normalizeEmail(email) {
    if (typeof email !== "string") return "";
    return email.trim().toLowerCase();
}

async function findUserByEmail(rawEmail) {
    const n = normalizeEmail(rawEmail);
    if (!n) return null;
    return User.findOne({
        $expr: { $eq: [{ $toLower: "$email" }, n] },
    });
}

/**
 * If ADMIN_EMAIL and ADMIN_PASSWORD are set in .env, ensures that user exists as an admin.
 * Use the same ADMIN_EMAIL on the login form (any casing is OK).
 */
export async function ensureDefaultAdmin() {
    const email = normalizeEmail(process.env.ADMIN_EMAIL || "");
    const password = process.env.ADMIN_PASSWORD;
    if (!email || !password) {
        return;
    }
    try {
        const existing = await findUserByEmail(email);
        if (existing) {
            let changed = false;
            if (existing.role !== "admin") {
                existing.role = "admin";
                changed = true;
            }
            if (existing.email !== email) {
                existing.email = email;
                changed = true;
            }
            let pwdMatches = false;
            try {
                pwdMatches =
                    Boolean(existing.password) &&
                    (await bcrypt.compare(password, existing.password));
            } catch {
                pwdMatches = false;
            }
            if (!pwdMatches) {
                existing.password = await bcrypt.hash(password, 10);
                changed = true;
            }
            if (changed) await existing.save();
            return;
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        await User.create({
            firstName: "Admin",
            lastName: "EGYPTia",
            email,
            password: hashedPassword,
            role: "admin",
        });
        console.log("Default admin created for:", email);
    } catch (e) {
        console.error("ensureDefaultAdmin:", e.message);
    }
}
