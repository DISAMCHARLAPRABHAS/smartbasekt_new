
import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  addDoc, 
  deleteDoc,
  query,
  where,
  Timestamp,
  DocumentData
} from 'firebase/firestore';
import { db } from './config';

// Product interface
export interface Product {
  id: string;
  name: string;
  price: number;
  code: string;
  description?: string;
  imageUrl?: string;
}

// Product functions
export const getProductByCode = async (code: string): Promise<Product | null> => {
  try {
    const productsRef = collection(db, 'products');
    const q = query(productsRef, where('code', '==', code));
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      return { id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() } as Product;
    }
    return null;
  } catch (error) {
    throw error;
  }
};

export const getAllProducts = async (): Promise<Product[]> => {
  try {
    const products: Product[] = [];
    const querySnapshot = await getDocs(collection(db, 'products'));
    
    querySnapshot.forEach((doc) => {
      products.push({ id: doc.id, ...doc.data() } as Product);
    });
    
    return products;
  } catch (error) {
    throw error;
  }
};

export const addProduct = async (productData: Omit<Product, 'id'>) => {
  try {
    const docRef = await addDoc(collection(db, 'products'), {
      ...productData,
      createdAt: Timestamp.now()
    });
    return docRef.id;
  } catch (error) {
    throw error;
  }
};

export const deleteProduct = async (productId: string) => {
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    throw error;
  }
};
