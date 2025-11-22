import React, { useState, useEffect } from 'react';
import QrReader from 'react-qr-reader'; // For older versions, default import
import { Button } from '@/components/ui/button';
import { getProductByCode, Product } from '@/services/firebase/products';
import { useCart } from '@/context/CartContext';
import { toast } from '@/hooks/use-toast';
import { Camera, CameraOff } from 'lucide-react';

interface ScannerProps {
  // If you want to pass a callback when a product is scanned
  onScan?: (productData: Product) => void;
}

const Scanner: React.FC<ScannerProps> = ({ onScan }) => {
  const [scanning, setScanning] = useState<boolean>(false);
  const [lastScannedCode, setLastScannedCode] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const { addItem } = useCart();

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (lastScannedCode) {
      // Clear the last scanned code after 3 seconds to allow re-scanning
      timer = setTimeout(() => {
        setLastScannedCode(null);
      }, 3000);
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [lastScannedCode]);

  /**
   * Called whenever the QR code is successfully scanned.
   * `result` is the raw text from the QR code.
   * In this case, it's a JSON string containing the product details.
   */
  const handleScan = async (result: string | null) => {
    if (result && !isProcessing) {
      // 'result' is the entire JSON string from the QR code
      // e.g. '{"id":"123","name":"Awesome Widget","price":49.99,"code":"AW123", ...}'

      try {
        // Parse the JSON
        const productObj = JSON.parse(result);

        // Extract the 'code' field (e.g. 'AW123')
        const scannedCode = productObj.code as string | undefined;

        if (!scannedCode) {
          throw new Error("No 'code' field found in the scanned JSON.");
        }

        // Prevent re-processing if it's the same code
        if (scannedCode !== lastScannedCode) {
          setIsProcessing(true);
          setLastScannedCode(scannedCode);

          // Look up the product by code in your database
          const productData = await getProductByCode(scannedCode);

          if (productData) {
            // If a callback was provided, call it
            if (onScan) {
              onScan(productData);
            } else {
              // Otherwise, add it to the cart
              addItem({
                id: productData.id,
                name: productData.name,
                price: productData.price,
                code: productData.code,
                quantity: 1,
                imageUrl: productData.imageUrl
              });
            }
          } else {
            // No product matched the scanned code
            toast({
              title: 'Product not found',
              description: `No product found for code: ${scannedCode}`,
              variant: 'destructive'
            });
          }
        }
      } catch (error) {
        // JSON parse error or no 'code' field
        console.error('Error parsing QR JSON or fetching product:', error);
        toast({
          title: 'Scanning error',
          description: 'Failed to parse QR code JSON or fetch product',
          variant: 'destructive'
        });
      } finally {
        setIsProcessing(false);
      }
    }
  };

  /**
   * Called when there's an error accessing the camera or scanning.
   */
  const handleError = (error: Error) => {
    console.error('QR Scanner error:', error);
    toast({
      title: 'Scanner error',
      description: 'Failed to access camera. Please check permissions.',
      variant: 'destructive'
    });
    setScanning(false);
  };

  /**
   * Toggles the scanning state on/off.
   */
  const toggleScanner = () => {
    setScanning(prev => !prev);
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-4">
      <Button
        onClick={toggleScanner}
        className="w-full"
        variant={scanning ? 'outline' : 'default'}
      >
        {scanning ? (
          <>
            <CameraOff className="mr-2 h-4 w-4" /> Stop Scanner
          </>
        ) : (
          <>
            <Camera className="mr-2 h-4 w-4" /> Start Scanner
          </>
        )}
      </Button>

      {scanning && (
        <div className="relative overflow-hidden rounded-lg bg-background border shadow-sm">
          <div className="animate-fade-in">
            <QrReader
              delay={300}
              onError={handleError}
              onScan={handleScan} // For older react-qr-reader versions
              videoStyle={{ width: '100%', height: '100%' }}
              constraints={{ facingMode: 'environment' }}
              className="w-full aspect-square rounded-lg overflow-hidden"
            />
          </div>

          {/* Decorative scanning overlay */}
          <div className="absolute inset-0 pointer-events-none border-4 border-primary/30 rounded-lg">
            <div className="absolute top-0 left-0 w-16 h-16 border-t-4 border-l-4 border-primary rounded-tl-lg"></div>
            <div className="absolute top-0 right-0 w-16 h-16 border-t-4 border-r-4 border-primary rounded-tr-lg"></div>
            <div className="absolute bottom-0 left-0 w-16 h-16 border-b-4 border-l-4 border-primary rounded-bl-lg"></div>
            <div className="absolute bottom-0 right-0 w-16 h-16 border-b-4 border-r-4 border-primary rounded-br-lg"></div>
          </div>

          {/* Loading spinner when processing the scanned code */}
          {isProcessing && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <div className="animate-spin-slow w-12 h-12 border-4 border-primary border-t-transparent rounded-full"></div>
            </div>
          )}
        </div>
      )}

      <p className="text-sm text-muted-foreground text-center">
        {scanning
          ? 'Position a barcode or QR code within the scanner frame'
          : 'Click the button above to start scanning products'}
      </p>
    </div>
  );
};

export default Scanner;
