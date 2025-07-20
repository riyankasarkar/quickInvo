import React, { useEffect, useState } from 'react';
import { auth, db } from '../../firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';

export const Settings = () => {
  const [companyName, setCompanyName] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchUserData = async () => {
      const user = auth.currentUser;
      if (user) {
        const userRef = doc(db, 'users', user.uid);
        const snapshot = await getDoc(userRef);
        if (snapshot.exists()) {
          const data = snapshot.data();
          setCompanyName(data.displayName || '');
        }
      }
    };
    fetchUserData();
  }, []);

  const handleSave = async () => {
    if (!companyName.trim()) {
      alert("Company name cannot be empty.");
      return;
    }

    if (companyName.trim().length < 2) {
      alert("Company name should be at least 2 characters.");
      return;
    }

    const user = auth.currentUser;
    if (!user) return;

    setLoading(true);

    try {
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        displayName: companyName.trim(),
      });

      localStorage.setItem('companyName', companyName.trim());

      alert('Changes saved successfully!');
      window.location.reload();
    } catch (error) {
      console.error("Error updating company name:", error);
      setLoading(false);
    }
  };

  return (
    <div className="settings-container">
      {loading && (
        <div className="loader-overlay">
          <div className="loader"></div>
        </div>
      )}

      <h2>Settings</h2>

      <div className="form-group">
        <label>Company Name</label>
        <input
          type="text"
          placeholder="Enter your company name"
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
        />
      </div>

      <button className="save-btn" onClick={handleSave}>
        Save Changes
      </button>
    </div>
  );
};
