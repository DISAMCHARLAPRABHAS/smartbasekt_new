
import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import CartItem from '@/components/ui/CartItem';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { ShoppingCart, ScanBarcode, ArrowRight, AlertCircle } from 'lucide-react';

const Cart = () => {
  const { currentUser } = useAuth();
  const { items, totalItems, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();
  
  const handleCheckout = () => {
    if (!currentUser) {
      navigate('/login');
    } else {
      navigate('/checkout');
    }
  };
  
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1 py-8 bg-gradient-to-b from-background to-secondary/20">
        <div className="container px-4 mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold">Your Shopping Cart</h1>
            <p className="text-muted-foreground mt-2">
              {totalItems} {totalItems === 1 ? 'item' : 'items'} in your cart
            </p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="bg-white/80 backdrop-blur-md shadow-sm rounded-lg overflow-hidden">
                <AnimatePresence>
                  {items.length > 0 ? (
                    <div>
                      <div className="divide-y divide-border">
                        {items.map((item) => (
                          <CartItem key={item.id} item={item} />
                        ))}
                      </div>
                      
                      <div className="p-4 border-t border-border">
                        <Button
                          variant="outline"
                          onClick={clearCart}
                          className="w-full sm:w-auto"
                        >
                          Clear Cart
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="p-8 text-center"
                    >
                      <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                        <ShoppingCart size={24} className="text-muted-foreground" />
                      </div>
                      <h3 className="text-lg font-medium mb-2">Your cart is empty</h3>
                      <p className="text-muted-foreground mb-6">
                        Start scanning products to add them to your cart.
                      </p>
                      <Button asChild>
                        <Link to="/scanner" className="flex items-center space-x-2">
                          <ScanBarcode size={18} />
                          <span>Go to Scanner</span>
                        </Link>
                      </Button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
            
            <div className="lg:col-span-1">
              <div className="glass-card p-6 rounded-lg sticky top-24">
                <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
                
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>${totalPrice.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Tax</span>
                    <span>${(totalPrice * 0.07).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Shipping</span>
                    <span>Free</span>
                  </div>
                  <div className="border-t border-border pt-3 flex justify-between font-medium">
                    <span>Total</span>
                    <span>${(totalPrice + totalPrice * 0.07).toFixed(2)}</span>
                  </div>
                </div>
                
                <Button 
                  className="w-full flex items-center justify-center space-x-2 mb-4" 
                  disabled={items.length === 0}
                  onClick={handleCheckout}
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight size={16} />
                </Button>
                
                {!currentUser && items.length > 0 && (
                  <div className="flex items-start space-x-2 text-sm text-muted-foreground bg-secondary/50 p-3 rounded-md">
                    <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
                    <p>You'll need to log in or create an account to complete your purchase.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Cart;
