import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useCart } from '@/context/CartContext';
import { Plus, Info } from 'lucide-react';

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    price: number;
    code: string;
    description?: string;
    imageUrl?: string;
  };
  onViewDetails?: () => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onViewDetails }) => {
  const { addItem } = useCart();
  
  const handleAddToCart = () => {
    addItem({ ...product, quantity: 1 });
  };
  
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="glass-card rounded-lg overflow-hidden"
    >
      <div className="aspect-square relative overflow-hidden bg-secondary/50">
        {product.imageUrl ? (
          <img 
            src={product.imageUrl} 
            alt={product.name} 
            className="w-full h-full object-cover transition-transform hover:scale-105 duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
            No image
          </div>
        )}
      </div>
      
      <div className="p-4">
        <h3 className="font-medium text-lg">{product.name}</h3>
        <div className="flex items-center justify-between mt-1">
          <p className="text-primary font-semibold">₹{product.price.toFixed(2)}</p>
          <p className="text-sm text-muted-foreground">Code: {product.code}</p>
        </div>
        
        {product.description && (
          <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
            {product.description}
          </p>
        )}
        
        <div className="mt-4 flex space-x-2">
          <Button 
            onClick={handleAddToCart} 
            className="flex-1 flex items-center justify-center"
          >
            <Plus size={16} className="mr-1" />
            Add to Cart
          </Button>
          
          {onViewDetails && (
            <Button 
              variant="outline" 
              className="px-3"
              onClick={onViewDetails}
            >
              <Info size={18} />
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;
