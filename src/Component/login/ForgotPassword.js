import React, { useState } from 'react';
import './login.css';
import { Link } from 'react-router-dom';
import { auth } from '../../firebase';
import { sendPasswordResetEmail } from 'firebase/auth';
import AppLogo from '../../asstes/App-logo.png';

const NEUTRAL_SUCCESS_MESSAGE =
  'If an account exists for this email address, a password reset link has been sent. Please check your inbox and spam folder.';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const validateEmail = (value) => {
    if (!value) {
      return 'Email is required';
    }
    if (!EMAIL_REGEX.test(value)) {
      return 'Enter a valid email address';
    }
    return '';
  };

  const getFirebaseErrorMessage = (code) => {
    switch (code) {
      case 'auth/invalid-email':
        return 'Enter a valid email address.';
      case 'auth/missing-email':
        return 'Email is required.';
      case 'auth/network-request-failed':
        return 'Network error. Please check your internet connection and try again.';
      case 'auth/too-many-requests':
        return 'Too many requests. Please wait a few minutes before trying again.';
      case 'auth/operation-not-allowed':
        return 'Password reset is currently unavailable. Please contact support.';
      default:
        return 'Unable to send reset link right now. Please try again later.';
    }
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const trimmedEmail = email.trim();
    const validationError = validateEmail(trimmedEmail);
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, trimmedEmail);
      setSuccess(NEUTRAL_SUCCESS_MESSAGE);
      setEmail('');
    } catch (err) {
      if (err?.code === 'auth/user-not-found') {
        // Avoid revealing whether the email address is registered
        setSuccess(NEUTRAL_SUCCESS_MESSAGE);
        setEmail('');
      } else {
        console.error('Password reset error:', err);
        setError(getFirebaseErrorMessage(err?.code));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='login-wrapper'>
      <div className='login-container'>
        <div className='login-boxes login-left'></div>

        <div className='login-boxes login-right'>
          <img src={AppLogo} alt="QuickInvo Logo" className="app-logo" />
          <h2 className='login-heading'>Forgot Password</h2>
          <p className='forgot-description'>
            Enter your registered email address and we will send you a link to reset your password.
          </p>

          <form className='forgot-password-form' onSubmit={submitHandler} noValidate>
            <input
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError('');
                if (success) setSuccess('');
              }}
              className='login-input'
              placeholder='Email'
              type='email'
              value={email}
              autoComplete='email'
              disabled={loading}
            />
            {error && <p className="error-text" role="alert">{error}</p>}
            {success && <p className="success-text" role="status">{success}</p>}

            <input
              className='login-input'
              type='submit'
              value={loading ? 'Sending...' : 'Send Reset Link'}
              disabled={loading}
            />
          </form>

          <Link to={'/login'} className='register-link'>Back to Login</Link>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
