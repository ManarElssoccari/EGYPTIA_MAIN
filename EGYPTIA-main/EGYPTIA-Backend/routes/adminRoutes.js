import express from "express";
import {
    getDashboardStats,
    getAllBookings,
    getAllUsers,
    updateBookingStatus
} from "../controllers/adminController.js";

const router = express.Router();

router.get("/stats", getDashboardStats);
router.get("/bookings", getAllBookings);
router.put("/bookings/:id/status", updateBookingStatus);
router.get("/users", getAllUsers);

export default router;
