const Bill = require('../models/Bill');

// Create new bill (with manual invoice number)
const createBill = async (req, res) => {
  try {
    // Check if bill number already exists
    const existingBill = await Bill.findOne({ billNumber: req.body.billNumber });
    if (existingBill) {
      return res.status(400).json({ message: 'Invoice number already exists' });
    }
    
    const bill = new Bill(req.body);
    const savedBill = await bill.save();
    res.status(201).json(savedBill);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Get all bills
const getAllBills = async (req, res) => {
  try {
    const bills = await Bill.find().sort({ createdAt: -1 });
    res.json(bills);
  } catch (error) {
    res.status(500).json({ message: error. message });
  }
};

// Get bill by ID
const getBillById = async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id);
    if (!bill) {
      return res.status(404).json({ message: 'Bill not found' });
    }
    res.json(bill);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get bill by bill number
const getBillByNumber = async (req, res) => {
  try {
    const bill = await Bill.findOne({ billNumber: req.params.billNumber });
    if (!bill) {
      return res.status(404).json({ message: 'Bill not found' });
    }
    res.json(bill);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get next invoice number suggestion
const getNextInvoiceNumber = async (req, res) => {
  try {
    const lastBill = await Bill.findOne().sort({ createdAt: -1 });
    
    if (!lastBill) {
      return res.json({ nextNumber: 'INV001' });
    }
    
    // Extract number from last bill
    const lastNumber = lastBill.billNumber. match(/\d+$/);
    if (lastNumber) {
      const nextNum = parseInt(lastNumber[0]) + 1;
      const prefix = lastBill.billNumber.replace(/\d+$/, '');
      return res.json({ nextNumber: `${prefix}${String(nextNum).padStart(3, '0')}` });
    }
    
    return res.json({ nextNumber: 'INV001' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete bill
const deleteBill = async (req, res) => {
  try {
    const bill = await Bill.findByIdAndDelete(req.params.id);
    if (!bill) {
      return res.status(404).json({ message: 'Bill not found' });
    }
    res.json({ message: 'Bill deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createBill,
  getAllBills,
  getBillById,
  getBillByNumber,
  getNextInvoiceNumber,
  deleteBill
};