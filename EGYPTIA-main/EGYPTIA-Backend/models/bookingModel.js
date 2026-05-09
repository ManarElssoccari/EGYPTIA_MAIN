import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
    userId:{
        type:mongoose.Schema.ObjectId,
        ref:"Users",
        required:true
    },
    date: {
        type: Date,
        required: true,
    },
    noOfGuests: {
        type: Number,
        required: true,
        min:1
    },
    cost: {
        type: Number,
        required: true,
    },
    status: {
        type: String,
        enum: ["pending", "confirmed", "cancelled"],
        default: "pending"
    },
    paymentMethod: {
    type: String,
    enum: ["card", "wallet"],
    },
    place:{
        type: String,
        required:true,
    },
    isDemo: {
        type: Boolean,
        default: false,
    },
});

const booking = mongoose.model("booking",bookingSchema);
export default booking;