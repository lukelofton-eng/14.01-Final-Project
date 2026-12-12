const mysql = require('mysql2');

let connection = null;

function createDbConnection() {
  if (!connection) {
    connection = mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '12345',
      database: process.env.DB_NAME || 'cs208demo'
    });

    connection.connect((err) => {
      if (err) {
        console.error('Error connecting to database:', err.message);
        connection = null;
      } else {
        console.log('Database connected!');
      }
    });

    connection.on('error', (err) => {
      console.error('Database connection error:', err.message);
      if (err.code === 'PROTOCOL_CONNECTION_LOST' || err.code === 'ECONNRESET') {
        connection = null;
      }
    });
  }

  return connection;
}

function dbMiddleware(req, res, next) {
  req.db = createDbConnection();
  next();
}

function closeDbConnection() {
  if (connection) {
    connection.end((err) => {
      if (err) {
        console.error('Error closing database connection:', err.message);
      } else {
        console.log('Database connection closed.');
      }
      connection = null;
    });
  }
}

module.exports = { dbMiddleware, createDbConnection, closeDbConnection };