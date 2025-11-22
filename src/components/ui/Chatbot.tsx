// src/components/ChatBot.tsx
import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageCircle, X, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '@/context/CartContext';
import { getAllProducts } from '@/services/firebase/products';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface Message {
  sender: 'user' | 'bot';
  text: string;
}

const Chatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { items } = useCart();
  const location = useLocation();

  // Get current page context
  const getCurrentPageContext = () => {
    const path = location.pathname;
    if (path === '/') return 'home page';
    if (path === '/scanner') return 'scanner page';
    if (path === '/cart') return 'cart page';
    if (path === '/checkout') return 'checkout page';
    if (path === '/admin') return 'admin dashboard';
    return path.replace('/', '');
  };

  // Fetch all products on component mount
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const products = await getAllProducts();
        setAllProducts(products);
      } catch (error) {
        console.error('Error fetching products:', error);
      }
    };
    fetchProducts();
  }, []);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Format cart items for prompt
  const formatCartItems = () => {
    if (items.length === 0) return "The cart is currently empty.";
    
    return `Cart Items (${items.length}):\n${items.map(item => 
      `- ${item.name} (₹${item.price.toFixed(2)}) x${item.quantity}`
    ).join('\n')}\nTotal: ₹${items.reduce((total, item) => 
      total + (item.price * item.quantity), 0).toFixed(2)}`;
  };

  // Format available products for prompt
  const formatAvailableProducts = () => {
    if (allProducts.length === 0) return "No products available in store.";
    
    return `Available Products (${allProducts.length}):\n${allProducts.map(product => 
      `- ${product.name} (₹${product.price.toFixed(2)}) - ${product.description || 'No description'}`
    ).join('\n')}`;
  };

  const toggleChat = () => {
    setIsOpen((prev) => !prev);
  };

  const handleSend = async () => {
    if (input.trim() === '') return;

    // Add user's message to the conversation
    const userMsg: Message = { sender: 'user', text: input.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("API key not found");
      }

      // Create the system prompt with context
      const systemPrompt = `
You are a helpful and friendly shopping assistant for the Smart Basket app, an innovative shopping experience where users can scan products and check out quickly.

CURRENT CONTEXT:
- User is currently on the ${getCurrentPageContext()}
- ${formatCartItems()}
- ${formatAvailableProducts()}

YOUR ROLE:
- Help users find products they might be interested in
- Suggest complementary items based on what's in their cart
- Answer questions about products, pricing, and the shopping process
- Provide assistance with the scanning and checkout process
- Be conversational and friendly, but concise in your responses

GUIDELINES:
- If asked about products not in the available list, politely explain they're not in stock
- When suggesting products, mention their price using the ₹ symbol
- If the cart is empty, encourage the user to start shopping
- Use emojis occasionally to keep the conversation friendly
- Keep responses under 100 words unless detailed information is requested
- Don't make up information about products not in the available list

User Query: ${userMsg.text}
`;

      const responseSchema = {
        type: "object",
        properties: {
          response: {
            type: "string",
            description: "The chatbot's response text"
          }
        },
        required: ["response"]
      };

      const payload = {
        contents: [
          {
            parts: [{ text: systemPrompt }],
          },
        ],
        generationConfig: {
          response_mime_type: 'application/json',
          response_schema: responseSchema,
        },
      };

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to get response from Gemini");
      }

      const data = await response.json();
      const botResponse = data.candidates[0].content.parts[0].text;
      
      // Parse the JSON response
      try {
        const parsedResponse = JSON.parse(botResponse);
        const botMsg: Message = { sender: 'bot', text: parsedResponse.response };
        setMessages((prev) => [...prev, botMsg]);
      } catch (e) {
        // If JSON parsing fails, use the text as is
        const botMsg: Message = { sender: 'bot', text: botResponse };
        setMessages((prev) => [...prev, botMsg]);
      }
    } catch (error) {
      console.error('Error getting response:', error);
      const botMsg: Message = { 
        sender: 'bot', 
        text: "I'm sorry, I'm having trouble connecting right now. Please try again later." 
      };
      setMessages((prev) => [...prev, botMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {isOpen ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 50 }}
            transition={{ duration: 0.3 }}
            className="w-80 h-[500px] bg-card border border-border rounded-lg shadow-lg flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-secondary/50 text-foreground px-4 py-3 flex justify-between items-center">
              <h2 className="text-lg font-semibold">Shopping Assistant</h2>
              <Button variant="ghost" size="icon" onClick={toggleChat}>
                <X size={20} />
              </Button>
            </div>

            {/* Chat messages */}
            <div className="flex-1 p-4 space-y-3 overflow-y-auto">
              {messages.length === 0 ? (
                <div className="text-center text-muted-foreground text-sm pt-10">
                  <p className="mb-2">👋 Hi there! I'm your shopping assistant.</p>
                  <p>How can I help you with your shopping today?</p>
                </div>
              ) : (
                messages.map((msg, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className={`flex ${
                      msg.sender === 'user' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    <div
                      className={`max-w-[85%] px-3 py-2 rounded-lg text-sm ${
                        msg.sender === 'user'
                          ? 'bg-primary/10 text-foreground rounded-br-none'
                          : 'bg-secondary/50 text-foreground rounded-bl-none'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </motion.div>
                ))
              )}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-secondary/50 text-foreground max-w-[85%] px-3 py-2 rounded-lg text-sm rounded-bl-none">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input area */}
            <div className="border-t border-border p-3">
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="flex items-center gap-2"
              >
                <Input
                  type="text"
                  placeholder="Type your message..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  className="flex-1"
                />
                <Button 
                  type="submit" 
                  size="icon" 
                  disabled={isLoading || !input.trim()}
                >
                  <Send size={18} />
                </Button>
              </form>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.3 }}
          >
            <Button 
              onClick={toggleChat}
              className="rounded-full h-14 w-14 shadow-lg"
            >
              <MessageCircle size={24} />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Chatbot;
