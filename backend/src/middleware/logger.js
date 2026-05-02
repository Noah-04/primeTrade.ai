const morgan = require('morgan');
const { env } = require('../config/env');

const stream = {
  write: (message) => {
    console.log(message.trim());
  },
};

const format = env.NODE_ENV === 'production'
  ? ':remote-addr :method :url :status :res[content-length] - :response-time ms'
  : ':method :url :status :response-time ms';

const logger = morgan(format, { stream });

module.exports = { logger };
