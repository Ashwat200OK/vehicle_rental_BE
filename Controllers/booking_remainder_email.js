const nodemailer = require("nodemailer");
const BookingStatus = require("../Model/booking_status");
require("dotenv").config();

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

const checkUpcomingBookings = async () => {
    try {
        const now = new Date();
        const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);

        console.log("🔍 Checking bookings from:", now, "to:", oneHourLater);

        const bookings = await BookingStatus.find({
            startDateTime: { $gte: now, $lte: oneHourLater },
            reminderSent: { $ne: true } // ✅ prevent duplicates
        });

        if (bookings.length === 0) {
            console.log("No bookings in the next hour.");
        }

        for (const booking of bookings) {
            await transporter.sendMail({
                from: process.env.EMAIL_USER,
                to: booking?.address?.email,
                subject: "Upcoming Booking Reminder",
                text: `Hi, your booking is scheduled at ${booking.startDateTime}. Please be ready!`,
            });

            console.log(`✅ Email sent to ${booking?.address?.email}`);

            // ✅ mark reminder as sent
            booking.reminderSent = true;
            await booking.save();
        }
    } catch (error) {
        console.error("❌ Error checking bookings:", error);
    }
};

module.exports = { checkUpcomingBookings };
