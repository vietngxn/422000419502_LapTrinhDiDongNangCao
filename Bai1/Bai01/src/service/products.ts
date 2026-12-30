const API_URL = 'https://6acb1fe4ef37b15040776fbb.mockapi.io/api/products';

export interface Product {
  id: string;
  name: string;
  picture: string;
  price: number;
  createdAt: string;
}

export async function fetchProducts(): Promise<Product[]> {
  const res = await fetch(API_URL);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}
