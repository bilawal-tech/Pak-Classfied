const adminOnly = require('../Middleware/adminOnly');
const express = require('express');
const router = express.Router();

const { 
    CreateRole, 
    AllRole
} = require('../Controller/Role'); 

router.get('/', AllRole); 
router.post('/', adminOnly, CreateRole); 

module.exports = router;