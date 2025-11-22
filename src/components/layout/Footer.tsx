
import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Github, Twitter, Facebook } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-secondary py-12 mt-auto">
      <div className="container px-4 mx-auto">
        
          
        
        <div className="border-t border-border mt-8 pt-8 text-center text-muted-foreground text-sm">
          <p>&copy; {new Date().getFullYear()} Smart Basket. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
