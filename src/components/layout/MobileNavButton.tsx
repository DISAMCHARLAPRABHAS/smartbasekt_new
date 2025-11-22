
import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface MobileNavButtonProps {
  isMenuOpen: boolean;
  toggleMenu: () => void;
  totalItems: number;
}

const MobileNavButton = ({ isMenuOpen, toggleMenu, totalItems }: MobileNavButtonProps) => {
  return (
    <div className="flex md:hidden items-center space-x-2">
      <Link to="/cart" className="relative mr-2">
        <ShoppingCart size={22} />
        {totalItems > 0 && (
          <span className="absolute -top-2 -right-2 bg-primary text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
            {totalItems}
          </span>
        )}
      </Link>
      <Button 
        variant="ghost" 
        size="icon" 
        onClick={toggleMenu}
        aria-label="Toggle menu"
      >
        {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
      </Button>
    </div>
  );
};

export default MobileNavButton;
