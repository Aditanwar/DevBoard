import React from 'react';

const Skeleton = ({ className = '', variant = 'text', count = 1 }) => {
  const baseStyles = 'shimmer-bg animate-pulse rounded-lg bg-zinc-900';
  
  const variants = {
    text: 'h-4 w-full',
    title: 'h-6 w-3/4',
    avatar: 'h-10 w-10 rounded-full',
    rect: 'h-32 w-full',
  };

  const items = Array.from({ length: count });

  return (
    <div className="space-y-2.5 w-full">
      {items.map((_, index) => (
        <div
          key={index}
          className={`${baseStyles} ${variants[variant]} ${className}`}
        />
      ))}
    </div>
  );
};

export default Skeleton;
