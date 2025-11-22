
import { 
  collection, 
  doc, 
  getDocs, 
  addDoc,
  query,
  where,
  orderBy,
  Timestamp,
  DocumentData
} from 'firebase/firestore';
import { db } from './config';
import { Product } from './products';

// OrderItem interface
export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

// Order interface
export interface Order {
  id: string;
  userId: string;
  products: OrderItem[];
  total: number;
  paymentMethod: string;
  status: string;
  createdAt: Timestamp;
}

// Order functions
export const getAllOrders = async (): Promise<Order[]> => {
  try {
    const orders: Order[] = [];
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    
    querySnapshot.forEach((doc) => {
      orders.push({ id: doc.id, ...doc.data() } as Order);
    });
    
    return orders;
  } catch (error) {
    throw error;
  }
};

export const getUserOrders = async (userId: string): Promise<Order[]> => {
  try {
    const orders: Order[] = [];
    const q = query(
      collection(db, 'orders'), 
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(q);
    
    querySnapshot.forEach((doc) => {
      orders.push({ id: doc.id, ...doc.data() } as Order);
    });
    
    return orders;
  } catch (error) {
    throw error;
  }
};

export const createOrder = async (orderData: {
  userId: string;
  products: OrderItem[];
  total: number;
  paymentMethod: string;
}) => {
  try {
    const docRef = await addDoc(collection(db, 'orders'), {
      ...orderData,
      status: 'Success',
      createdAt: Timestamp.now()
    });
    return docRef.id;
  } catch (error) {
    throw error;
  }
};
