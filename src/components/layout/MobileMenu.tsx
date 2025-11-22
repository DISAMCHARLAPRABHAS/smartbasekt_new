
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { LogIn, LogOut, User } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface MobileMenuProps {
  navLinks: {
    name: string;
    path: string;
    icon: React.ReactNode;
  }[];
  isOpen: boolean;
}

const MobileMenu = ({ navLinks, isOpen }: MobileMenuProps) => {
  const location = useLocation();
  const { currentUser, logout, isLoading } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.2 }}
      className="fixed top-16 left-0 right-0 z-40 bg-white shadow-lg md:hidden"
    >
      <div className="px-4 py-5 space-y-4">
        <div className="space-y-3">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`flex items-center space-x-2 py-2 px-3 rounded-md ${
                location.pathname === link.path 
                  ? 'bg-secondary text-primary font-medium' 
                  : 'text-muted-foreground hover:bg-secondary/50'
              }`}
            >
              {link.icon}
              <span>{link.name}</span>
            </Link>
          ))}
        </div>
        
        <div className="pt-2 border-t border-border">
          {!isLoading && (
            currentUser ? (
              <div className="space-y-3">
                <div className="px-3 py-2 text-sm text-muted-foreground">
                  {currentUser.email}
                </div>
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={handleLogout}
                >
                  <LogOut size={18} className="mr-2" />
                  Logout
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                <Button asChild variant="outline" className="w-full justify-start">
                  <Link to="/login">
                    <LogIn size={18} className="mr-2" />
                    Login
                  </Link>
                </Button>
                <Button asChild className="w-full justify-start">
                  <Link to="/signup">
                    <User size={18} className="mr-2" />
                    Sign Up
                  </Link>
                </Button>
              </div>
            )
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default MobileMenu;
