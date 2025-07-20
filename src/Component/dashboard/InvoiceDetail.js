import React, { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db, auth } from '../../firebase';
import { useAuthState } from 'react-firebase-hooks/auth';
import logo from '../../asstes/App-logo.png';

const InvoiceDetail = () => {
  const { id } = useParams();
  const [user] = useAuthState(auth);
  const [invoice, setInvoice] = useState(null);
  const [companyName, setCompanyName] = useState('');
  const [loading, setLoading] = useState(true);
  const printRef = useRef();

  useEffect(() => {
    const fetchInvoice = async () => {
      if (!user || !id) return;

      try {
        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          const userData = userSnap.data();
          setCompanyName(userData.displayName || 'My Company');
        }

        const invoiceRef = doc(userRef, 'invoices', id);
        const invoiceSnap = await getDoc(invoiceRef);

        if (invoiceSnap.exists()) {
          setInvoice({ id: invoiceSnap.id, ...invoiceSnap.data() });
        } else {
          console.error("Invoice not found");
        }
      } catch (error) {
        console.error("Error fetching invoice details:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchInvoice();
  }, [user, id]);

  const handlePrint = () => {
    const printContents = printRef.current.innerHTML;
    const win = window.open('', '', 'width=900,height=650');
    win.document.write('<html><head><title>Print Invoice</title>');
    win.document.write(`
      <style>
        body { font-family: Arial; padding: 20px; }
        .invoice-box { max-width: 800px; margin: auto; border: 1px solid #eee; padding: 30px; position: relative; }
        .title { font-size: 32px; font-weight: bold; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        table, th, td { border: 1px solid #ccc; }
        th, td { padding: 10px; text-align: left; }
        .watermark {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          opacity: 0.08;
          z-index: 0;
        }
        .invoice-content {
          position: relative;
          z-index: 1;
        }
        .print-btn { display: none; }
      </style>
    `);
    win.document.write('</head><body>');
    win.document.write(printContents);
    win.document.write('</body></html>');
    win.document.close();
    win.print();
  };

  if (loading) return <p>Loading invoice details...</p>;
  if (!invoice) return <p>Invoice not found.</p>;

  return (
    <div>
      <div className="invoice-actions" style={{ textAlign: 'right', marginBottom: '20px' }}>
        <button onClick={handlePrint} className="print-btn">Print</button>
      </div>

      <div className="invoice-box" ref={printRef}>
        <img src={logo} alt="Watermark" className="watermark" />

        <div className="invoice-content">
          <div className="header-section">
            <h1 className="title">{companyName}</h1>
            <p>Invoice #: {invoice.id}</p>
            <p>Date: {invoice.date?.toDate().toLocaleDateString()}</p>
          </div>

          <div className="info-section">
            <h3>Bill To:</h3>
            <p><strong>Name:</strong> {invoice.to}</p>
            <p><strong>Phone:</strong> {invoice.phone}</p>
            <p><strong>Address:</strong> {invoice.address}</p>
          </div>

          <div className="info-section">
            <h3>Products</h3>
            <table>
              <thead>
                <tr>
                  <th>Sl. No.</th>
                  <th>Name</th>
                  <th>Price (₹)</th>
                  <th>Qty</th>
                  <th>Total (₹)</th>
                </tr>
              </thead>
              <tbody>
                {invoice.product.map((item, index) => (
                  <tr key={index}>
                    <td>{index + 1}</td>
                    <td>{item.name}</td>
                    <td>{item.price.toFixed(2)}</td>
                    <td>{item.qty}</td>
                    <td>{(item.price * item.qty).toFixed(2)}</td>
                  </tr>
                ))}
                <tr>
                  <td colSpan="4" style={{ textAlign: 'right', fontWeight: 'bold' }}>Grand Total:</td>
                  <td style={{ fontWeight: 'bold' }}>₹{invoice.total.toFixed(2)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div style={{ marginTop: '40px', textAlign: 'center' }}>
            <p>Thank you for your business!</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceDetail;
