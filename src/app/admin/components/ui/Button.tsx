import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
  isLoading?: boolean;
}

export function Button({ variant = 'primary', isLoading, children, className = '', ...props }: ButtonProps) {
  let baseStyles = "w-full font-bold py-3 px-4 rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2";
  
  if (variant === 'primary') {
    baseStyles += " bg-emerald-500 hover:bg-emerald-600 text-white";
  } else if (variant === 'secondary') {
    baseStyles += " bg-gray-100 hover:bg-gray-200 text-gray-700";
  } else if (variant === 'danger') {
    baseStyles += " bg-red-50 text-red-600 hover:bg-red-100";
  }

  return (
    <button 
      className={`${baseStyles} ${className} disabled:opacity-50`}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading && (
        <svg className="animate-spin h-4 w-4 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      )}
      {children}
    </button>
  );
}
