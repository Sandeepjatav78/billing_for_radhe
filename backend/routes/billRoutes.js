const express = require('express');
const router = express.Router();
const {
  createBill,
  getAllBills,
  getBillById,
  getBillByNumber,
  getNextInvoiceNumber,
  deleteBill
} = require('../controllers/billController');

router.post('/', createBill);
router.get('/', getAllBills);
router.get('/next-number', getNextInvoiceNumber);
router.get('/:id', getBillById);
router.get('/number/:billNumber', getBillByNumber);
router.delete('/:id', deleteBill);

module.exports = router;