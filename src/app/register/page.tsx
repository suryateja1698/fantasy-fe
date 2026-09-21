"use client";
import React, { useState } from 'react';
import styles from './register.module.css';
import Link from 'next/link';

export default function Register() {
  const [teamName, setTeamName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [globalError, setGlobalError] = useState('');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const validateField = (name: string, value: string) => {
    let errorMsg = '';
    switch (name) {
      case 'email':
        if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          errorMsg = 'Invalid email format';
        }
        break;
      case 'password':
        if (value) {
          if (value.length < 6 || value.length >= 15) {
            errorMsg = 'Password must be at least 6 and less than 15 characters';
          } else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z\d]).+$/.test(value)) {
            errorMsg = 'Password must contain at least 1 uppercase, 1 lowercase, 1 number, and 1 symbol';
          }
        }
        if (confirmPassword && confirmPassword !== value) {
          setErrors(prev => ({ ...prev, confirmPassword: 'Passwords do not match' }));
        } else {
          setErrors(prev => ({ ...prev, confirmPassword: '' }));
        }
        break;
      case 'confirmPassword':
        if (value && password !== value) {
          errorMsg = 'Passwords do not match';
        }
        break;
      case 'teamName':
        if (value) {
          if (value.length >= 15) {
            errorMsg = 'Team name must be less than 15 characters';
          } else if (!/^[a-zA-Z0-9\s]+$/.test(value)) {
            errorMsg = 'Team name cannot contain symbols';
          }
        }
        break;
      case 'username':
        if (value) {
          if (value.length >= 15) {
            errorMsg = 'Username must be less than 15 characters';
          } else if (!/^[a-zA-Z0-9]+$/.test(value)) {
            errorMsg = 'Username cannot contain symbols';
          }
        }
        break;
    }
    setErrors(prev => ({ ...prev, [name]: errorMsg }));
    return !errorMsg;
  };

  const validateAll = () => {
    const isEmailValid = validateField('email', email);
    const isPasswordValid = validateField('password', password);
    const isConfirmValid = validateField('confirmPassword', confirmPassword);
    const isTeamValid = validateField('teamName', teamName);
    const isUserValid = validateField('username', username);
    return isEmailValid && isPasswordValid && isConfirmValid && isTeamValid && isUserValid && 
           email && password && confirmPassword && teamName && username;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGlobalError('');
    
    if (!validateAll()) {
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/users/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          username,
          password,
          reenter_password: confirmPassword,
          team_name: teamName,
          country: "" // Optional field, leaving empty for now
        }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Registration failed');
      }
      
      setSuccess(true);
    } catch (err: any) {
      setGlobalError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className={styles.container}>
        <div className={styles.imageSide}></div>
        <div className={styles.formSide}>
          <div className={styles.card} style={{ textAlign: 'center' }}>
            <h1 className={styles.title}>Welcome to the Game!</h1>
            <p className={styles.subtitle}>Your account has been created successfully.</p>
            <Link href="/login" style={{ color: '#10b981', fontWeight: 600, textDecoration: 'none' }}>
              Go to Sign in
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isFormValid = 
    email.trim().length > 0 && !errors.email &&
    password.length > 0 && !errors.password &&
    confirmPassword.length > 0 && !errors.confirmPassword &&
    teamName.trim().length > 0 && !errors.teamName &&
    username.trim().length > 0 && !errors.username;

  return (
    <div className={styles.container}>
      <div className={styles.imageSide}></div>
      <div className={styles.formSide}>
        <div className={styles.card}>
        <div className={styles.headerRow}>
          <span>Already have an account?</span>
          <Link href="/login">Sign in</Link>
        </div>

        <div className={styles.icon}>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M2 8L6 12L12 4L18 12L22 8V18H2V8Z" fill="#34d399" />
          </svg>
        </div>

        <h1 className={styles.title}>Create Your Account</h1>
        <p className={styles.subtitle}>
          Join thousands of football fans and start your fantasy journey today.
        </p>

        {globalError && (
          <div style={{ backgroundColor: '#fee2e2', color: '#b91c1c', padding: '10px', borderRadius: '8px', marginBottom: '16px', fontSize: '14px' }}>
            {globalError}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className={styles.formGroup}>
            <label className={styles.label}>Team Name</label>
            <div className={styles.inputWrapper}>
              <div className={styles.inputIcon}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
              </div>
              <input type="text" className={styles.input} placeholder="My Awesome Team" value={teamName} onChange={e => { setTeamName(e.target.value); validateField('teamName', e.target.value); }} onBlur={e => validateField('teamName', e.target.value)} required />
            </div>
            {errors.teamName && <span style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'block' }}>{errors.teamName}</span>}
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>Email Address</label>
            <div className={styles.inputWrapper}>
              <div className={styles.inputIcon}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
              </div>
              <input type="email" className={styles.input} placeholder="you@example.com" value={email} onChange={e => { setEmail(e.target.value); validateField('email', e.target.value); }} onBlur={e => validateField('email', e.target.value)} required />
            </div>
            {errors.email && <span style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'block' }}>{errors.email}</span>}
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>Username</label>
            <div className={styles.inputWrapper}>
              <div className={styles.inputIcon}>
                <span>@</span>
              </div>
              <input type="text" className={styles.input} placeholder="johndoe" value={username} onChange={e => { setUsername(e.target.value); validateField('username', e.target.value); }} onBlur={e => validateField('username', e.target.value)} required />
            </div>
            {errors.username ? (
              <span style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'block' }}>{errors.username}</span>
            ) : (
              <span className={styles.helperText}>This will be visible to other users</span>
            )}
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>Password</label>
            <div className={styles.inputWrapper}>
              <div className={styles.inputIcon}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
              </div>
              <input type="password" className={styles.input} placeholder="Create a password" value={password} onChange={e => { setPassword(e.target.value); validateField('password', e.target.value); }} onBlur={e => validateField('password', e.target.value)} required minLength={6} />
              <div className={styles.eyeIcon}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
              </div>
            </div>
            {errors.password ? (
              <span style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'block' }}>{errors.password}</span>
            ) : (
              <span className={styles.helperText}>Use at least 6 characters</span>
            )}
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>Confirm Password</label>
            <div className={styles.inputWrapper}>
              <div className={styles.inputIcon}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
              </div>
              <input type="password" className={styles.input} placeholder="Confirm your password" value={confirmPassword} onChange={e => { setConfirmPassword(e.target.value); validateField('confirmPassword', e.target.value); }} onBlur={e => validateField('confirmPassword', e.target.value)} required />
              <div className={styles.eyeIcon}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
              </div>
            </div>
            {errors.confirmPassword && <span style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px', display: 'block' }}>{errors.confirmPassword}</span>}
          </div>

          <button type="submit" className={styles.submitBtn} disabled={loading || !isFormValid} style={{ opacity: (!isFormValid || loading) ? 0.6 : 1, cursor: (!isFormValid || loading) ? 'not-allowed' : 'pointer' }}>
            {loading ? 'Creating...' : 'Create Account'}
          </button>
        </form>
      </div>
      </div>
    </div>
  );
}
