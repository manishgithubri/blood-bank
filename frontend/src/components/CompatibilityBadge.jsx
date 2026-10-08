import React from 'react';

const CompatibilityBadge = ({ group, size = 'md', className = '' }) => {
  const sizeClasses = {
    sm: 'w-7 h-7 text-xs font-bold',
    md: 'w-9 h-9 text-sm font-bold',
    lg: 'w-12 h-12 text-base font-extrabold',
    xl: 'w-16 h-16 text-xl font-black',
  };

  return (
    <div
      className={`inline-flex items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-rose-700 text-white shadow-sm shadow-rose-200 shrink-0 ${
        sizeClasses[size] || sizeClasses.md
      } ${className}`}
    >
      {group}
    </div>
  );
};

export default CompatibilityBadge;
