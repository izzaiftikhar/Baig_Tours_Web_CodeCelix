const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());

const bookingRoutes = require('./booking');
app.use('/api', bookingRoutes);

app.listen(5000, () => {
  console.log('Backend chal raha hai port 5000 par');
});