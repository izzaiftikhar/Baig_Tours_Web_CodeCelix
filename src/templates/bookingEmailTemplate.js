export const bookingConfirmationTemplate = ({
  full_name,
  booking_id,
  tour_title,
  adults_count,
  children_count,
  departure_date,
}) => {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8" />
        <title>Booking Confirmation</title>
      </head>

      <body style="font-family: Arial, sans-serif; padding: 20px;">

        <h2>Booking Confirmation</h2>

        <p>Hello ${escapeHtml(full_name)},</p>

        <p>
          Your tour booking has been successfully created.
          Thank you for choosing us!
        </p>

        <h3>Booking Details</h3>

        <p><strong>Booking ID:</strong> ${escapeHtml(booking_id)}</p>
        <p><strong>Tour:</strong> ${escapeHtml(tour_title)}</p>
        <p><strong>Departure:</strong> ${escapeHtml(departure_date)}</p>
        <p><strong>Adults:</strong> ${adults_count}</p>
        <p><strong>Children:</strong> ${children_count}</p>

        <p>We look forward to serving you!</p>

      </body>
    </html>
  `;
};

const escapeHtml = (value) => {
  return String(value ?? "").replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[char];
  });
};