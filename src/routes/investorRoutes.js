const express = require('express');
const router  = express.Router();
const {
  createInvestor,
  getInvestor,
  getInvestorHoldings,
  getInvestorNetworth,
} = require('../controllers/investorController');

router.post('/', createInvestor);
router.get('/:investorId', getInvestor);
router.get('/:investorId/holdings', getInvestorHoldings);
router.get('/:investorId/networth', getInvestorNetworth);

module.exports = router;
