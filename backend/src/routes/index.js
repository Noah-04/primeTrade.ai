const express = require('express');
const router = express.Router();
const { successResponse } = require('../utils/apiResponse');

const v1Routes = require('./v1');

router.get('/health', (req, res) => {
  return successResponse(res, {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  }, 'Server is running');
});

router.use('/v1', v1Routes);

module.exports = router;
