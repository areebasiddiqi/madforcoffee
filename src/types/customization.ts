export interface DrinkBase {
  id: string;
  name: string;
}

export interface DrinkSize {
  id: string;
  type: 'hot' | 'cold';
  size: string;
  price: number;
}

export interface DrinkMilk {
  id: string;
  name: string;
  price: number;
}

export interface DrinkSauce {
  id: string;
  name: string;
  price: number;
}

export interface DrinkAddon {
  id: string;
  name: string;
  price: number;
}

export interface DrinkPowder {
  id: string;
  name: string;
  price: number;
}

export interface DrinkCustomization {
  base?: DrinkBase;
  size?: DrinkSize;
  sweetness?: string;
  milk?: DrinkMilk;
  sauces: DrinkSauce[];
  addons: DrinkAddon[];
  powders: DrinkPowder[];
}

export interface DessertBase {
  id: string;
  name: string;
  price: number;
}

export interface DessertSpread {
  id: string;
  name: string;
  price: number;
}

export interface DessertTopping {
  id: string;
  name: string;
  price: number;
  category: 'fruit' | 'cake' | 'nut' | 'candy';
}

export interface DessertIceCream {
  id: string;
  name: string;
  price: number;
}

export interface DessertCustomization {
  base?: DessertBase;
  spreads: DessertSpread[];
  toppings: DessertTopping[];
  iceCream?: DessertIceCream;
}
