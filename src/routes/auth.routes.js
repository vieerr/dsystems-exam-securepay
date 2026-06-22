const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');

// POST /v1/auth/login  -> devuelve un JWT RS256 (exp 2 min)
router.post('/login', authController.login);

module.exports = router;
