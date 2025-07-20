import React, { useEffect, useState } from 'react';
import { collection, doc, getDocs, deleteDoc } from 'firebase/firestore';
import { db, auth } from '../../firebase';
import { useAuthState } from 'react-firebase-hooks/auth';
import { Link } from 'react-router-dom';

const Invoices = () => {
  const [user] = useAuthState(auth);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInvoices = async () => {
      if (!user) return;

      const userRef = doc(db, 'users', user.uid);
      const invoicesRef = collection(userRef, 'invoices');

      try {
        const snapshot = await getDocs(invoicesRef);
        const data = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        }));

        
        const sorted = data.sort((a, b) => {
          const dateA = a.date?.toDate?.() ?? new Date(0);
          const dateB = b.date?.toDate?.() ?? new Date(0);
          return dateB - dateA;
        });

        setInvoices(sorted);
      } catch (error) {
        console.error('Error fetching invoices:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchInvoices();
  }, [user]);

  const handleDelete = async (invoiceId) => {
    if (!user) return;
    const userRef = doc(db, 'users', user.uid);
    const invoiceRef = doc(collection(userRef, 'invoices'), invoiceId);

    if (window.confirm('Are you sure you want to delete this invoice?')) {
      try {
        await deleteDoc(invoiceRef);
        setInvoices(prev => prev.filter(inv => inv.id !== invoiceId));
      } catch (err) {
        console.error('Error deleting invoice:', err);
        alert('Error deleting invoice.');
      }
    }
  };

  return (
    <div className="invoice-list-page">
      <p className="new-invoice-heading">All Invoices</p>
      {loading ? (
        <p className="loading">Loading invoices...</p>
      ) : invoices.length === 0 ? (
        <p className="no-invoices">No invoices found.</p>
      ) : (
        <div className="invoices-wrapper">
          {invoices.map((invoice) => (
            <div className="invoice-card" key={invoice.id}>
              <div className="invoice-info">
                <p className="invoice-to">{invoice.to}</p>
                <p className="invoice-amount">Rs.{invoice.total}</p>
                <p className="invoice-date">
                  {invoice.date?.toDate().toLocaleDateString()}
                </p>
              </div>
              <div className="invoice-actions">
                <Link to={`/dashboard/invoice-detail/${invoice.id}`}>
                  <button className="view-btn">View</button>
                </Link>
                <button
                  className="delete-btn"
                  onClick={() => handleDelete(invoice.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Invoices;
