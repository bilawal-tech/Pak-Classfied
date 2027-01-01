const adminOnly = require('../Middleware/adminOnly');
const express = require('express');
const router = express.Router();

const { 
    CreateCountry, 
    AllCountry
} = require('../Controller/Country');

router.get('/', AllCountry); 
router.post('/', adminOnly, CreateCountry); 

module.exports = router;