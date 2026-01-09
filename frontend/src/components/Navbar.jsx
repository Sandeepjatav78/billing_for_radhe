import React from 'react';
import { Link } from 'react-router-dom';

const Navbar = () => {
  return (
    <nav className="bg-gradient-to-r from-blue-900 to-indigo-800 shadow-lg no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg: px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center space-x-3 text-white hover:text-blue-200 transition-colors">
            <span className="text-3xl">💊</span>
            <span className="text-2xl font-bold">Pharmacy Billing System</span>
          </Link>
          
          <div className="flex space-x-4">
            <Link
              to="/"
              className="px-6 py-2 bg-white bg-opacity-20 hover:bg-opacity-30 text-white font-semibold rounded-lg transition-all transform hover:scale-105"
            >
              ➕ New Bill
            </Link>
            <Link
              to="/all-bills"
              className="px-6 py-2 bg-white bg-opacity-20 hover:bg-opacity-30 text-white font-semibold rounded-lg transition-all transform hover:scale-105"
            >
              📋 All Bills
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;