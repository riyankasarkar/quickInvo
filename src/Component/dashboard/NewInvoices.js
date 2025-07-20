import React, { useState } from 'react';
import { db, auth } from '../../firebase';
import { addDoc, collection, Timestamp, doc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { useAuthState } from 'react-firebase-hooks/auth';

export const NewInvoices = () => {
  const [user] = useAuthState(auth);

  const [to, setTo] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [qty, setQty] = useState('');
  const [product, setProduct] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const validateInputs = () => {
    if (!to || !phone || !address || !name || !price || !qty) {
      alert("All fields are required.");
      return false;
    }

    if (!/^[A-Za-z\s]+$/.test(to)) {
      alert("To field should contain only alphabets.");
      return false;
    }

    if (!/^\d{10}$/.test(phone)) {
      alert("Phone number must be exactly 10 digits.");
      return false;
    }

    if (!/^\d+(\.\d{1,2})?$/.test(price)) {
      alert("Price should be a valid number.");
      return false;
    }

    if (!/^\d+$/.test(qty)) {
      alert("Quantity must be a whole number.");
      return false;
    }

    return true;
  };

  const addProduct = (e) => {
    e.preventDefault();

    if (!validateInputs()) return;

    setProduct([
      ...product,
      {
        id: product.length,
        name: name,
        price: parseFloat(price),
        qty: parseInt(qty)
      }
    ]);

    const t = parseFloat(price) * parseInt(qty);
    setTotal(total + t);

    setName('');
    setPrice('');
    setQty('');
  };

  const saveData = async () => {
    if (!to || !phone || !address || product.length === 0) {
      alert("Please fill in all invoice details and add at least one product.");
      return;
    }

    setLoading(true);

    try {
      const userRef = doc(db, 'users', user.uid);
      await addDoc(collection(userRef, 'invoices'), {
        to,
        phone,
        address,
        product,
        total,
        date: Timestamp.fromDate(new Date())
      });

      navigate('/dashboard/invoices');
    } catch (error) {
      console.error("Error saving invoice:", error);
      setLoading(false);
    }
  };

  return (
    <div>
      {loading && (
        <div className="loader-overlay">
          <div className="loader"></div>
        </div>
      )}

      <div className='header-row'>
        <p className='new-invoice-heading'>New Invoices</p>
        <button onClick={saveData} className='save-btn' type="button">Save Invoice</button>
      </div>

      <form className='new-invoice-form' onSubmit={addProduct}>
        <div className='first-row'>
          <input onChange={e => setTo(e.target.value)} placeholder='To' value={to} />
          <input onChange={e => setPhone(e.target.value)} placeholder='Phone' value={phone} />
          <input onChange={e => setAddress(e.target.value)} placeholder='Address' value={address} />
        </div>

        <div className='first-row'>
          <input onChange={e => setName(e.target.value)} placeholder='Product Name' value={name} />
          <input onChange={e => setPrice(e.target.value)} placeholder='Price' value={price} />
          <input onChange={e => setQty(e.target.value)} placeholder='Quantity' value={qty} />
        </div>

        <div className="btn-group">
          <button type="submit" className='add-btn'>Add Product</button>
          <button
            type="button"
            onClick={() => {
              setProduct([]);
              setTotal(0);
            }}
            className='reset-btn'
          >
            Reset
          </button>
        </div>
      </form>

      {product.length > 0 && (
        <div className='product-wrapper'>
          <div className='product-list'>
            <p>Serial No</p>
            <p>Product Name</p>
            <p>Price</p>
            <p>Quantity</p>
            <p>Total Price</p>
          </div>
          {product.map((data, index) => (
            <div className='product-list item-row' key={index}>
              <p>{index + 1}</p>
              <p>{data.name}</p>
              <p>{data.price}</p>
              <p>{data.qty}</p>
              <p>{(data.qty * data.price).toFixed(2)}</p>
            </div>
          ))}
          <div className='total-wrapper'>
            <p>Total: {total.toFixed(2)}</p>
          </div>
        </div>
      )}
    </div>
  );
};
