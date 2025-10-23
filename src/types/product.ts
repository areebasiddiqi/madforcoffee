export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: 'dessert' | 'drink' | 'gift';
  featured?: boolean;
  ingredients?: string[];
  sizes?: { name: string; price: number }[];
}

export interface CartItem extends Product {
  quantity: number;
  selectedSize?: string;
}
