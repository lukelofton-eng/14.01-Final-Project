const express = require('express');
const path = require('path');
const createError = require('http-errors');
const { dbMiddleware } = require('./bin/db');

const indexRouter = require('./routes/index');
const commentsRouter = require('./routes/comments');

const app = express();

// View engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'pug');

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(dbMiddleware);

app.use('/', indexRouter);
app.use('/comments', commentsRouter);

// Catch 404 and forward to error handler
app.use(function (req, res, next) {
  next(createError(404, 'The page you requested could not be found.'));
});

// Central error handler (friendly messages, no raw stack traces in UI)
app.use(function (err, req, res, next) {
  const status = err.status || 500;
  console.error(`[Error ${status}] ${req.method} ${req.originalUrl}:`, err.message);

  const friendlyMessage =
    status === 404
      ? 'We could not find that page.'
      : status >= 400 && status < 500
        ? err.message || 'Please check your request and try again.'
        : 'Something went wrong on our end. Please try again in a moment.';

  if (req.accepts('html')) {
    res.status(status);
    return res.render('error', {
      title: 'Downtown Donuts | Notice',
      status,
      message: friendlyMessage
    });
  }

  res.status(status).json({
    error: friendlyMessage
  });
});

module.exports = app;