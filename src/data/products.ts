import { Product } from "@/types/product";

export const products: Product[] = [
  {
    id: "1",
    name: "Signature Hot Chocolate",
    description: "Rich, velvety hot chocolate made with premium Belgian cocoa",
    price: 6.99,
    image: "https://images.unsplash.com/photo-1542990253-0d0f5be5f0ed?w=800&q=80",
    category: "drink",
    featured: true,
    ingredients: ["Belgian chocolate", "Fresh milk", "Vanilla extract", "Whipped cream"],
    sizes: [
      { name: "Small", price: 6.99 },
      { name: "Medium", price: 8.99 },
      { name: "Large", price: 10.99 }
    ]
  },
  {
    id: "2",
    name: "Chocolate Lava Cake",
    description: "Warm chocolate cake with a molten center, served with vanilla ice cream",
    price: 9.99,
    image: "https://images.unsplash.com/photo-1624353365286-3f8d62daad51?w=800&q=80",
    category: "dessert",
    featured: true,
    ingredients: ["Dark chocolate", "Butter", "Eggs", "Sugar", "Vanilla ice cream"]
  },
  {
    id: "3",
    name: "Brownie Sundae",
    description: "Fudgy brownie topped with vanilla ice cream, hot fudge & whipped cream",
    price: 8.99,
    image: "https://images.unsplash.com/photo-1515037893149-de7f840978e2?w=800&q=80",
    category: "dessert",
    featured: true,
    ingredients: ["Chocolate brownie", "Vanilla ice cream", "Hot fudge", "Whipped cream", "Cherry"]
  },
  {
    id: "4",
    name: "Caramel Coffee",
    description: "Smooth espresso with caramel syrup and steamed milk",
    price: 5.99,
    image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=800&q=80",
    category: "drink",
    ingredients: ["Espresso", "Caramel syrup", "Steamed milk", "Whipped cream"],
    sizes: [
      { name: "Small", price: 5.99 },
      { name: "Medium", price: 7.49 },
      { name: "Large", price: 8.99 }
    ]
  },
  {
    id: "5",
    name: "Nutella Cheesecake",
    description: "Creamy Nutella cheesecake on a chocolate cookie crust",
    price: 10.99,
    image: "https://images.unsplash.com/photo-1533134486753-c833f0ed4866?w=800&q=80",
    category: "dessert",
    featured: true,
    ingredients: ["Cream cheese", "Nutella", "Chocolate cookies", "Butter", "Hazelnuts"]
  },
  {
    id: "6",
    name: "Cold Chocolate Shake",
    description: "Thick and creamy chocolate milkshake topped with whipped cream",
    price: 7.49,
    image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=800&q=80",
    category: "drink",
    ingredients: ["Vanilla ice cream", "Chocolate syrup", "Milk", "Whipped cream"],
    sizes: [
      { name: "Regular", price: 7.49 },
      { name: "Large", price: 9.49 }
    ]
  },
  {
    id: "7",
    name: "Classic Brownie Box",
    description: "Gift box with 6 handcrafted chocolate brownies",
    price: 24.99,
    image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=800&q=80",
    category: "gift",
    featured: false,
    ingredients: ["Dark chocolate", "Butter", "Eggs", "Walnuts", "Premium cocoa"]
  },
  {
    id: "8",
    name: "Chocolate Croissant",
    description: "Buttery croissant filled with rich chocolate",
    price: 4.99,
    image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=800&q=80",
    category: "dessert",
    ingredients: ["Butter", "Flour", "Dark chocolate", "Sugar"]
  }
];
