
import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import {
  Home,
  ShoppingCart,
  ScanBarcode,
  ClipboardList
} from 'lucide-react';

export const useNavbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { currentUser } = useAuth();
  const location = useLocation();
  
  // Add scroll event listener
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  
  // Close mobile menu on location change
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location]);
  
  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };
  
  const navLinks = [
    { name: 'Home', path: '/', icon: <Home size={20} /> },
    { name: 'Scanner', path: '/scanner', icon: <ScanBarcode size={20} /> },
    { name: 'Cart', path: '/cart', icon: <ShoppingCart size={20} /> },
  ];
  
  if (currentUser?.isAdmin) {
    navLinks.push({ name: 'Admin', path: '/admin', icon: <ClipboardList size={20} /> });
  }

  return {
    isScrolled,
    isMenuOpen,
    toggleMenu,
    navLinks
  };
};
