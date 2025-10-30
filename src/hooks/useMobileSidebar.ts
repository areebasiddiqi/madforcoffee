import { useState } from 'react';

// Simple shared state for mobile sidebar
let sidebarToggle: (() => void) | null = null;

export const useMobileSidebarToggle = () => {
  return sidebarToggle;
};

export const useMobileSidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  
  const toggle = () => setIsOpen(prev => !prev);
  const close = () => setIsOpen(false);
  
  // Register the toggle function globally
  sidebarToggle = toggle;
  
  return { isOpen, toggle, close };
};
