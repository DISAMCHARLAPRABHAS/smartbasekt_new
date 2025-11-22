import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/context/AuthContext';
import { getAllProducts, addProduct, deleteProduct, getAllOrders } from '@/services/firebase';
import { toast } from '@/hooks/use-toast';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { Package, ShoppingCart, PlusCircle, Trash2, AlertTriangle, QrCode, LayoutGrid, List } from 'lucide-react';
import ReactQRCode from 'react-qr-code';
import * as QRCodeLib from 'qrcode';

const productFormSchema = z.object({
  name: z.string().min(3, 'Product name is required and must be at least 3 characters'),
  price: z.string().refine(val => !isNaN(Number(val)) && Number(val) > 0, {
    message: 'Price must be a valid number greater than 0',
  }),
  code: z.string().min(3, 'Product code is required and must be at least 3 characters'),
  description: z.string().optional(),
  imageUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
});

type ProductFormValues = z.infer<typeof productFormSchema>;

const Admin = () => {
  const { currentUser, isLoading } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('products');
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [showAddProductDialog, setShowAddProductDialog] = useState(false);
  const [selectedProductForQR, setSelectedProductForQR] = useState<any>(null);
  const [qrCodeDataURL, setQrCodeDataURL] = useState<string>('');
  const [viewMode, setViewMode] = useState<'card' | 'list'>('card');
  
  const productForm = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: '',
      price: '',
      code: '',
      description: '',
      imageUrl: ''
    },
  });
  
  // Check if user is admin, redirect if not
  useEffect(() => {
    if (!isLoading && currentUser && !currentUser.isAdmin) {
      navigate('/');
      toast({
        title: 'Access denied',
        description: 'You do not have permission to access the admin dashboard',
        variant: 'destructive',
      });
    }
    
    if (!isLoading && !currentUser) {
      // Just navigate without showing an error message
      navigate('/login');
    }
  }, [currentUser, isLoading, navigate]);
  
  // Load products and orders
  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoadingProducts(true);
      try {
        const productsData = await getAllProducts();
        setProducts(productsData);
      } catch (error) {
        console.error('Error fetching products:', error);
        toast({
          title: 'Error',
          description: 'Failed to load products',
          variant: 'destructive',
        });
      } finally {
        setIsLoadingProducts(false);
      }
    };
    
    const fetchOrders = async () => {
      setIsLoadingOrders(true);
      try {
        const ordersData = await getAllOrders();
        setOrders(ordersData);
      } catch (error) {
        console.error('Error fetching orders:', error);
        toast({
          title: 'Error',
          description: 'Failed to load orders',
          variant: 'destructive',
        });
      } finally {
        setIsLoadingOrders(false);
      }
    };
    
    if (currentUser?.isAdmin) {
      fetchProducts();
      fetchOrders();
    }
  }, [currentUser]);
  
  const onAddProduct = async (values: ProductFormValues) => {
    if (!currentUser?.isAdmin) return;
    
    setIsAddingProduct(true);
    
    try {
      await addProduct({
        name: values.name,
        price: Number(values.price),
        code: values.code,
        description: values.description || '',
        imageUrl: values.imageUrl || ''
      });
      
      toast({
        title: 'Product added',
        description: 'Product has been successfully added',
      });
      
      // Refresh products list
      const productsData = await getAllProducts();
      setProducts(productsData);
      
      // Reset form and close dialog
      productForm.reset();
      setShowAddProductDialog(false);
    } catch (error) {
      console.error('Error adding product:', error);
      toast({
        title: 'Error',
        description: 'Failed to add product',
        variant: 'destructive',
      });
    } finally {
      setIsAddingProduct(false);
    }
  };
  
  const handleDeleteProduct = async (productId: string) => {
    if (!currentUser?.isAdmin) return;
    
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await deleteProduct(productId);
        
        // Update products list
        setProducts(prevProducts => prevProducts.filter(product => product.id !== productId));
        
        toast({
          title: 'Product deleted',
          description: 'Product has been successfully deleted',
        });
      } catch (error) {
        console.error('Error deleting product:', error);
        toast({
          title: 'Error',
          description: 'Failed to delete product',
          variant: 'destructive',
        });
      }
    }
  };

  const handleGenerateQRCode = async (product: any) => {
    setSelectedProductForQR(product);
    
    // Generate JSON data with all product fields
    const productData = {
      id: product.id,
      name: product.name,
      price: product.price,
      code: product.code,
      imageUrl: product.imageUrl || "",
      description: product.description || ""
    };
    
    const jsonString = JSON.stringify(productData);
    
    // Generate a data URL for downloading
    try {
      const dataUrl = await QRCodeLib.toDataURL(jsonString, {
        width: 300,
        margin: 2,
      });
      setQrCodeDataURL(dataUrl);
    } catch (err) {
      console.error("Error generating QR code data URL:", err);
    }
  };
  
  const handleDownloadQRCode = () => {
    if (!qrCodeDataURL) return;
    
    const link = document.createElement('a');
    link.href = qrCodeDataURL;
    link.download = `${selectedProductForQR?.name.replace(/\s+/g, '-')}-qrcode.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  // Update the QRCodeDialog component
const QRCodeDialog = () => (
  <Dialog open={!!selectedProductForQR} onOpenChange={() => setSelectedProductForQR(null)}>
    <DialogContent className="sm:max-w-[425px]">
      <DialogHeader>
        <DialogTitle>Product QR Code</DialogTitle>
        <DialogDescription>
          Scan this code to add {selectedProductForQR?.name} to cart
        </DialogDescription>
      </DialogHeader>
      <div className="flex flex-col items-center justify-center py-4">
        <div className="bg-white p-4 rounded-md mb-4">
          <ReactQRCode 
            value={JSON.stringify({
              id: selectedProductForQR?.id,
              name: selectedProductForQR?.name,
              price: selectedProductForQR?.price,
              code: selectedProductForQR?.code,
              imageUrl: selectedProductForQR?.imageUrl || "",
              description: selectedProductForQR?.description || ""
            })} 
            size={200} 
            level="H"
          />
        </div>
        <p className="text-sm text-center mb-4">
          Code: {selectedProductForQR?.code}<br />
          Price: ₹{selectedProductForQR?.price.toFixed(2)}
        </p>
        <Button onClick={handleDownloadQRCode} className="w-full">
          Download QR Code
        </Button>
      </div>
    </DialogContent>
  </Dialog>
);
  
  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <div className="animate-spin-slow w-12 h-12 border-4 border-primary border-t-transparent rounded-full"></div>
        <p className="mt-4 text-muted-foreground">Loading admin dashboard...</p>
      </div>
    );
  }
  
  // Only render if user is admin
  if (!currentUser?.isAdmin) {
    return null;
  }
  
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1 py-8 bg-gradient-to-b from-background to-secondary/20">
        <div className="container px-4 mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            <p className="text-muted-foreground mt-2">
              Manage products and view orders
            </p>
          </div>
          
          <Tabs 
            defaultValue="products" 
            value={activeTab} 
            onValueChange={setActiveTab}
            className="space-y-6"
          >
            <TabsList className="grid grid-cols-2 w-full max-w-md">
              <TabsTrigger value="products" className="flex items-center space-x-2">
                <Package size={16} />
                <span>Products</span>
              </TabsTrigger>
              <TabsTrigger value="orders" className="flex items-center space-x-2">
                <ShoppingCart size={16} />
                <span>Orders</span>
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="products" className="space-y-6">
              <div className="flex justify-between items-center">
                <Button onClick={() => setShowAddProductDialog(true)} className="flex items-center space-x-2">
                  <PlusCircle size={16} />
                  <span>Add Product</span>
                </Button>
                
                {/* View Toggle Buttons */}
                <div className="flex border rounded-md overflow-hidden">
                  <Button 
                    variant={viewMode === 'card' ? "default" : "ghost"} 
                    size="sm"
                    className="rounded-none px-3"
                    onClick={() => setViewMode('card')}
                  >
                    <LayoutGrid size={18} />
                    <span className="sr-only md:not-sr-only md:ml-2">Grid</span>
                  </Button>
                  <Button 
                    variant={viewMode === 'list' ? "default" : "ghost"} 
                    size="sm"
                    className="rounded-none px-3"
                    onClick={() => setViewMode('list')}
                  >
                    <List size={18} />
                    <span className="sr-only md:not-sr-only md:ml-2">List</span>
                  </Button>
                </div>
              </div>
            
              {isLoadingProducts ? (
                <div className="text-center py-10">
                  <div className="animate-spin-slow w-10 h-10 border-4 border-primary border-t-transparent rounded-full mx-auto"></div>
                  <p className="mt-4 text-muted-foreground">Loading products...</p>
                </div>
              ) : products.length === 0 ? (
                <div className="text-center py-10 border rounded-lg">
                  <AlertTriangle className="mx-auto h-10 w-10 text-muted-foreground" />
                  <p className="mt-4 text-muted-foreground">No products found</p>
                </div>
              ) : viewMode === 'card' ? (
                // Card View
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {products.map((product) => (
                    <div key={product.id} className="border rounded-lg p-4 space-y-2">
                      <div className="flex justify-between">
                        <h3 className="font-medium">{product.name}</h3>
                        <div className="flex space-x-2">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handleGenerateQRCode(product)}
                            className="h-8 w-8 p-0"
                          >
                            <QrCode size={16} />
                            <span className="sr-only">Generate QR Code</span>
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handleDeleteProduct(product.id)}
                            className="h-8 w-8 p-0 text-destructive"
                          >
                            <Trash2 size={16} />
                            <span className="sr-only">Delete</span>
                          </Button>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">Code: {product.code}</p>
                      <p className="font-semibold">₹{product.price.toFixed(2)}</p>
                      {product.imageUrl && (
                        <div className="h-32 w-full rounded-md overflow-hidden">
                          <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                // List View
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-secondary/50">
                      <tr>
                        <th className="px-4 py-3 text-left">Product</th>
                        <th className="px-4 py-3 text-left">Code</th>
                        <th className="px-4 py-3 text-right">Price</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((product, index) => (
                        <tr key={product.id} className={index % 2 === 0 ? "bg-background" : "bg-secondary/20"}>
                          <td className="px-4 py-3">
                            <div className="flex items-center space-x-3">
                              {product.imageUrl && (
                                <div className="h-10 w-10 rounded overflow-hidden bg-secondary/30 flex-shrink-0">
                                  <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
                                </div>
                              )}
                              <span className="font-medium">{product.name}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-muted-foreground">{product.code}</td>
                          <td className="px-4 py-3 text-right font-medium">₹{product.price.toFixed(2)}</td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex justify-end space-x-2">
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={() => handleGenerateQRCode(product)}
                                className="h-8 w-8 p-0"
                              >
                                <QrCode size={16} />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={() => handleDeleteProduct(product.id)}
                                className="h-8 w-8 p-0 text-destructive"
                              >
                                <Trash2 size={16} />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="orders" className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold">Orders List</h2>
              </div>
              
              {isLoadingOrders ? (
                <div className="text-center py-12">
                  <div className="animate-spin-slow w-12 h-12 border-4 border-primary border-t-transparent rounded-full mx-auto"></div>
                  <p className="mt-4 text-muted-foreground">Loading orders...</p>
                </div>
              ) : orders.length > 0 ? (
                <div className="grid grid-cols-1 gap-6">
                  {orders.map((order) => {
                    const orderDate = order.createdAt ? new Date(order.createdAt.seconds * 1000) : new Date();
                    return (
                      <motion.div
                        key={order.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass-card rounded-lg overflow-hidden"
                      >
                        <div className="px-6 py-4 bg-secondary/50 flex flex-col sm:flex-row sm:items-center justify-between">
                          <div>
                            <span className="text-sm text-muted-foreground">Order ID:</span>
                            <span className="ml-2 font-mono font-medium">{order.id.substring(0, 8)}</span>
                          </div>
                          <div className="flex items-center mt-2 sm:mt-0">
                            <span className="text-sm text-muted-foreground mr-2">
                              {orderDate.toLocaleDateString()} at {orderDate.toLocaleTimeString()}
                            </span>
                            <Badge variant="outline" className="capitalize">
                              {order.status}
                            </Badge>
                          </div>
                        </div>
                        
                        <div className="px-6 py-4">
                          <div className="mb-4">
                            <h4 className="text-sm font-medium text-muted-foreground mb-2">
                              Customer
                            </h4>
                            <p className="font-medium">{order.userId}</p>
                          </div>
                          
                          <h4 className="text-sm font-medium text-muted-foreground mb-2">
                            Products
                          </h4>
                          <div className="divide-y divide-border">
                            {order.products.map((product: any, index: number) => (
                              <div key={index} className="py-2 flex justify-between">
                                <div>
                                  <span className="font-medium">{product.name}</span>
                                  <span className="text-muted-foreground ml-2">x{product.quantity}</span>
                                </div>
                                <span>₹{(product.price * product.quantity).toFixed(2)}</span>
                              </div>
                            ))}
                          </div>
                          
                          <div className="flex justify-between items-center mt-4 pt-4 border-t border-border">
                            <div>
                              <span className="text-sm text-muted-foreground">Payment Method:</span>
                              <span className="ml-2 capitalize">{order.paymentMethod.replace('_', ' ')}</span>
                            </div>
                            <div className="font-medium text-lg">
                              Total: ₹{order.total.toFixed(2)}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12 glass-card rounded-lg">
                  <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                    <ShoppingCart size={24} className="text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-medium mb-2">No orders found</h3>
                  <p className="text-muted-foreground">
                    Orders will appear here once customers make purchases.
                  </p>
                </div>
              )}
            </TabsContent>
          </Tabs>
          
        </div>
      </main>
      
      <Footer />
      <QRCodeDialog />
      {/* Add Product Dialog */}
      <Dialog open={showAddProductDialog} onOpenChange={setShowAddProductDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Add New Product</DialogTitle>
            <DialogDescription>
              Fill the form below to add a new product to your inventory.
            </DialogDescription>
          </DialogHeader>
          <Form {...productForm}>
            <form onSubmit={productForm.handleSubmit(onAddProduct)} className="space-y-4">
              <FormField
                control={productForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Product Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter product name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={productForm.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Price (₹)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="0.00" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={productForm.control}
                name="code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Product Code</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter product code" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={productForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description (Optional)</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Enter product description" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={productForm.control}
                name="imageUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Image URL (Optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter image URL" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setShowAddProductDialog(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isAddingProduct}>
                  {isAddingProduct ? 'Adding...' : 'Add Product'}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Admin;
