const express = require('express');
const router = express.Router();
const { register, recuperarPassword, restablecerPassword, } = require('../controllers/auth.controller');
//const { loginController } = require("../controllers/auth.controller");
const { login } = require('../controllers/auth.controller');
 
router.post('/register', register);
router.post('/login', login);
//router.post("/login", loginController);
router.post('/recuperar', recuperarPassword);
router.post('/restablecer/:token', restablecerPassword);

module.exports = router;
