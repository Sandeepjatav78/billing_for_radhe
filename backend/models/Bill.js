const mongoose = require('mongoose');

const billSchema = new mongoose.Schema({
  billNumber: {
    type: String,
    required: true,
    unique: true
  },
  customerName: {
    type: String,
    required: true
  },
  customerPhone: {
    type: String,
    required: true
  },
  customerAddress: {
    type: String,
    default: ''
  },
  doctorName: {
    type: String,
    default: 'Self'
  },
  items: [{
    medicineName: {
      type: String,
      required: true
    },
    hsn: {
      type: String,
      default: '30049099'
    },
    batch:  {
      type: String,
      default: ''
    },
    expiry: {
      type: String,
      default: ''
    },
    quantity: {
      type: Number,
      required: true
    },
    mrp: {
      type: Number,
      required: true
    },
    price: {
      type: Number,
      required:  true
    },
    gst: {
      type: Number,
      default: 12
    },
    total: {
      type: Number,
      required: true
    }
  }],
  totalAmount: {
    type: Number,
    required: true
  },
  totalGST: {
    type:  Number,
    default: 0
  },
  totalTaxable: {
    type: Number,
    default:  0
  },
  paymentMethod: {
    type: String,
    enum: ['Cash', 'Card', 'UPI', 'Other'],
    default: 'Cash'
  },
  createdAt: {
    type:  Date,
    default: Date. now
  }
});

module.exports = mongoose.model('Bill', billSchema);