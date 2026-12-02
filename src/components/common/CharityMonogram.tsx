import React from 'react';

const TINTS = [
  ['#611192', '#A24FD1'],
  ['#3B055C', '#7B2CB0'],
  ['#00775F', '#2BAE8E'],
  ['#B4475F', '#E07A8F'],
  ['#1F4FA8', '#5C8BE0'],
  ['#9A5B00', '#D99A2B'],
];

/**
 * Stand-in for a charity that hasn't uploaded a logo: its initial on a colour
 * picked from its name. Never show another organisation's logo as a fallback.
 */
export default function CharityMonogram({
  name = '',
  className = '',
}: {
  name?: string;
  className?: string;
}) {
  const [a, b] =
    TINTS[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % TINTS.length];
  return (
    <span
      aria-hidden
      className={`flex items-center justify-center font-primary leading-none text-white ${className}`}
      style={{ background: `linear-gradient(135deg, ${a}, ${b})` }}
    >
      {(name.trim() || 'C').charAt(0).toUpperCase()}
    </span>
  );
}
