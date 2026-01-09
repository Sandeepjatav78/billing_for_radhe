import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import BillForm from './components/BillForm';
import BillInvoice from './components/BillInvoice';
import AllBills from './components/AllBills';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500">
        <Navbar />
        <Routes>
          <Route path="/" element={<BillForm />} />
          <Route path="/all-bills" element={<AllBills />} />
          <Route path="/invoice/:id" element={<BillInvoice />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;