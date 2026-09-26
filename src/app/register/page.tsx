"use client";
import React, { useState } from 'react';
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
      <div className="min-h-screen bg-[#f9fafb] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-sm border border-gray-100 p-10 text-center">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center mx-auto mb-6">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-8 h-8"><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Welcome to the Game!</h1>
          <p className="text-gray-500 mb-8">Your account has been created successfully.</p>
          <Link href="/login" className="inline-block bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 px-8 rounded-xl transition-colors">
            Go to Sign in
          </Link>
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
    <div className="min-h-screen bg-[#f9fafb] flex items-center justify-center p-4 py-12">
      <div className="max-w-xl w-full bg-white rounded-2xl shadow-sm border border-gray-100 p-8 relative">
        <div className="absolute top-8 right-8 text-sm">
          <span className="text-gray-500">Already have an account? </span>
          <Link href="/login" className="text-emerald-500 font-bold hover:underline">Sign in</Link>
        </div>

        <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-500 flex items-center justify-center mb-6">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
          </svg>
        </div>

        <h1 className="text-3xl font-bold text-gray-900 mb-2">Create Your Account</h1>
        <p className="text-gray-500 text-sm mb-8">
          Join thousands of football fans and start your fantasy journey today.
        </p>

        {globalError && (
          <div className="bg-red-50 text-red-700 p-3 rounded-xl mb-6 text-sm font-medium border border-red-100 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 shrink-0"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" /></svg>
            {globalError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Team Name</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                </div>
                <input 
                  type="text" 
                  className={`w-full bg-gray-50 border ${errors.teamName ? 'border-red-300 focus:ring-red-500' : 'border-gray-200 focus:ring-emerald-500'} text-gray-900 rounded-xl px-4 py-2.5 pl-10 text-sm focus:ring-2 focus:border-transparent outline-none transition-all`}
                  placeholder="My Awesome Team" 
                  value={teamName} 
                  onChange={e => { setTeamName(e.target.value); validateField('teamName', e.target.value); }} 
                  onBlur={e => validateField('teamName', e.target.value)} 
                  required 
                />
              </div>
              {errors.teamName && <span className="text-red-500 text-xs mt-1 block font-medium">{errors.teamName}</span>}
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Username</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 font-bold">@</div>
                <input 
                  type="text" 
                  className={`w-full bg-gray-50 border ${errors.username ? 'border-red-300 focus:ring-red-500' : 'border-gray-200 focus:ring-emerald-500'} text-gray-900 rounded-xl px-4 py-2.5 pl-10 text-sm focus:ring-2 focus:border-transparent outline-none transition-all`}
                  placeholder="johndoe" 
                  value={username} 
                  onChange={e => { setUsername(e.target.value); validateField('username', e.target.value); }} 
                  onBlur={e => validateField('username', e.target.value)} 
                  required 
                />
              </div>
              {errors.username ? (
                <span className="text-red-500 text-xs mt-1 block font-medium">{errors.username}</span>
              ) : (
                <span className="text-gray-400 text-[11px] mt-1 block">Visible to other users</span>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Email Address</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
              </div>
              <input 
                type="email" 
                className={`w-full bg-gray-50 border ${errors.email ? 'border-red-300 focus:ring-red-500' : 'border-gray-200 focus:ring-emerald-500'} text-gray-900 rounded-xl px-4 py-2.5 pl-10 text-sm focus:ring-2 focus:border-transparent outline-none transition-all`}
                placeholder="you@example.com" 
                value={email} 
                onChange={e => { setEmail(e.target.value); validateField('email', e.target.value); }} 
                onBlur={e => validateField('email', e.target.value)} 
                required 
              />
            </div>
            {errors.email && <span className="text-red-500 text-xs mt-1 block font-medium">{errors.email}</span>}
          </div>

          <div className="grid grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                </div>
                <input 
                  type="password" 
                  className={`w-full bg-gray-50 border ${errors.password ? 'border-red-300 focus:ring-red-500' : 'border-gray-200 focus:ring-emerald-500'} text-gray-900 rounded-xl px-4 py-2.5 pl-10 text-sm focus:ring-2 focus:border-transparent outline-none transition-all`}
                  placeholder="Create password" 
                  value={password} 
                  onChange={e => { setPassword(e.target.value); validateField('password', e.target.value); }} 
                  onBlur={e => validateField('password', e.target.value)} 
                  required 
                  minLength={6} 
                />
              </div>
              {errors.password ? (
                <span className="text-red-500 text-xs mt-1 block font-medium">{errors.password}</span>
              ) : (
                <span className="text-gray-400 text-[11px] mt-1 block">At least 6 chars</span>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Confirm Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                </div>
                <input 
                  type="password" 
                  className={`w-full bg-gray-50 border ${errors.confirmPassword ? 'border-red-300 focus:ring-red-500' : 'border-gray-200 focus:ring-emerald-500'} text-gray-900 rounded-xl px-4 py-2.5 pl-10 text-sm focus:ring-2 focus:border-transparent outline-none transition-all`}
                  placeholder="Confirm password" 
                  value={confirmPassword} 
                  onChange={e => { setConfirmPassword(e.target.value); validateField('confirmPassword', e.target.value); }} 
                  onBlur={e => validateField('confirmPassword', e.target.value)} 
                  required 
                />
              </div>
              {errors.confirmPassword && <span className="text-red-500 text-xs mt-1 block font-medium">{errors.confirmPassword}</span>}
            </div>
          </div>

          <button 
            type="submit" 
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3.5 px-4 rounded-xl mt-6 shadow-sm transition-all flex justify-center items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed" 
            disabled={loading || !isFormValid}
          >
            {loading ? (
              <><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> Creating Account...</>
            ) : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
}
