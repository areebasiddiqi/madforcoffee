import { DrinkBase, DrinkSize, DrinkMilk, DrinkSauce, DrinkAddon, DrinkPowder, DessertBase, DessertSpread, DessertTopping, DessertIceCream } from '@/types/customization';

export const drinkBases: DrinkBase[] = [
  { id: 'latte', name: 'Latte' },
  { id: 'chai', name: 'Chai' },
  { id: 'matcha', name: 'Matcha' },
  { id: 'americano', name: 'Americano' },
];

export const drinkSizes: DrinkSize[] = [
  { id: 'hot-8', type: 'hot', size: '8 oz', price: 4.95 },
  { id: 'hot-12', type: 'hot', size: '12 oz', price: 5.75 },
  { id: 'hot-16', type: 'hot', size: '16 oz', price: 6.50 },
  { id: 'cold-16', type: 'cold', size: '16 oz', price: 4.95 },
  { id: 'cold-24', type: 'cold', size: '24 oz', price: 5.75 },
  { id: 'cold-32', type: 'cold', size: '32 oz', price: 6.50 },
];

export const sweetnessLevels = ['Standard', 'Less Sweet', 'Sweet', 'Extra Sweet'];

export const drinkMilks: DrinkMilk[] = [
  { id: 'whole', name: 'Whole Milk', price: 0 },
  { id: 'oat', name: 'Oat Milk', price: 0.75 },
  { id: 'almond', name: 'Almond Milk', price: 0.75 },
  { id: 'coconut', name: 'Coconut Milk', price: 0.75 },
];

export const drinkSauces: DrinkSauce[] = [
  { id: 'chocolate', name: 'Chocolate Sauce', price: 0.75 },
  { id: 'pumpkin', name: 'Pumpkin Spice Sauce', price: 0.75 },
  { id: 'brown-sugar', name: 'Brown Sugar Syrup', price: 0.75 },
  { id: 'french-vanilla', name: 'French Vanilla Syrup', price: 0.75 },
  { id: 'cookie-butter', name: 'Cookie Butter Sauce', price: 0.75 },
  { id: 'mocha', name: 'Mocha Sauce', price: 0.75 },
  { id: 'honey', name: 'Honey Syrup', price: 0.75 },
  { id: 'mint', name: 'Mint Syrup', price: 0.75 },
  { id: 'caramel', name: 'Caramel Sauce', price: 0.75 },
  { id: 'white-chocolate', name: 'White Chocolate Sauce', price: 0.75 },
  { id: 'maple', name: 'Maple Syrup', price: 0.75 },
  { id: 'rose', name: 'Rose Syrup', price: 0.75 },
  { id: 'salted-caramel', name: 'Salted Caramel Sauce', price: 0.75 },
  { id: 'nutella', name: 'Nutella Sauce', price: 0.75 },
  { id: 'cinnamon', name: 'Cinnamon Syrup', price: 0.75 },
  { id: 'irish-cream', name: 'Irish Cream Syrup', price: 0.75 },
  { id: 'dulce', name: 'Dulce de Leche Sauce', price: 0.75 },
  { id: 'hazelnut', name: 'Hazelnut Syrup', price: 0.75 },
  { id: 'lavender', name: 'Lavender Syrup', price: 0.75 },
  { id: 'coconut-syrup', name: 'Coconut Syrup', price: 0.75 },
  { id: 'pistachio', name: 'Pistachio Sauce', price: 0.75 },
  { id: 'toffee-nut', name: 'Toffee Nut Syrup', price: 0.75 },
  { id: 'tiramisu', name: 'Tiramisu Syrup', price: 0.75 },
  { id: 'butterscotch', name: 'Butterscotch Syrup', price: 0.75 },
  { id: 'biscoff', name: 'Biscoff Sauce', price: 0.75 },
  { id: 'vanilla', name: 'Vanilla Syrup', price: 0.75 },
  { id: 'butter-pecan', name: 'Butter Pecan Syrup', price: 0.75 },
];

export const drinkAddons: DrinkAddon[] = [
  { id: 'cold-foam', name: 'Cold Foam', price: 1.00 },
  { id: 'whipped-cream', name: 'Whipped Cream', price: 0.75 },
  { id: 'espresso', name: 'Extra Espresso Shot', price: 1.50 },
  { id: 'protein', name: 'Protein Boost', price: 2.00 },
];

export const drinkPowders: DrinkPowder[] = [
  { id: 'cinnamon', name: 'Cinnamon', price: 0.50 },
  { id: 'nutmeg', name: 'Nutmeg', price: 0.50 },
  { id: 'cardamom', name: 'Cardamom', price: 0.50 },
  { id: 'pumpkin-spice', name: 'Pumpkin Spice', price: 0.50 },
  { id: 'brown-sugar-powder', name: 'Brown Sugar', price: 0.50 },
  { id: 'maple-dust', name: 'Maple Dust', price: 0.50 },
];

export const dessertBases: DessertBase[] = [
  { id: 'crepe', name: 'Crêpe', price: 7.99 },
  { id: 'croissant', name: 'Croissant', price: 7.99 },
  { id: 'cheesecake', name: 'Cheesecake', price: 7.99 },
  { id: 'bubble-waffle', name: 'Bubble Waffle', price: 7.99 },
  { id: 'classic-waffle', name: 'Classic Waffle', price: 7.99 },
];

export const dessertSpreads: DessertSpread[] = [
  { id: 'nutella', name: 'Nutella', price: 1.00 },
  { id: 'milk-chocolate', name: 'Milk Chocolate', price: 1.49 },
  { id: 'dark-chocolate', name: 'Dark Chocolate', price: 1.49 },
  { id: 'white-chocolate', name: 'White Chocolate', price: 1.00 },
  { id: 'dulce', name: 'Dulce de Leche', price: 1.00 },
  { id: 'caramel', name: 'Caramel', price: 1.00 },
  { id: 'peanut-butter', name: 'Peanut Butter Sauce', price: 1.00 },
  { id: 'condensed-milk', name: 'Condensed Milk', price: 1.00 },
  { id: 'maple', name: 'Maple Syrup', price: 2.00 },
  { id: 'lotus', name: 'Lotus Butter', price: 2.00 },
  { id: 'pistachio', name: 'Pistachio Butter', price: 2.50 },
  { id: 'cannoli', name: 'Cannoli Cream', price: 2.50 },
];

export const dessertToppings: DessertTopping[] = [
  // Fruits
  { id: 'banana', name: 'Banana', price: 1.00, category: 'fruit' },
  { id: 'strawberries', name: 'Strawberries', price: 2.00, category: 'fruit' },
  { id: 'blueberries', name: 'Blueberries', price: 2.00, category: 'fruit' },
  
  // Cakes & Bites
  { id: 'cheesecake-bites', name: 'Cheesecake Bites', price: 2.00, category: 'cake' },
  { id: 'ferrero', name: 'Ferrero Rocher', price: 2.00, category: 'cake' },
  { id: 'brownie-bites', name: 'Brownie Bites', price: 2.00, category: 'cake' },
  { id: 'coconut-flakes', name: 'Coconut Flakes', price: 1.00, category: 'cake' },
  { id: 'lotus-biscoff', name: 'Lotus Biscoff', price: 1.00, category: 'cake' },
  
  // Nuts
  { id: 'almonds', name: 'Almonds', price: 2.00, category: 'nut' },
  { id: 'pistachios', name: 'Pistachios', price: 2.00, category: 'nut' },
  { id: 'walnuts', name: 'Walnuts', price: 2.00, category: 'nut' },
  { id: 'pecans', name: 'Pecans', price: 1.00, category: 'nut' },
  
  // Candy & Cookies
  { id: 'kinder-sticks', name: 'Kinder Sticks', price: 1.00, category: 'candy' },
  { id: 'kinder-bueno', name: 'Kinder Bueno', price: 1.00, category: 'candy' },
  { id: 'kinder-card', name: 'Kinder Card', price: 1.00, category: 'candy' },
  { id: 'fruity-pebbles', name: 'Fruity Pebbles', price: 1.00, category: 'candy' },
  { id: 'cocoa-pebbles', name: 'Cocoa Pebbles', price: 1.00, category: 'candy' },
  { id: 'graham-crackers', name: 'Graham Crackers', price: 1.00, category: 'candy' },
  { id: 'marshmallows', name: 'Marshmallows', price: 1.00, category: 'candy' },
  { id: 'reeses-cups', name: "Reese's Cups", price: 1.00, category: 'candy' },
  { id: 'reeses-pieces', name: "Reese's Pieces", price: 1.00, category: 'candy' },
  { id: 'oreos', name: 'Oreos', price: 1.00, category: 'candy' },
  { id: 'cinnamon-toast', name: 'Cinnamon Toast', price: 1.00, category: 'candy' },
];

export const dessertIceCreams: DessertIceCream[] = [
  { id: 'vanilla', name: 'Vanilla', price: 4.00 },
  { id: 'chocolate', name: 'Chocolate', price: 4.00 },
  { id: 'strawberry', name: 'Strawberry', price: 4.00 },
];
