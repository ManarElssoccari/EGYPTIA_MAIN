import connectDB from './EGYPTIA-Backend/config/dbconnect.js';
import Booking from './EGYPTIA-Backend/models/bookingModel.js';
connectDB().then(async () => {
    const counts = await Booking.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
    console.log("STATUS COUNTS:", counts);
    process.exit(0);
});
