import React from 'react';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'light',
  size = 'lg',
  className = '',
}) => {
  const heightClass =
    size === 'lg'
      ? 'h-[40px] sm:h-[46px]'
      : size === 'md'
        ? 'h-[34px] sm:h-[38px]'
        : size === 'sm'
          ? 'h-[28px]'
          : 'h-[20px]';

  const img = (
    <img
      src="/earth616-logo.png"
      alt="Earth616"
      width={900}
      height={240}
      draggable={false}
      className={`${heightClass} w-auto max-w-full object-contain select-none block`}
    />
  );

  if (variant === 'dark') {
    return (
      <span
        className={`inline-flex items-center justify-center bg-white p-1 shrink-0 ${className}`}
      >
        {img}
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center justify-center shrink-0 ${className}`}>
      {img}
    </span>
  );
};
