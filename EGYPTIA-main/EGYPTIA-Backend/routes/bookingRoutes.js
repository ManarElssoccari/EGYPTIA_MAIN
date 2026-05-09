import express from "express";
import {createBooking, getUserBookings,cancelBooking} from "../controllers/bookingController.js"
import autho from "../middlewares/authoMiddleware.js";
const router = express.Router();

// book new reservation
router.post("/booking", autho, createBooking);

// delete the reservation
router.post("/cancel", autho, cancelBooking);

// get reservations
router.get("/", autho, getUserBookings);

export default router;
