export interface Product {
  id: string;
  name: string;
  description: string;
  price: number | string;
  stock: number;
  category: string;
  imageUrl?: string | null;
}

export interface CartItem {
  product: Product;
  quantity: number;
  size: string;
  color: string;
}

export interface FieldErrors {
  name?: string;
  email?: string;
  password?: string;
}

export interface PaymentInfo {
  orderId: string;
  amount: number;
  pixCode: string;
  status: string;
}

export interface OrderItem {
  id?: string;
  productId?: string;
  quantity: number;
  product?: {
    name?: string;
    price?: number | string;
  };
}

export interface Order {
  id: string;
  total?: number | string;
  totalAmount?: number | string;
  status?: string;
  createdAt?: string;
  items?: OrderItem[];
  transaction?: {
    status?: string;
    amount?: number | string;
  } | null;
}

export interface NotificationData {
  title: string;
  message: string;
}
