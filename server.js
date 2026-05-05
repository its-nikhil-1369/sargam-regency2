import express from 'express';
import cors from 'cors';
import nodemailer from 'nodemailer';
import bodyParser from 'body-parser';

const app = express();
const port = 3000;

app.use(cors());
app.use(bodyParser.json());

// Mock Database
let bookings = [];

// Promo Codes
const promoCodes = {
    'WELCOME10': 10,
    'LUXURY20': 20,
    'NIKHILA': 25 // Special code for the user
};

// 1. Check Availability
app.post('/api/check-availability', (req, res) => {
    const { roomType, checkIn, checkOut } = req.body;
    // Mock logic: randomly return true for demo purposes, or check against existing bookings
    const isAvailable = Math.random() > 0.1; // 90% chance available

    setTimeout(() => { // Simulate network delay
        res.json({ available: isAvailable, price: getPrice(roomType) });
    }, 1000);
});

// 2. Create Booking
app.post('/api/book', (req, res) => {
    const { guestName, email, roomType, checkIn, checkOut, paymentMethod, promoCode } = req.body;

    const bookingId = 'BK' + Math.floor(Math.random() * 10000).toString().padStart(4, '0');

    const newBooking = {
        id: bookingId,
        guestName,
        email,
        roomType,
        checkIn,
        checkOut,
        paymentMethod,
        status: 'Confirmed',
        timestamp: new Date()
    };

    bookings.push(newBooking);

    // Mock Email Sending
    console.log(`Sending confirmation email to ${email} for booking ${bookingId}`);

    // In a real app, use nodemailer here. For demo, we just return success.
    res.json({
        success: true,
        bookingId: bookingId,
        message: 'Booking confirmed! Confirmation email sent.'
    });
});

// 3. Apply Promo Code
app.post('/api/promo', (req, res) => {
    const { code } = req.body;
    if (promoCodes[code]) {
        res.json({ valid: true, discount: promoCodes[code] });
    } else {
        res.json({ valid: false, message: 'Invalid promo code' });
    }
});

// 4. Cancel Booking
app.post('/api/cancel', (req, res) => {
    const { bookingId, email } = req.body;
    const index = bookings.findIndex(b => b.id === bookingId && b.email === email);

    if (index !== -1) {
        bookings[index].status = 'Cancelled';
        res.json({ success: true, message: 'Booking cancelled successfully.' });
    } else {
        res.json({ success: false, message: 'Booking not found.' });
    }
});

function getPrice(roomType) {
    const prices = {
        'deluxe': 4500,
        'suite': 8900,
        'family': 6200,
        'wellness': 5800
    };
    return prices[roomType] || 5000;
}

// --- ADMIN API ---
app.get('/api/admin/bookings', (req, res) => {
    // Return all bookings (Mock Auth: Assuming frontend handles admin check for now)
    // Map bookings to match frontend expectations
    const formattedBookings = bookings.map(b => ({
        id: b.id,
        name: b.guestName,
        roomType: b.roomType,
        details: { totalPrice: getPrice(b.roomType) } // Mock price
    }));
    res.json(formattedBookings);
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
    console.log(`Admin Dashboard available at: /admin.html (on frontend)`);
});
