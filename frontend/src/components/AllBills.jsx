import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const AllBills = () => {
  const navigate = useNavigate();
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchAllBills();
  }, []);

  const fetchAllBills = async () => {
    try {
      const response = await axios. get('/api/bills');
      setBills(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching bills:', error);
      alert('Error loading bills');
      setLoading(false);
    }
  };

  const handleViewBill = (billId) => {
    navigate(`/invoice/${billId}`);
  };

  const handleDeleteBill = async (billId) => {
    if (window. confirm('Are you sure you want to delete this bill?')) {
      try {
        await axios.delete(`/api/bills/${billId}`);
        alert('Bill deleted successfully!  🗑️');
        fetchAllBills();
      } catch (error) {
        console.error('Error deleting bill:', error);
        alert('Error deleting bill');
      }
    }
  };

  const filteredBills = bills.filter(
    (bill) =>
      bill.billNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bill.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bill.customerPhone.includes(searchTerm)
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-white mx-auto mb-4"></div>
          <h2 className="text-2xl font-bold text-white">Loading Bills...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="bg-white rounded-2xl shadow-2xl p-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-4 md:mb-0">
            📋 All Bills
          </h2>
          <div className="flex gap-4 w-full md:w-auto">
            <input
              type="text"
              placeholder="Search by Bill No, Name, or Phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 md:w-80 px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none"
            />
            <button
              onClick={() => navigate('/')}
              className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all whitespace-nowrap"
            >
              ➕ New Bill
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md: grid-cols-3 gap-6 mb-8">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-lg shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm font-medium">Total Bills</p>
                <p className="text-3xl font-bold mt-1">{bills.length}</p>
              </div>
              <div className="text-5xl opacity-50">📄</div>
            </div>
          </div>
          <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-lg shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm font-medium">Total Revenue</p>
                <p className="text-3xl font-bold mt-1">
                  ₹{bills. reduce((sum, bill) => sum + (bill.totalAmount || 0), 0).toFixed(2)}
                </p>
              </div>
              <div className="text-5xl opacity-50">💰</div>
            </div>
          </div>
          <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-6 rounded-lg shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm font-medium">Average Bill</p>
                <p className="text-3xl font-bold mt-1">
                  ₹{bills.length > 0 ? (bills.reduce((sum, bill) => sum + (bill.totalAmount || 0), 0) / bills.length).toFixed(2) : '0.00'}
                </p>
              </div>
              <div className="text-5xl opacity-50">📊</div>
            </div>
          </div>
        </div>

        {/* Bills List */}
        {filteredBills.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📭</div>
            <h3 className="text-2xl font-semibold text-gray-600 mb-2">
              {searchTerm ? 'No bills found' : 'No bills yet'}
            </h3>
            <p className="text-gray-500 mb-6">
              {searchTerm ?  'Try a different search term' : 'Create your first bill to get started'}
            </p>
            {! searchTerm && (
              <button
                onClick={() => navigate('/')}
                className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all"
              >
                Create First Bill
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
                  <th className="px-4 py-3 text-left rounded-tl-lg">Bill No</th>
                  <th className="px-4 py-3 text-left">Date</th>
                  <th className="px-4 py-3 text-left">Customer</th>
                  <th className="px-4 py-3 text-left">Phone</th>
                  <th className="px-4 py-3 text-left">Items</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3 text-center">Payment</th>
                  <th className="px-4 py-3 text-center rounded-tr-lg">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredBills.map((bill, index) => (
                  <tr
                    key={bill._id}
                    className={`border-b border-gray-200 ${
                      index % 2 === 0 ? 'bg-gray-50' : 'bg-white'
                    } hover:bg-indigo-50 transition-colors`}
                  >
                    <td className="px-4 py-4 font-semibold text-indigo-600">
                      {bill.billNumber}
                    </td>
                    <td className="px-4 py-4 text-gray-700">
                      {new Date(bill.createdAt).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </td>
                    <td className="px-4 py-4 text-gray-800 font-medium">
                      {bill.customerName}
                    </td>
                    <td className="px-4 py-4 text-gray-700">{bill.customerPhone}</td>
                    <td className="px-4 py-4 text-gray-700">{bill. items.length}</td>
                    <td className="px-4 py-4 text-right font-bold text-green-600">
                      ₹{(bill.totalAmount || 0).toFixed(2)}
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold">
                        {bill.paymentMethod}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex gap-2 justify-center">
                        <button
                          onClick={() => handleViewBill(bill._id)}
                          className="px-4 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors font-medium text-sm"
                        >
                          👁️ View
                        </button>
                        <button
                          onClick={() => handleDeleteBill(bill._id)}
                          className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-medium text-sm"
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Results Count */}
        {searchTerm && filteredBills. length > 0 && (
          <div className="mt-4 text-center text-gray-600">
            Showing {filteredBills.length} of {bills.length} bills
          </div>
        )}
      </div>
    </div>
  );
};

export default AllBills;