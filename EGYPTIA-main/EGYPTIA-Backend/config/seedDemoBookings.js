import Booking from "../models/bookingModel.js";
import User from "../models/userModel.js";

function allowDemoSeed() {
    if (/^(1|true|yes)$/i.test(String(process.env.SKIP_DEMO_BOOKINGS || "").trim())) {
        return { ok: false, reason: "skip_demo_bookings" };
    }
    const nodeEnv = String(process.env.NODE_ENV || "").toLowerCase();
    const isProd = nodeEnv === "production";
    const explicit = /^(1|true|yes)$/i.test(String(process.env.SEED_DEMO_BOOKINGS || "").trim());
    if (isProd && !explicit) {
        return { ok: false, reason: "production" };
    }
    return { ok: true };
}

/**
 * Ensures admin revenue charts have data when there are no real (non-demo)
 * pending/confirmed bookings. Removes previous demo rows first so restarts stay idempotent.
 */
export async function seedDemoBookingsIfEmpty() {
    const gate = allowDemoSeed();
    if (!gate.ok) {
        return { seeded: false, skipped: gate.reason };
    }

    await Booking.deleteMany({ isDemo: true });

    const realRevenueBookings = await Booking.countDocuments({
        status: { $ne: "cancelled" },
        isDemo: { $ne: true },
    });
    if (realRevenueBookings > 0) {
        return { seeded: false, existing: realRevenueBookings };
    }

    let user = await User.findOne({ role: "user" });
    if (!user) user = await User.findOne({ role: "admin" });
    if (!user) {
        return { seeded: false, reason: "no_users" };
    }

    const now = new Date();
    const samples = [
        { place: "Grand Egyptian Museum", daysAgo: 5, guests: 2, cost: 40, status: "confirmed" },
        { place: "Pyramids of Giza", daysAgo: 12, guests: 3, cost: 60, status: "confirmed" },
        { place: "Luxor Temple", daysAgo: 30, guests: 1, cost: 20, status: "pending" },
        { place: "Grand Egyptian Museum", daysAgo: 45, guests: 4, cost: 80, status: "confirmed" },
        { place: "Nile River Cruise", daysAgo: 60, guests: 2, cost: 40, status: "confirmed" },
        { place: "Abu Simbel", daysAgo: 90, guests: 2, cost: 40, status: "cancelled" },
    ];

    await Booking.insertMany(
        samples.map((s) => {
            const d = new Date(now);
            d.setDate(d.getDate() - s.daysAgo);
            return {
                userId: user._id,
                place: s.place,
                date: d,
                noOfGuests: s.guests,
                cost: s.cost,
                status: s.status,
                paymentMethod: "card",
                isDemo: true,
            };
        }),
    );

    return { seeded: true, count: samples.length };
}
