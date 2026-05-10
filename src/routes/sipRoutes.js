const express = require('express');
const router  = express.Router();
const { createSip, getSip, processSip, getSipTransactions } = require('../controllers/sipController');

router.post('/', createSip);
router.get('/:sipId', getSip);
router.post('/:sipId/process', processSip);
router.get('/:sipId/transactions', getSipTransactions);

module.exports = router;
