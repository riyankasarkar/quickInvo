import React, { useEffect, useState } from 'react';
import '../../Component/dashboard/dashboard.css';
import { auth, db } from '../../firebase';
import { doc, getDoc } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { FiMenu, FiX } from 'react-icons/fi';

export const Dashboard = () => {
  const [companyName, setCompanyName] = useState(localStorage.getItem('companyName') || '');
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const fetchCompanyName = async () => {
      const user = auth.currentUser;
      if (user) {
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          const data = userDoc.data();
          const name = data.displayName || '';
          setCompanyName(name);
          localStorage.setItem('companyName', name);
        }
      }
    };
    fetchCompanyName();
  }, []);

  
  useEffect(() => {
    setLoading(true);
    const timeout = setTimeout(() => {
      setLoading(false);
    }, 500); 

    return () => clearTimeout(timeout);
  }, [location.pathname]);

  const firstLetter = companyName ? companyName[0].toUpperCase() : '';

  const handleLogout = async () => {
    await signOut(auth);
    localStorage.removeItem('companyName');
    navigate('/login');
  };

  return (
    <div className="dashboard-wrapper">
      {loading && (
        <div className="loader-overlay">
          <div className="loader"></div>
        </div>
      )}

      
      <div className="side-nav desktop-sidebar">
        <div className="company-header">
          <div className="logo-circle">{firstLetter}</div>
          <span className="company-name">{companyName}</span>
        </div>
        <button className="logout-btn" onClick={handleLogout}>Logout</button>
        <div className="menu">
          <Link to="/dashboard/home" className="menu-link">Home</Link>
          <Link to="/dashboard/invoices" className="menu-link">Invoices</Link>
          <Link to="/dashboard/newinvoices" className="menu-link">NewInvoices</Link>
          <Link to="/dashboard/settings" className="menu-link">Settings</Link>
        </div>
      </div>

      
      <nav className="dashboard-navbar mobile-navbar">
        <div className="company-brand">
          <div className="logo-circle">{firstLetter}</div>
          <span className="company-name">{companyName}</span>
        </div>
        <button className="logout-btn" onClick={handleLogout}>Logout</button>
        <div className="hamburger-btn" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
        </div>
      </nav>

      {menuOpen && (
        <div className="mobile-menu">
          <Link to="/dashboard/home" className="menu-link" onClick={() => setMenuOpen(false)}>Home</Link>
          <Link to="/dashboard/invoices" className="menu-link" onClick={() => setMenuOpen(false)}>Invoices</Link>
          <Link to="/dashboard/newinvoices" className="menu-link" onClick={() => setMenuOpen(false)}>New Invoices</Link>
          <Link to="/dashboard/settings" className="menu-link" onClick={() => setMenuOpen(false)}>Settings</Link>
        </div>
      )}

      <div className="main-container">
        <Outlet />
      </div>
    </div>
  );
};
