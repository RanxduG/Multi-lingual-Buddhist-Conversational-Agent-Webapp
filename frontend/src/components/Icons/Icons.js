import React from 'react';

// All icons default to 20×20. Accept `size` and `className` props.

export function MenuIcon({ size = 20, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <line x1="3" y1="5" x2="17" y2="5" />
      <line x1="3" y1="10" x2="17" y2="10" />
      <line x1="3" y1="15" x2="17" y2="15" />
    </svg>
  );
}

export function PlusIcon({ size = 20, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <line x1="10" y1="3" x2="10" y2="17" />
      <line x1="3" y1="10" x2="17" y2="10" />
    </svg>
  );
}

export function SendIcon({ size = 20, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <line x1="18" y1="2" x2="9" y2="11" />
      <polygon points="18,2 11,18 9,11 2,9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function ChatBubbleIcon({ size = 20, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M17 10.5c0 3.038-3.134 5.5-7 5.5a8.16 8.16 0 01-3.114-.612L3 17l.9-2.796C3.323 13.308 3 12.428 3 11.5c0-3.038 3.134-5.5 7-5.5s7 2.462 7 4.5z" />
    </svg>
  );
}

export function TrashIcon({ size = 20, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <polyline points="5,6 6,17 14,17 15,6" />
      <line x1="3" y1="6" x2="17" y2="6" />
      <path d="M8 6V4h4v2" />
    </svg>
  );
}

export function EditIcon({ size = 20, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M14.5 2.5a2.121 2.121 0 013 3L6 17l-4 1 1-4L14.5 2.5z" />
    </svg>
  );
}

export function ChevronLeftIcon({ size = 20, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <polyline points="13,4 7,10 13,16" />
    </svg>
  );
}

export function ChevronRightIcon({ size = 20, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <polyline points="7,4 13,10 7,16" />
    </svg>
  );
}

export function LoadingIcon({ size = 20, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      className={`loading-spinner ${className}`}
      aria-hidden="true"
    >
      <circle cx="10" cy="10" r="7" strokeOpacity="0.2" />
      <path d="M10 3a7 7 0 017 7" />
    </svg>
  );
}

// Dharma wheel — abstract 8-spoked wheel, clean and minimal
export function BotIcon({ size = 20, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      {/* Outer circle */}
      <circle cx="10" cy="10" r="7.5" />
      {/* Hub circle */}
      <circle cx="10" cy="10" r="2" />
      {/* 8 spokes */}
      <line x1="10" y1="2.5" x2="10" y2="8" />
      <line x1="10" y1="12" x2="10" y2="17.5" />
      <line x1="2.5" y1="10" x2="8" y2="10" />
      <line x1="12" y1="10" x2="17.5" y2="10" />
      <line x1="4.45" y1="4.45" x2="8.59" y2="8.59" />
      <line x1="11.41" y1="11.41" x2="15.55" y2="15.55" />
      <line x1="15.55" y1="4.45" x2="11.41" y2="8.59" />
      <line x1="8.59" y1="11.41" x2="4.45" y2="15.55" />
    </svg>
  );
}

export function UserIcon({ size = 20, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="10" cy="7" r="3.5" />
      <path d="M2.5 18c0-4.142 3.358-7.5 7.5-7.5s7.5 3.358 7.5 7.5" />
    </svg>
  );
}

export function StopIcon({ size = 20, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <rect x="4" y="4" width="12" height="12" rx="2" />
    </svg>
  );
}

export function CopyIcon({ size = 20, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="7" y="7" width="10" height="10" rx="1.5" />
      <path d="M13 7V4.5A1.5 1.5 0 0011.5 3h-7A1.5 1.5 0 003 4.5v7A1.5 1.5 0 004.5 13H7" />
    </svg>
  );
}

export function CheckIcon({ size = 20, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <polyline points="4,10 8,14 16,6" />
    </svg>
  );
}

export function RetryIcon({ size = 20, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M1.5 10A8.5 8.5 0 1110 1.5" />
      <polyline points="1.5,1.5 1.5,10 10,10" />
    </svg>
  );
}
