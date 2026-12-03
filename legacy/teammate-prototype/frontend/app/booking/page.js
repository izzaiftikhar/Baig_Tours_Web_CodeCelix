'use client';
import { useState } from 'react';

export default function BookingPage() {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    tour_name: 'Murree Tour',
    persons: '',
    travel_date: ''
  });
  const [msg, setMsg] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // 1. Validation - khali to nahi?
    if (!form.name || !form.phone || !form.persons || !form.travel_date) {
      setMsg('Please fill all fields');
      return;
    }

    // 2. Backend ko data bhejo
    const res = await fetch('http://localhost:5000/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });

    const data = await res.json();
    setMsg(data.message);
  };

  // 3. WhatsApp Link
  const whatsappLink = `https://wa.me/923001234567?text=Hello, I want to book ${form.tour_name} for ${form.persons} persons`;

  return (
    <div style={{ padding: '20px', maxWidth: '400px', margin: 'auto', fontFamily: 'sans-serif' }}>
      <h1>Book Your Tour</h1>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <input name="name" placeholder="Your Name" onChange={handleChange} style={{ padding: '10px' }} />
        <input name="phone" placeholder="Phone Number" onChange={handleChange} style={{ padding: '10px' }} />

        <select name="tour_name" onChange={handleChange} style={{ padding: '10px' }}>
          <option>Murree Tour</option>
          <option>Hunza Tour</option>
          <option>Swat Tour</option>
        </select>

        <input name="persons" type="number" placeholder="No. of Persons" onChange={handleChange} style={{ padding: '10px' }} />
        <input name="travel_date" type="date" onChange={handleChange} style={{ padding: '10px' }} />

        <button type="submit" style={{ padding: '12px', background: 'green', color: 'white', border: 'none', cursor: 'pointer' }}>
          Confirm Booking
        </button>
      </form>

      <p style={{ color: 'green', fontWeight: 'bold' }}>{msg}</p>

      <hr />
      <a href={whatsappLink} target="_blank" style={{ color: 'green' }}>
        Book on WhatsApp
      </a>
    </div>
  );
}