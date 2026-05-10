const express = require('express');
const router  = express.Router();
const { createFund, getAllFunds, updateNav } = require('../controllers/fundController');

router.post('/', createFund);
router.get('/', getAllFunds);
router.put('/:fundId/nav', updateNav);

module.exports = router;
