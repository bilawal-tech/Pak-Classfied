const adminOnly = require('../Middleware/adminOnly');
const express = require('express');
const router = express.Router();

const { 
    CreateCityArea, 
    AllCityArea
} = require('../Controller/CityArea'); 

router.get('/', AllCityArea); 
router.post('/', adminOnly, CreateCityArea); 

module.exports = router;