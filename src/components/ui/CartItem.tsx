import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useCart } from '@/context/CartContext';
import { Trash, Minus, Plus } from 'lucide-react';

interface CartItemProps {
  item: {
    id: string;
    name: string;
    price: number;
    code: string;
    quantity: number;
    imageUrl?: string;
  };
}

const CartItem: React.FC<CartItemProps> = ({ item }) => {
  const { updateQuantity, removeItem } = useCart();
  
  const decrementQuantity = () => {
    updateQuantity(item.id, item.quantity - 1);
  };
  
  const incrementQuantity = () => {
    updateQuantity(item.id, item.quantity + 1);
  };
  
  const handleRemove = () => {
    removeItem(item.id);
  };
  
  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.2 }}
      className="flex items-center p-4 border-b border-border last:border-b-0"
    >
      <div className="w-16 h-16 mr-4 overflow-hidden bg-secondary rounded-md">
        {item.imageUrl ? (
          <img 
            src={item.imageUrl} 
            alt={item.name} 
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">
            No image
          </div>
        )}
      </div>
      
      <div className="flex-1 min-w-0">
        <h3 className="font-medium truncate">{item.name}</h3>
        <p className="text-sm text-muted-foreground">Code: {item.code}</p>
        <p className="font-semibold mt-1">₹{item.price.toFixed(2)}</p>
      </div>
      
      <div className="flex items-center space-x-2 ml-4">
        <Button 
          variant="outline" 
          size="icon" 
          className="h-8 w-8" 
          onClick={decrementQuantity}
          disabled={item.quantity <= 1}
        >
          <Minus size={16} />
        </Button>
        
        <span className="w-8 text-center">{item.quantity}</span>
        
        <Button 
          variant="outline" 
          size="icon" 
          className="h-8 w-8" 
          onClick={incrementQuantity}
        >
          <Plus size={16} />
        </Button>
      </div>
      
      <div className="ml-4">
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-8 w-8 text-destructive hover:text-destructive/90 hover:bg-destructive/10" 
          onClick={handleRemove}
        >
          <Trash size={16} />
        </Button>
      </div>
    </motion.div>
  );
};

export default CartItem;
