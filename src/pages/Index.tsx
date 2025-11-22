
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ScanBarcode, ShoppingCart, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

const Index = () => {
  const [showScrollDown, setShowScrollDown] = useState(true);
  
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 100) {
        setShowScrollDown(false);
      } else {
        setShowScrollDown(true);
      }
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  
  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };
  
  const fadeInUp = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: [0.22, 1, 0.36, 1]
      }
    }
  };
  
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative h-[90vh] flex items-center overflow-hidden bg-gradient-to-b from-background to-secondary/20">
        <div className="container px-4 mx-auto relative z-10">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="text-center max-w-3xl mx-auto"
          >
            <motion.div variants={fadeInUp}>
              <span className="inline-block px-3 py-1 bg-primary/10 text-primary text-sm font-medium rounded-full mb-4">
                Smart Shopping Experience
              </span>
            </motion.div>
            
            <motion.h1 
              variants={fadeInUp} 
              className="text-4xl md:text-6xl font-bold mb-6 leading-tight"
            >
              Scan, Shop, and Go with <span className="text-primary">Smart Basket</span>
            </motion.h1>
            
            <motion.p 
              variants={fadeInUp}
              className="text-muted-foreground text-lg md:text-xl mb-8 max-w-2xl mx-auto"
            >
              Simplify your shopping experience with our innovative scanning technology. 
              No more waiting in long checkout lines.
            </motion.p>
            
            <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4 justify-center">
              <Button asChild size="lg" className="h-12 px-8">
                <Link to="/scanner">
                  <ScanBarcode className="mr-2" />
                  Start Scanning
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-12 px-8">
                <Link to="/signup">
                  <User className="mr-2" />
                  Create Account
                </Link>
              </Button>
            </motion.div>
          </motion.div>
        </div>
        
        {/* Abstract background elements */}
        <div className="absolute -right-40 -top-40 w-96 h-96 bg-primary/5 rounded-full blur-3xl"></div>
        <div className="absolute -left-20 top-1/3 w-72 h-72 bg-primary/5 rounded-full blur-3xl"></div>
        <div className="absolute left-1/4 -bottom-20 w-80 h-80 bg-primary/5 rounded-full blur-3xl"></div>
        
        {/* Scroll down indicator */}
        {showScrollDown && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
            className="absolute bottom-8 left-1/2 transform -translate-x-1/2 text-center"
          >
            <span className="text-sm text-muted-foreground block mb-2">Scroll Down</span>
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, repeatType: "loop" }}
              className="h-6 w-6 border-2 border-muted-foreground rounded-full mx-auto"
            >
              <motion.div 
                className="h-1.5 w-1.5 bg-muted-foreground rounded-full mx-auto mt-1"
              ></motion.div>
            </motion.div>
          </motion.div>
        )}
      </section>
      
      {/* Features Section */}
      <section className="py-20 bg-background">
        <div className="container px-4 mx-auto">
          <div className="text-center mb-16">
            <span className="inline-block px-3 py-1 bg-primary/10 text-primary text-sm font-medium rounded-full mb-4">
              Features
            </span>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              How Smart Basket Works
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Our app makes shopping efficient and enjoyable with these simple steps.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: <ScanBarcode size={38} />,
                title: 'Scan Products',
                description: 'Scan barcodes or QR codes on products to add them to your cart instantly.'
              },
              {
                icon: <ShoppingCart size={38} />,
                title: 'Virtual Cart',
                description: 'View your cart, update quantities, and see your total in real-time.'
              },
              {
                icon: <User size={38} />,
                title: 'Secure Checkout',
                description: 'Complete your purchase securely and skip the long checkout lines.'
              }
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.5 }}
                className="glass-card p-8 rounded-lg text-center"
              >
                <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-6">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      
      {/* CTA Section */}
      <section className="py-20 bg-secondary relative overflow-hidden">
        <div className="container px-4 mx-auto relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Ready to revolutionize your shopping experience?
            </h2>
            <p className="text-muted-foreground text-lg mb-8">
              Join thousands of satisfied shoppers who have made Smart Basket an essential part of their shopping routine.
            </p>
            <Button asChild size="lg" className="h-12 px-8">
              <Link to="/signup">Get Started Today</Link>
            </Button>
          </div>
        </div>
        
        {/* Abstract background elements */}
        <div className="absolute -right-20 -bottom-20 w-96 h-96 bg-primary/5 rounded-full blur-3xl"></div>
        <div className="absolute -left-20 top-0 w-72 h-72 bg-primary/5 rounded-full blur-3xl"></div>
      </section>
      
      <Footer />
    </div>
  );
};

export default Index;
