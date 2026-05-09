import Booking from "../models/bookingModel.js";


// handle user booking
// POST /api/ticket/booking
export const createBooking = async (req, res) => {
  try {
    const { place, date,  noOfGuests, paymentMethod } = req.body;
    const user = req.user;

    if (!place || !date || !noOfGuests) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const cost = noOfGuests * 20;

    const booking = await Booking.create({
      userId:user._id,
      place,
      date,
      noOfGuests,
      cost,
      status: "pending",
      paymentMethod,
    });

    res.status(201).json({
      message: "Booking created successfully",
      booking,
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Getting user bookings
// GET /api/ticket/booking

export const getUserBookings = async (req, res) => {
  try {
    const user = req.user;

    const bookings = await Booking.find({ userId:user._id })
      .sort({ createdAt: -1 });

    res.status(200).json(bookings);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// handle booking cancelling
//POST /api/ticket/cancel
export const cancelBooking = async (req, res) => {
  try {
    const { id } = req.body;
    const user = req.user;

    const booking = await Booking.findById(id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (!booking.userId.equals(user._id)) {
      return res.status(403).json({
        message: "You are not allowed to cancel this booking",
      });
    }

    if (booking.status == "cancelled") {
      return res.status(400).json({
        message: "Booking already cancelled",
      });
    }

    booking.status = "cancelled";
    await booking.save();

    res.status(200).json({
      message: "Booking cancelled",
      booking,
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};