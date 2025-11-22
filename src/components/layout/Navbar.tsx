
import React from 'react';
import { Link } from 'react-router-dom';
import { useNavbar } from '@/hooks/use-navbar';
import { useCart } from '@/context/CartContext';
import { AnimatePresence } from 'framer-motion';
import DesktopNav from './DesktopNav';
import MobileNavButton from './MobileNavButton';
import MobileMenu from './MobileMenu';

const Navbar = () => {
  const { isScrolled, isMenuOpen, toggleMenu, navLinks } = useNavbar();
  const { totalItems } = useCart();
  
  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 px-4 md:px-6 py-4 ${
          isScrolled 
            ? 'bg-white/80 backdrop-blur-md shadow-sm' 
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-screen-xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2">
            <span className="font-bold text-xl tracking-tight">Smart Basket</span>
          </Link>
          
          {/* Desktop Navigation */}
          <DesktopNav navLinks={navLinks} totalItems={totalItems} />
          
          {/* Mobile Menu Button */}
          <MobileNavButton 
            isMenuOpen={isMenuOpen} 
            toggleMenu={toggleMenu} 
            totalItems={totalItems} 
          />
        </div>
      </nav>
      
      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <MobileMenu navLinks={navLinks} isOpen={isMenuOpen} />
        )}
      </AnimatePresence>
      
      {/* Spacer for fixed navbar */}
      <div className="h-16"></div>
    </>
  );
};

export default Navbar;
