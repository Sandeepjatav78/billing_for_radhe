import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import QRCode from 'qrcode';

const PHARMACY_DETAILS = {
  name: "RADHE PHARMACY",
  address: "Near Hari Singh Chowk, Devi Mandir Road, Panipat",
  gstin: "06AAHFR3024G1ZQ",
  dlNo: "WLP20B2025HR00211, WLF21B2025HR00210",
  phone: "9817500669, 8287857882",
  email: "radhepharmacy099@gmail.com",
  googleReviewUrl: "https://g.page/r/CQ4qGnEkSoD0EBM/review",
  upiId: "9817500669@okbizaxis"
};

const numberToWords = (num) => {
  const a = ['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'];
  const b = ['', '', 'Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
  if ((num = num.toString()).length > 9) return 'overflow';
  let n = ('000000000' + num).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
  if (!n) return '';
  let str = '';
  str += (n[1] != 0) ? (a[Number(n[1])] || b[n[1][0]] + ' ' + a[n[1][1]]) + 'Crore ' : '';
  str += (n[2] != 0) ? (a[Number(n[2])] || b[n[2][0]] + ' ' + a[n[2][1]]) + 'Lakh ' :  '';
  str += (n[3] != 0) ? (a[Number(n[3])] || b[n[3][0]] + ' ' + a[n[3][1]]) + 'Thousand ' : '';
  str += (n[4] != 0) ? (a[Number(n[4])] || b[n[4][0]] + ' ' + a[n[4][1]]) + 'Hundred ' : '';
  str += (n[5] != 0) ? ((str != '') ? 'And ' : '') + (a[Number(n[5])] || b[n[5][0]] + ' ' + a[n[5][1]]) + 'Only' : '';
  return str;
};

const BillInvoice = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [bill, setBill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentQR, setPaymentQR] = useState('');
  const [reviewQR, setReviewQR] = useState('');

  useEffect(() => {
    fetchBill();
  }, [id]);

 const fetchBill = async () => {
    try {
      // RESTORED: Fetching real data from your API
      const response = await axios.get(`/api/bills/${id}`);
      setBill(response.data);
      
      // Generate QR codes based on the real bill amount
      const amount = Math.round(response.data.totalAmount);
      const upiString = `upi://pay?pa=${PHARMACY_DETAILS.upiId}&pn=${encodeURIComponent(PHARMACY_DETAILS.name)}&am=${amount}&cu=INR`;
      
      const paymentQRCode = await QRCode.toDataURL(upiString);
      const reviewQRCode = await QRCode.toDataURL(PHARMACY_DETAILS.googleReviewUrl);
      
      setPaymentQR(paymentQRCode);
      setReviewQR(reviewQRCode);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching bill:', error);
      alert('Error loading bill'); // Added alert back so you know if it fails
      setLoading(false);
    }
  };
  const handlePrint = () => {
    window.print();
  };

  if (loading) return <div>Loading...</div>;
  if (!bill) return <div>Bill not found</div>;

  const date = new Date(bill.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const time = new Date(bill.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  const amountInWords = numberToWords(Math.round(bill.totalAmount));

  return (
    <>
      <div className="invoice-wrapper">
        <div className="page">
          
          {/* HEADER SECTION */}
          <div className="invoice-header">
            <div className="header-left">
              <h1 className="brand-name">{PHARMACY_DETAILS.name}</h1>
              <div className="brand-address">{PHARMACY_DETAILS.address}</div>
              <div className="brand-info">
                <strong>GSTIN:</strong> {PHARMACY_DETAILS.gstin} | <strong>DL:</strong> {PHARMACY_DETAILS.dlNo}
              </div>
              <div className="brand-info">
                 <strong>Phone:</strong> {PHARMACY_DETAILS.phone}
              </div>
            </div>
            <div className="header-right">
              <div className="invoice-title">TAX INVOICE</div>
              <table className="meta-table">
                <tbody>
                  <tr><td>Invoice #:</td><th>{bill.billNumber}</th></tr>
                  <tr><td>Date:</td><th>{date}</th></tr>
                  <tr><td>Time:</td><th>{time}</th></tr>
                  <tr><td>Mode:</td><th>{bill.paymentMethod}</th></tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* CUSTOMER INFO */}
          <div className="customer-strip">
            <div className="cust-group">
              <span className="lbl">Patient Name:</span>
              <span className="val">{bill.customerName}</span>
            </div>
            <div className="cust-group">
              <span className="lbl">Mobile:</span>
              <span className="val">{bill.customerPhone}</span>
            </div>
            <div className="cust-group">
              <span className="lbl">Doctor Ref:</span>
              <span className="val">{bill.doctorName || 'Self'}</span>
            </div>
          </div>

          {/* TABLE SECTION */}
          <div className="table-container">
            <table className="items-table">
              <thead>
                <tr>
                  <th style={{ width: '5%' }}>#</th>
                  <th style={{ width: '35%' }}>Description</th>
                  <th style={{ width: '10%' }}>Batch</th>
                  <th style={{ width: '10%' }}>Exp.</th>
                  <th style={{ width: '10%' }}>MRP</th>
                  <th style={{ width: '10%' }}>Rate</th>
                  <th style={{ width: '5%' }}>Qty</th>
                  <th style={{ width: '15%', textAlign: 'right' }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {bill.items.map((item, i) => {
                  const expiryDate = item.expiry ? new Date(item.expiry + '-01').toLocaleDateString('en-IN', { month: 'short', year: '2-digit' }) : '-';
                  return (
                    <tr key={i}>
                      <td>{i + 1}</td>
                      <td>
                        <div className="item-name">{item.medicineName}</div>
                        <div className="item-meta">HSN: {item.hsn}</div>
                      </td>
                      <td>{item.batch}</td>
                      <td>{expiryDate}</td>
                      <td style={{ textDecoration: 'line-through', color: '#777' }}>{item.mrp}</td>
                      <td>{item.price}</td>
                      <td style={{textAlign:'center'}}>{item.quantity}</td>
                      <td style={{ textAlign: 'right', fontWeight: 'bold' }}>₹{item.total.toFixed(2)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* LOWER SECTION (Splits into Marketing/Terms (Left) and Totals (Right)) */}
          <div className="lower-section">
            
            {/* LEFT COLUMN: QR Codes, Terms, Health Tip */}
            <div className="lower-left">
              <div className="amount-words-box">
                <span className="lbl">Amount in Words:</span><br/>
                <span className="val">{amountInWords} Rupees Only</span>
              </div>

              {/* QR Container */}
              <div className="qr-container">
                {paymentQR && (
                  <div className="qr-item">
                    <img src={paymentQR} alt="Pay" />
                    <span>Scan to Pay<br/>₹{Math.round(bill.totalAmount)}</span>
                  </div>
                )}
                {reviewQR && (
                  <div className="qr-item">
                    <img src={reviewQR} alt="Review" />
                    <span>Rate Us<br/>On Google</span>
                  </div>
                )}
                <div className="health-tip">
                  <strong>🍎 Health Tip:</strong> Always complete your full course of antibiotics as prescribed.
                </div>
              </div>

              <div className="terms-box">
                <strong>Terms & Conditions:</strong>
                <ul>
                  <li>Goods once sold will not be taken back without original bill (within 7 days).</li>
                  <li>Cut strips, loose tablets & fridge items are non-returnable.</li>
                  <li>All disputes subject to Panipat Jurisdiction.</li>
                </ul>
              </div>
            </div>

            {/* RIGHT COLUMN: Math & Signatures */}
            <div className="lower-right">
              <div className="totals-box">
                <div className="row">
                  <span>Taxable Amount</span>
                  <span>₹{bill.totalTaxable.toFixed(2)}</span>
                </div>
                <div className="row">
                  <span>Total GST</span>
                  <span>₹{bill.totalGST.toFixed(2)}</span>
                </div>
                <div className="row">
                  <span>Round Off</span>
                  <span>₹0.00</span>
                </div>
                <div className="row grand-total">
                  <span>NET PAYABLE</span>
                  <span>₹{Math.round(bill.totalAmount).toFixed(2)}</span>
                </div>
              </div>

              <div className="signature-area">
                <div className="sign-box">
                  For <strong>{PHARMACY_DETAILS.name}</strong>
                  <div className="sign-space"></div>
                  <span>Authorized Signatory</span>
                </div>
              </div>
            </div>
          </div>

          {/* FOOTER STRIP */}
          <div className="footer-strip">
            <span>🚑 Ambulance: 102</span>
            <span>📞 Store: {PHARMACY_DETAILS.phone.split(',')[0]}</span>
            <span>💊 100% Genuine Medicines Guaranteed</span>
          </div>

        </div>

        {/* Action Buttons */}
        <div className="action-buttons no-print">
          <button onClick={handlePrint} className="btn-print">🖨️ Print Invoice (A4)</button>
          <button onClick={() => navigate('/')} className="btn-new">Back</button>
        </div>
      </div>

      <style>{`
        :root {
          --primary: #0f766e;
          --primary-dark: #0f5853;
          --gray-light: #f3f4f6;
          --border: #e5e7eb;
        }

        body {
          background: #e2e8f0;
          font-family: 'Inter', sans-serif;
        }

        .invoice-wrapper {
          padding: 20px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        /* A4 PAGE SETUP */
        .page {
          width: 210mm;
          min-height: 297mm;
          background: white;
          padding: 15mm;
          box-shadow: 0 10px 30px rgba(0,0,0,0.1);
          box-sizing: border-box;
          position: relative;
          display: flex;
          flex-direction: column;
        }

        /* HEADER */
        .invoice-header {
          display: flex;
          justify-content: space-between;
          border-bottom: 2px solid var(--primary);
          padding-bottom: 15px;
          margin-bottom: 15px;
        }
        .header-left { width: 60%; }
        .brand-name { 
          font-size: 32px; font-weight: 800; color: var(--primary); margin: 0; 
          text-transform: uppercase; letter-spacing: -0.5px;
        }
        .brand-address { font-size: 11px; margin-bottom: 6px; color: #444; width: 80%; }
        .brand-info { font-size: 11px; color: #333; margin-bottom: 2px; }

        .header-right { width: 35%; text-align: right; }
        .invoice-title { 
          font-size: 18px; font-weight: 900; color: #aaa; letter-spacing: 2px; margin-bottom: 10px; 
        }
        .meta-table { width: 100%; border-collapse: collapse; font-size: 11px; }
        .meta-table td { text-align: right; padding-right: 10px; color: #666; }
        .meta-table th { text-align: right; color: #000; }

        /* CUSTOMER STRIP */
        .customer-strip {
          background: var(--gray-light);
          padding: 10px 15px;
          border-radius: 6px;
          display: flex;
          justify-content: space-between;
          font-size: 12px;
          margin-bottom: 20px;
          border: 1px solid var(--border);
        }
        .cust-group { display: flex; flex-direction: column; }
        .cust-group .lbl { font-size: 10px; color: #666; text-transform: uppercase; font-weight: bold; }
        .cust-group .val { font-weight: 600; font-size: 13px; }

        /* ITEMS TABLE */
        .table-container { flex-grow: 1; }
        .items-table { width: 100%; border-collapse: collapse; font-size: 11px; }
        .items-table th { 
          background: var(--primary); color: white; padding: 8px; text-align: left; 
          text-transform: uppercase; letter-spacing: 0.5px; font-size: 10px;
        }
        .items-table td { padding: 8px; border-bottom: 1px solid #eee; vertical-align: top; }
        .item-name { font-weight: 600; color: #000; }
        .item-meta { font-size: 9px; color: #666; margin-top: 2px; }

        /* LOWER SECTION - THE BIG SPLIT */
        .lower-section {
          display: flex;
          justify-content: space-between;
          margin-top: 20px;
          border-top: 2px solid #333;
          padding-top: 20px;
        }

        .lower-left { width: 60%; padding-right: 20px; }
        .lower-right { width: 35%; }

        /* Amount Words */
        .amount-words-box { margin-bottom: 15px; }
        .amount-words-box .lbl { font-size: 10px; color: #666; }
        .amount-words-box .val { font-size: 12px; font-weight: 700; color: var(--primary); text-transform: capitalize; }

        /* QR Codes Area */
        .qr-container { display: flex; gap: 15px; margin-bottom: 15px; align-items: start; }
        .qr-item { 
          border: 1px solid #ddd; padding: 5px; border-radius: 6px; text-align: center; width: 80px; 
        }
        .qr-item img { width: 100%; display: block; }
        .qr-item span { font-size: 9px; font-weight: 700; display: block; margin-top: 4px; line-height: 1.2; }
        
        .health-tip { 
          background: #ecfdf5; border: 1px solid #a7f3d0; padding: 8px; 
          border-radius: 6px; font-size: 10px; color: #065f46; flex: 1;
        }

        /* Terms */
        .terms-box { font-size: 9px; color: #555; line-height: 1.4; }
        .terms-box ul { padding-left: 15px; margin: 4px 0 0 0; }

        /* Totals Area */
        .totals-box { background: var(--gray-light); padding: 15px; border-radius: 8px; }
        .totals-box .row { display: flex; justify-content: space-between; font-size: 11px; margin-bottom: 6px; }
        .totals-box .grand-total { 
          border-top: 2px solid #999; padding-top: 8px; margin-top: 8px; 
          font-weight: 800; font-size: 16px; color: var(--primary);
        }

        /* Signature */
        .signature-area { margin-top: 40px; text-align: right; }
        .sign-box { font-size: 10px; display: inline-block; text-align: center; }
        .sign-space { height: 40px; border-bottom: 1px solid #000; margin-bottom: 4px; width: 150px; }

        /* Footer Strip */
        .footer-strip {
          margin-top: auto; /* Pushes to bottom */
          background: #1f2937; color: white; padding: 8px 20px;
          border-radius: 50px; display: flex; justify-content: space-between;
          font-size: 10px; font-weight: 600; margin-top: 20px;
        }

        /* BUTTONS */
        .action-buttons { margin-top: 20px; display: flex; gap: 10px; }
        .btn-print { background: var(--primary); color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer; font-weight: bold; }
        .btn-new { background: #666; color: white; border: none; padding: 10px 20px; border-radius: 6px; cursor: pointer; }

        /* PRINT MEDIA QUERY */
        @media print {
          @page { size: A4; margin: 0; }
          body { background: white; margin: 0; }
          .invoice-wrapper { padding: 0; display: block; }
          .page { 
            width: 210mm; height: 297mm; margin: 0; padding: 15mm; 
            box-shadow: none; border: none; 
          }
          .no-print { display: none !important; }
          /* Ensure colors print correctly */
          * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        }
      `}</style>
    </>
  );
};

export default BillInvoice;