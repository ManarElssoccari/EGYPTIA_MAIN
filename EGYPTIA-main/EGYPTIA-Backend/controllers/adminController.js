import Booking from "../models/bookingModel.js";
import User from "../models/userModel.js";

// GET /api/admin/stats
export const getDashboardStats = async (req, res) => {
    try {
        const [customerUsers, admins, bookings, confirmed, pending, cancelled] =
            await Promise.all([
                User.countDocuments({ role: "user" }),
                User.countDocuments({ role: "admin" }),
                Booking.countDocuments(),
                Booking.countDocuments({ status: "confirmed" }),
                Booking.countDocuments({ status: "pending" }),
                Booking.countDocuments({ status: "cancelled" }),
            ]);
        const revenueAgg = await Booking.aggregate([
            { $match: { status: { $ne: "cancelled" } } },
            { $group: { _id: null, total: { $sum: "$cost" } } },
        ]);
        const revenue = revenueAgg[0]?.total ?? 0;

        const startMonth = new Date();
        startMonth.setMonth(startMonth.getMonth() - 11);
        startMonth.setDate(1);
        startMonth.setHours(0, 0, 0, 0);

        const [byTripMonth, topPlaces] = await Promise.all([
            Booking.aggregate([
                { $match: { date: { $gte: startMonth } } },
                {
                    $group: {
                        _id: { $dateToString: { format: "%Y-%m", date: "$date" } },
                        bookings: { $sum: 1 },
                        revenue: {
                            $sum: {
                                $cond: [{ $eq: ["$status", "cancelled"] }, 0, "$cost"],
                            },
                        },
                    },
                },
                { $sort: { _id: 1 } },
            ]),
            Booking.aggregate([
                { $match: { status: { $ne: "cancelled" } } },
                {
                    $group: {
                        _id: "$place",
                        count: { $sum: 1 },
                        revenue: { $sum: "$cost" },
                    },
                },
                { $sort: { revenue: -1 } },
                { $limit: 8 },
            ]),
        ]);

        res.status(200).json({
            customerUsers,
            admins,
            bookings,
            confirmed,
            pending,
            cancelled,
            revenue,
            chartMonths: byTripMonth.map((r) => ({
                month: r._id,
                bookings: r.bookings,
                revenue: Math.round(Number(r.revenue ?? 0) * 100) / 100,
            })),
            chartTopPlaces: topPlaces.map((r) => ({
                place: r._id || "Unknown",
                count: r.count,
                revenue: Math.round(Number(r.revenue ?? 0) * 100) / 100,
            })),
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET /api/admin/bookings
export const getAllBookings = async (req, res) => {
    try {
        const list = await Booking.find()
            .sort({ _id: -1 })
            .populate("userId", "firstName lastName email role");
        res.status(200).json(list);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// GET /api/admin/users
export const getAllUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select("-password")
            .sort({ createdAt: -1 });
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// PUT /api/admin/bookings/:id/status
export const updateBookingStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!["confirmed", "cancelled", "pending"].includes(status)) {
            return res.status(400).json({ message: "Invalid status" });
        }

        const booking = await Booking.findById(id);
        if (!booking) {
            return res.status(404).json({ message: "Booking not found" });
        }

        booking.status = status;
        await booking.save();

        res.status(200).json({ message: `Booking marked as ${status}`, booking });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
