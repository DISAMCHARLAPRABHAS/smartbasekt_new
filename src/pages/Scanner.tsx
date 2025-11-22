// src/pages/ScannerPage.tsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import Scanner from '@/components/ui/Scanner';
import ProductCard from '@/components/ui/ProductCard';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { ShoppingCart, Info, X, PlusCircle, MapPin, Store } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Product, getAllProducts } from '@/services/firebase/products';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

// Mock store data - in a real app, this would come from an API
const MOCK_STORES = [
  { id: 'store1', name: 'Smart Basket - City Center', address: '123 Main St, City Center', distance: 450 },
  { id: 'store2', name: 'Smart Basket - Westside Mall', address: '789 West Ave, Westside Mall', distance: 1200 },
  { id: 'store3', name: 'Smart Basket - East Plaza', address: '456 East Blvd, East Plaza', distance: 1800 }
];

const ScannerPage: React.FC = () => {
  const { currentUser } = useAuth();
  const { totalItems, addItem } = useCart();
  const [lastScannedProduct, setLastScannedProduct] = useState<Product | null>(null);
  const [showInfoBox, setShowInfoBox] = useState<boolean>(true);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  
  // New state for the flow steps
  const [currentStep, setCurrentStep] = useState<'location-request' | 'store-selection' | 'scanning'>('location-request');
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedStore, setSelectedStore] = useState<string | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);

  // When a product is scanned, update the state with the product data
  const handleScan = (productData: Product) => {
    setLastScannedProduct(productData);
  };

  // Fetch all products on component mount
  useEffect(() => {
    const fetchAllProducts = async () => {
      try {
        const productsData = await getAllProducts();
        setAllProducts(productsData);
      } catch (error) {
        console.error('Error fetching all products:', error);
      }
    };
    fetchAllProducts();
  }, []);

  // Quick add product handler for the small card
  const handleQuickAdd = (product: Product) => {
    addItem({ ...product, quantity: 1 });
  };

  // Request location permission
  const requestLocation = () => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser");
      return;
    }

    setLocationError(null);
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
        setCurrentStep('store-selection');
      },
      (error) => {
        let errorMessage;
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = "Location permission denied. Please enable location access to find nearby stores.";
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = "Location information is unavailable.";
            break;
          case error.TIMEOUT:
            errorMessage = "Location request timed out.";
            break;
          default:
            errorMessage = "An unknown error occurred while getting your location.";
        }
        setLocationError(errorMessage);
      }
    );
  };

  // Handle store selection
  const handleStoreSelect = () => {
    if (selectedStore) {
      setCurrentStep('scanning');
    }
  };

  // Render different views based on the current step
  const renderStepContent = () => {
    switch (currentStep) {
      case 'location-request':
        return (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-8 rounded-lg text-center max-w-md mx-auto"
          >
            <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-6">
              <MapPin size={32} />
            </div>
            <h2 className="text-2xl font-bold mb-3">Find Nearby Stores</h2>
            <p className="text-muted-foreground mb-6">
              To help you find products at stores near you, we need permission to access your location.
            </p>
            <Button 
              onClick={requestLocation}
              className="w-full mb-4"
            >
              Share My Location
            </Button>
            {locationError && (
              <div className="text-sm text-destructive mt-2">
                {locationError}
              </div>
            )}
            <p className="text-xs text-muted-foreground">
              Your location will only be used to find nearby stores and won't be stored permanently.
            </p>
          </motion.div>
        );
        
      case 'store-selection':
        return (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-8 rounded-lg max-w-md mx-auto"
          >
            <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-6">
              <Store size={32} />
            </div>
            <h2 className="text-2xl font-bold mb-3 text-center">Select a Store</h2>
            <p className="text-muted-foreground mb-6 text-center">
              Choose a store to start shopping:
            </p>
            
            <RadioGroup value={selectedStore || ''} onValueChange={setSelectedStore} className="mb-6">
              {MOCK_STORES.map(store => (
                <div key={store.id} className="flex items-start space-x-2 p-3 rounded-md hover:bg-secondary/10 cursor-pointer border mb-2">
                  <RadioGroupItem value={store.id} id={store.id} className="mt-1" />
                  <div className="flex-1">
                    <Label htmlFor={store.id} className="font-medium cursor-pointer">
                      {store.name}
                    </Label>
                    <p className="text-sm text-muted-foreground">{store.address}</p>
                    <p className="text-sm text-primary font-medium mt-1">
                      {store.distance < 1000 
                        ? `${store.distance}m away` 
                        : `${(store.distance / 1000).toFixed(1)}km away`}
                    </p>
                  </div>
                </div>
              ))}
            </RadioGroup>
            
            <Button 
              onClick={handleStoreSelect}
              className="w-full"
              disabled={!selectedStore}
            >
              Start Shopping
            </Button>
          </motion.div>
        );
        
      case 'scanning':
        return (
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold mb-2">Product Scanner</h1>
              <p className="text-muted-foreground">
                Scan product barcodes or QR codes to add them to your cart.
              </p>
              {selectedStore && (
                <div className="mt-2 inline-flex items-center text-sm bg-primary/10 text-primary rounded-full px-3 py-1">
                  <MapPin size={14} className="mr-1" />
                  {MOCK_STORES.find(store => store.id === selectedStore)?.name}
                </div>
              )}
            </div>

            <AnimatePresence>
              {showInfoBox && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="mb-8 relative bg-primary/10 rounded-lg p-4 border border-primary/20"
                >
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-2 top-2 h-6 w-6"
                    onClick={() => setShowInfoBox(false)}
                  >
                    <X size={14} />
                  </Button>
                  <div className="flex items-start space-x-3">
                    <div className="bg-primary/20 text-primary rounded-full p-2 mt-0.5">
                      <Info size={18} />
                    </div>
                    <div>
                      <h3 className="font-medium text-sm">How to scan products</h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        Click "Start Scanner" below, then point your camera at a product's barcode. 
                        Products will be automatically added to your cart once scanned.
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mb-8">
              <Scanner onScan={handleScan} />
            </div>

            <AnimatePresence>
              {lastScannedProduct && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  className="mb-8"
                >
                  <h2 className="text-xl font-medium mb-4">Last Scanned Product</h2>
                  <ProductCard product={lastScannedProduct} />
                </motion.div>
              )}
            </AnimatePresence>

            {/* All Products Section with Very Small Cards and Quick Add */}
            {allProducts.length > 0 && (
              <div className="mb-8">
                <h2 className="text-xl font-medium mb-4">All Products</h2>
                <div className="grid grid-cols-4 gap-2">
                  {allProducts.map((product) => (
                    <div
                      key={product.id}
                      className="border p-1 rounded-md flex flex-col items-center relative"
                    >
                      <div className="w-12 h-12 rounded overflow-hidden mb-1">
                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gray-100">
                            <span className="text-[10px] text-muted-foreground">No Img</span>
                          </div>
                        )}
                      </div>
                      <h3 className="text-[10px] font-medium text-center">{product.name}</h3>
                      <p className="text-[10px] text-muted-foreground">₹{product.price.toFixed(2)}</p>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleQuickAdd(product)}
                        className="absolute top-0 right-0 m-1 p-1"
                      >
                        <PlusCircle size={14} />
                        <span className="sr-only">Add to Cart</span>
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Cart Summary */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="mt-12 p-5 glass-card rounded-lg"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Your Cart</h3>
                  <p className="text-sm text-muted-foreground">
                    {totalItems} {totalItems === 1 ? 'item' : 'items'} in cart
                  </p>
                </div>
                <Button asChild className="flex items-center space-x-2">
                  <Link to="/cart">
                    <ShoppingCart size={18} />
                    <span>View Cart</span>
                  </Link>
                </Button>
              </div>
            </motion.div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 py-8 px-4 bg-gradient-to-b from-background to-secondary/20">
        {renderStepContent()}
      </main>

      <Footer />
    </div>
  );
};

export default ScannerPage;
