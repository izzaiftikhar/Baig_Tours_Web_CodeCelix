const express = require('express');
const router = express.Router();
const db = require('./db');

router.post('/bookings', (req, res) => {
  const { name, phone, tour_name, persons, travel_date } = req.body;
  if (!name || !phone || !tour_name || !persons || !travel_date) {
    return res.status(400).json({ message: 'Please fill all fields' });
  }
  const sql = 'INSERT INTO bookings (name, phone, tour_name, persons, travel_date) VALUES (?, ?, ?, ?, ?)';
  db.query(sql, [name, phone, tour_name, persons, travel_date], (err, result) => {
    if (err) return res.status(500).json({ message: 'Booking failed' });
    res.status(201).json({ message: 'Booking saved!', bookingId: result.insertId });
  });
});

router.get('/bookings', (req, res) => {
  db.query('SELECT * FROM bookings ORDER BY created_at DESC', (err, results) => {
    if (err) return res.status(500).json({ message: 'Error' });
    res.json(results);
  });
});

module.exports = router;