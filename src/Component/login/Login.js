import React, { useState } from 'react';
import './login.css';
import { Link, useNavigate } from 'react-router-dom';
import { auth } from '../../firebase';
import { signInWithEmailAndPassword, signOut, sendEmailVerification } from 'firebase/auth';
import AppLogo from '../../asstes/App-logo.png';



function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const validateForm = () => {
    const newErrors = {};
    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Enter a valid email address';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      if (!user.emailVerified) {
        await sendEmailVerification(user);
        await signOut(auth);
        alert("Your email is not verified. We've sent a new verification email. Please check your inbox or spam folder.");
        return;
      }

      navigate('/dashboard');
    } catch (error) {
      console.error(error);
      setErrors({ submit: 'Invalid email or password' });
    }
  };

  return (
    <div className='login-wrapper'>
      <div className='login-container'>
        <div className='login-boxes login-left'></div>

        <div className='login-boxes login-right'>
          <img src={AppLogo} alt="QuickInvo Logo" className="app-logo" />
          <h2 className='login-heading'>Login</h2>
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
              onChange={(e) => setPassword(e.target.value)}
              className='login-input'
              placeholder='Password'
              type='password'
              value={password}
            />
            {errors.password && <p className="error-text">{errors.password}</p>}

            <Link to={'/forgot-password'} className='forgot-password-link'>
              Forgot Password?
            </Link>

            <input className='login-input' type='submit' value="Login" />
            {errors.submit && <p className="error-text">{errors.submit}</p>}
          </form>

          <Link to={'/register'} className='register-link'>Create an Account</Link>
        </div>
      </div>
    </div>
  );
}

export default Login;
