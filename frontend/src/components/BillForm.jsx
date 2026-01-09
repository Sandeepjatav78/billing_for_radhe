import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const BillForm = () => {
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    billNumber: '',
    customerName:  '',
    customerPhone: '',
    customerAddress: '',
    doctorName: 'Self',
    paymentMethod: 'Cash'
  });

  const [items, setItems] = useState([
    { 
      medicineName: '', 
      hsn: '',
      batch: '',
      expiry: '',
      quantity: 1, 
      mrp: 0,
      price: 0,
      gst: 5,
      total: 0 
    }
  ]);

  // Get next invoice number suggestion
  useEffect(() => {
    const fetchNextNumber = async () => {
      try {
        const response = await axios.get('/api/bills/next-number');
        setFormData(prev => ({ ...prev, billNumber: response.data.nextNumber }));
      } catch (error) {
        console.error('Error fetching next invoice number:', error);
      }
    };
    fetchNextNumber();
  }, []);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...items];
    newItems[index][field] = value;
    
    // Calculate total (price * quantity)
    const qty = parseFloat(newItems[index].quantity) || 0;
    const price = parseFloat(newItems[index].price) || 0;
    
    newItems[index].total = qty * price;
    
    setItems(newItems);
  };

  const addItem = () => {
    setItems([...items, { 
      medicineName: '', 
      hsn: '30049099',
      batch: '',
      expiry: '',
      quantity:  1, 
      mrp: 0,
      price:  0,
      gst:  12,
      total: 0 
    }]);
  };

  const removeItem = (index) => {
    if (items.length > 1) {
      const newItems = items.filter((_, i) => i !== index);
      setItems(newItems);
    }
  };

  const calculateTotals = () => {
    let totalAmount = 0;
    let totalGST = 0;
    let totalTaxable = 0;

    items.forEach(item => {
      const total = item.total;
      const gstRate = parseFloat(item.gst) || 0;
      
      // Calculate GST amount from inclusive price
      const taxableAmount = total / (1 + (gstRate / 100));
      const gstAmount = total - taxableAmount;
      
      totalAmount += total;
      totalTaxable += taxableAmount;
      totalGST += gstAmount;
    });

    return { totalAmount, totalGST, totalTaxable };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.billNumber. trim()) {
      alert('Please enter invoice number');
      return;
    }

    const totals = calculateTotals();
    
    const billData = {
      ... formData,
      items:  items.filter(item => item.medicineName && item.quantity && item.price),
      ...totals
    };

    try {
      const response = await axios.post('/api/bills', billData);
      alert('Bill created successfully!  🎉');
      navigate(`/invoice/${response.data._id}`);
    } catch (error) {
      console.error('Error creating bill:', error);
      if (error.response?.data?.message) {
        alert(error. response.data.message);
      } else {
        alert('Error creating bill.  Please try again.');
      }
    }
  };

  const totals = calculateTotals();

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="bg-white rounded-2xl shadow-2xl p-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center">
          Create New Invoice
        </h2>
        
        <form onSubmit={handleSubmit}>
          {/* Invoice & Customer Details */}
          <div className="mb-8">
            <h3 className="text-xl font-semibold text-gray-700 mb-4 pb-2 border-b-2 border-indigo-500">
              Invoice & Customer Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Invoice Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="billNumber"
                  value={formData.billNumber}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 border-2 border-teal-300 rounded-lg focus:border-teal-500 focus: ring-2 focus:ring-teal-200 transition-all outline-none font-semibold"
                  placeholder="Enter invoice number"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Customer Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="customerName"
                  value={formData.customerName}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus: border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all outline-none"
                  placeholder="Enter customer name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Contact No <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  name="customerPhone"
                  value={formData.customerPhone}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all outline-none"
                  placeholder="Enter contact number"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Address
                </label>
                <input
                  type="text"
                  name="customerAddress"
                  value={formData.customerAddress}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all outline-none"
                  placeholder="Enter address (optional)"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Doctor Reference
                </label>
                <input
                  type="text"
                  name="doctorName"
                  value={formData.doctorName}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all outline-none"
                  placeholder="Doctor name or 'Self'"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Payment Method
                </label>
                <select
                  name="paymentMethod"
                  value={formData.paymentMethod}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all outline-none"
                >
                  <option value="Cash">Cash</option>
                  <option value="Card">Card</option>
                  <option value="UPI">UPI</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
          </div>

          {/* Items Table */}
          <div className="mb-8">
            <h3 className="text-xl font-semibold text-gray-700 mb-4 pb-2 border-b-2 border-indigo-500">
              Medicine Items
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-teal-700 text-white">
                    <th className="px-3 py-3 text-left">#</th>
                    <th className="px-3 py-3 text-left">Medicine Name</th>
                    <th className="px-3 py-3 text-left">HSN</th>
                    <th className="px-3 py-3 text-left">Batch</th>
                    <th className="px-3 py-3 text-left">Expiry</th>
                    <th className="px-3 py-3 text-left">Qty</th>
                    <th className="px-3 py-3 text-left">MRP</th>
                    <th className="px-3 py-3 text-left">Price</th>
                    <th className="px-3 py-3 text-left">GST%</th>
                    <th className="px-3 py-3 text-left">Total</th>
                    <th className="px-3 py-3 text-left">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, index) => (
                    <tr key={index} className="border-b border-gray-200">
                      <td className="px-3 py-2">{index + 1}</td>
                      <td className="px-3 py-2">
                        <input
                          type="text"
                          value={item.medicineName}
                          onChange={(e) => handleItemChange(index, 'medicineName', e. target.value)}
                          placeholder="Medicine name"
                          required
                          className="w-full px-2 py-2 border border-gray-300 rounded focus:border-indigo-500 outline-none"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="text"
                          value={item.hsn}
                          onChange={(e) => handleItemChange(index, 'hsn', e.target.value)}
                          className="w-24 px-2 py-2 border border-gray-300 rounded focus:border-indigo-500 outline-none"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="text"
                          value={item.batch}
                          onChange={(e) => handleItemChange(index, 'batch', e.target.value)}
                          placeholder="Batch"
                          className="w-20 px-2 py-2 border border-gray-300 rounded focus:border-indigo-500 outline-none"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="month"
                          value={item. expiry}
                          onChange={(e) => handleItemChange(index, 'expiry', e. target.value)}
                          className="w-28 px-2 py-2 border border-gray-300 rounded focus:border-indigo-500 outline-none"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => handleItemChange(index, 'quantity', e. target.value)}
                          min="1"
                          required
                          className="w-16 px-2 py-2 border border-gray-300 rounded focus:border-indigo-500 outline-none"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          value={item.mrp}
                          onChange={(e) => handleItemChange(index, 'mrp', e.target.value)}
                          min="0"
                          step="0.01"
                          className="w-20 px-2 py-2 border border-gray-300 rounded focus:border-indigo-500 outline-none"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          value={item.price}
                          onChange={(e) => handleItemChange(index, 'price', e. target.value)}
                          min="0"
                          step="0.01"
                          required
                          className="w-20 px-2 py-2 border border-gray-300 rounded focus:border-indigo-500 outline-none"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          value={item.gst}
                          onChange={(e) => handleItemChange(index, 'gst', e.target.value)}
                          min="0"
                          step="0.01"
                          className="w-16 px-2 py-2 border border-gray-300 rounded focus:border-indigo-500 outline-none"
                        />
                      </td>
                      <td className="px-3 py-2 font-semibold">
                        ₹{item.total.toFixed(2)}
                      </td>
                      <td className="px-3 py-2">
                        <button
                          type="button"
                          onClick={() => removeItem(index)}
                          disabled={items.length === 1}
                          className="px-3 py-2 bg-red-500 text-white rounded hover:bg-red-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-xs"
                        >
                          ✕
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button
              type="button"
              onClick={addItem}
              className="mt-4 px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium"
            >
              + Add Item
            </button>
          </div>

          {/* Summary */}
          <div className="mb-8">
            <h3 className="text-xl font-semibold text-gray-700 mb-4 pb-2 border-b-2 border-indigo-500">
              Bill Summary
            </h3>
            <div className="bg-gradient-to-r from-teal-50 to-cyan-50 p-6 rounded-lg border-2 border-teal-200">
              <div className="flex justify-between items-center py-2 text-lg text-gray-700">
                <span>Taxable Amount: </span>
                <span className="font-semibold">₹{totals.totalTaxable.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center py-2 text-lg text-gray-700">
                <span>Total GST:</span>
                <span className="font-semibold">₹{totals.totalGST.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center py-3 mt-3 border-t-2 border-teal-600 text-2xl">
                <span className="font-bold text-teal-700">Net Payable:</span>
                <span className="font-bold text-teal-700">₹{Math.round(totals.totalAmount).toFixed(2)}</span>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-4 bg-gradient-to-r from-teal-600 to-cyan-600 text-white text-xl font-bold rounded-lg hover:from-teal-700 hover:to-cyan-700 transform hover:scale-[1.02] transition-all shadow-lg"
          >
            Generate Invoice 🎉
          </button>
        </form>
      </div>
    </div>
  );
};

export default BillForm;