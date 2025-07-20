import React, { useState } from 'react';
import '../login/login.css';
import { Link, useNavigate } from 'react-router-dom';
import { auth, db } from '../../firebase';
import { createUserWithEmailAndPassword, sendEmailVerification } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import AppLogo from '../../asstes/App-logo.png';



function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [companyname, setCompanyName] = useState('');
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const validateForm = () => {
    const newErrors = {};
    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Enter a valid email address';
    }

    if (!companyname.trim()) {
      newErrors.companyname = 'Company Name is required';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/.test(password)) {
      newErrors.password =
        'Password must be at least 8 characters and include uppercase, lowercase, number, and special character';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Save user in Firestore
      await setDoc(doc(db, "users", user.uid), {
        displayName: companyname,
        email: email,
        uid: user.uid
      });

      // Send verification email
      await sendEmailVerification(user);

      alert("Verification email sent. Please check your inbox and spam folder.");
      navigate('/login');
    } catch (err) {
      console.error("Error during registration:", err);
      setErrors({ submit: err.message });
    }
  };

  return (
    <div className='login-wrapper'>
      <div className='login-container'>
        <div className='login-boxes login-left'></div>

        <div className='login-boxes login-right'>
          <img src={AppLogo} alt="QuickInvo Logo" className="app-logo" />
          <h2 className='login-heading'>Register</h2>
          <form onSubmit={submitHandler}>
            <input
              onChange={(e) => setEmail(e.target.value)}
              className='login-input'
              placeholder='Email'
              type='text'
              value={email}
            />
            {errors.email && <p className="error-text">{errors.email}</p>}

            <input
              onChange={(e) => setCompanyName(e.target.value)}
              className='login-input'
              placeholder='Company Name'
              type='text'
              value={companyname}
            />
            {errors.companyname && <p className="error-text">{errors.companyname}</p>}

            <input
              onChange={(e) => setPassword(e.target.value)}
              className='login-input'
              placeholder='Password'
              type='password'
              value={password}
            />
            {errors.password && <p className="error-text">{errors.password}</p>}

            <p className="password-guidelines">
              Password must be at least 8 characters and include uppercase, lowercase, number, and special character.
            </p>

            <input className='login-input' type='submit' value="Register" />
            {errors.submit && <p className="error-text">{errors.submit}</p>}
          </form>

          <Link to={'/login'} className='register-link'>Already Have an Account? Login</Link>
        </div>
      </div>
    </div>
  );
}

export default Register;
