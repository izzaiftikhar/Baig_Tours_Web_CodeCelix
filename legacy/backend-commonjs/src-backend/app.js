const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const apiRoutes = require('./routes');
const errorHandler = require('./middlewares/errorHandler');
const AppError = require('./utils/appError');

const app = express();

app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || '*',
  credentials: true
}));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    status_code: 429,
    message: 'Too many requests, please try again later.'
  }
});

if (process.env.NODE_ENV !== 'test') {
  app.use('/api', limiter);
}

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Accept snake_case (and already-camelCase) request bodies + query params:
// normalize keys for reading internally. Output is always snake_case.
const toCamelCase = require('./utils/toCamelCase');
app.use((req, res, next) => {
  if (req.body && typeof req.body === 'object' && !Array.isArray(req.body)) req.body = toCamelCase(req.body);
  if (req.query && typeof req.query === 'object') req.query = toCamelCase(req.query);
  next();
});

app.get('/api/v1/health', (req, res) => {
  res.status(200).json({
    success: true,
    status_code: 200,
    message: 'Baig Tours API is running healthy',
    timestamp: new Date().toISOString()
  });
});

app.use('/api/v1', apiRoutes);

app.all('*', (req, res, next) => {
  next(new AppError(`Cannot find endpoint ${req.originalUrl} on this server`, 404));
});

app.use(errorHandler);

module.exports = app;
