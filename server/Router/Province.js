const adminOnly = require('../Middleware/adminOnly');
const express = require('express');
const router = express.Router();

const { 
    CreateProvince, 
    AllProvince
} = require('../Controller/Province'); 

router.get('/', AllProvince); 
router.post('/', adminOnly, CreateProvince); 

module.exports = router;