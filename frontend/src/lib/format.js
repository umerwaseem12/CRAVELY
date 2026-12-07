export function money(value) {
  const amount = Number(value || 0);
  return `Rs. ${amount.toLocaleString("en-PK", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

export function formatDate(value) {
  if (!value) return "";
  return new Date(value).toLocaleString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export const ORDER_STATUS_LABELS = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PREPARING: "Preparing",
  READY: "Ready",
  OUT_FOR_DELIVERY: "Out for delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export const ORDER_STATUS_FLOW = [
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "READY",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
];

export function statusTone(status) {
  if (status === "DELIVERED") return "success";
  if (status === "CANCELLED") return "danger";
  if (status === "PENDING") return "warning";
  return "info";
}

const img = (id, w = 600) =>
  `https://images.unsplash.com/${id}?w=${w}&q=85&auto=format&fit=crop`;

export const CATEGORY_IMAGES = {
  Burgers: "/images/products/burger-1.jpg",
  Pizza: "/images/products/pizza-1.jpg",
  "Fried Chicken": "/images/products/chicken-1.jpg",
  "Cold Drinks": "/images/products/drink-1.jpg",
  Desserts: "/images/products/dessert-1.jpg",
};

export const FEATURED_CATEGORIES = [
  "Burgers",
  "Pizza",
  "Fried Chicken",
  "Cold Drinks",
  "Desserts",
];

const RESTAURANT = { id: "cravely-kitchen", name: "CRAVELY Kitchen", slug: "cravely-kitchen" };

export const MENU_ITEMS = [
  // Burgers (10)
  { id: "b1", name: "Classic Smash Burger", category: "Burgers", price: 890, image: "/images/products/burger-1.jpg", description: "Double beef smash patty, cheddar, pickles, onions and house sauce.", featured: true },
  { id: "b2", name: "Nashville Hot Chicken Burger", category: "Burgers", price: 940, image: "/images/products/burger-2.jpg", description: "Buttermilk fried chicken thigh glazed in Nashville hot butter, slaw and pickles.", featured: true },
  { id: "b3", name: "Truffle Mushroom Burger", category: "Burgers", price: 1090, image: "/images/products/burger-3.jpg", description: "Beef patty, sautéed mushrooms, truffle mayo and Swiss cheese." },
  { id: "b4", name: "BBQ Bacon Burger", category: "Burgers", price: 1150, image: "/images/products/burger-4.jpg", description: "Beef patty, smoked beef bacon, BBQ sauce and crispy onion rings." },
  { id: "b5", name: "Crispy Chicken Burger", category: "Burgers", price: 790, image: "/images/products/burger-5.jpg", description: "Buttermilk chicken fillet, lettuce, cheese and honey mustard." },
  { id: "b6", name: "Punjabi Smash Burger", category: "Burgers", price: 850, image: "/images/products/burger-6.jpg", description: "Beef smash, chilli garlic mayo, pickled onions and mint chutney." },
  { id: "b7", name: "Mushroom Swiss Burger", category: "Burgers", price: 990, image: "/images/products/burger-7.jpg", description: "Beef patty, Swiss cheese and garlic mushrooms on a brioche bun." },
  { id: "b8", name: "Double Cheese Burger", category: "Burgers", price: 920, image: "/images/products/burger-8.jpg", description: "Two beef patties, double cheddar and house sauce." },
  { id: "b9", name: "Veggie Delight Burger", category: "Burgers", price: 690, image: "/images/products/burger-9.jpg", description: "Crispy veggie patty, lettuce, tomato and garlic mayo." },
  { id: "b10", name: "Spicy Jalapeno Burger", category: "Burgers", price: 950, image: "/images/products/burger-10.jpg", description: "Beef patty, jalapeños, pepper jack and spicy chipotle sauce." },
  // Pizza (8)
  { id: "p1", name: "Chicken Tikka Pizza", category: "Pizza", price: 1250, image: "/images/products/pizza-1.jpg", description: "Tandoori chicken tikka, red onion, mozzarella and fresh coriander.", featured: true },
  { id: "p2", name: "Margherita Classica", category: "Pizza", price: 1050, image: "/images/products/pizza-2.jpg", description: "San Marzano tomato, fior di latte mozzarella and basil." },
  { id: "p3", name: "Beef Pepperoni", category: "Pizza", price: 1350, image: "/images/products/pizza-3.jpg", description: "Beef pepperoni cups, mozzarella and oregano.", featured: true },
  { id: "p4", name: "BBQ Chicken Pizza", category: "Pizza", price: 1290, image: "/images/products/pizza-4.jpg", description: "Smoky BBQ chicken, red onion and mozzarella." },
  { id: "p5", name: "Veggie Supreme", category: "Pizza", price: 1150, image: "/images/products/pizza-5.jpg", description: "Bell peppers, olives, mushrooms, onion and mozzarella." },
  { id: "p6", name: "Four Cheese Pizza", category: "Pizza", price: 1390, image: "/images/products/pizza-6.jpg", description: "Mozzarella, cheddar, parmesan and gorgonzola." },
  { id: "p7", name: "Spicy Peri Peri Pizza", category: "Pizza", price: 1290, image: "/images/products/pizza-7.jpg", description: "Peri peri chicken, jalapeños and mozzarella." },
  { id: "p8", name: "Meat Lovers Pizza", category: "Pizza", price: 1490, image: "/images/products/pizza-8.jpg", description: "Beef, chicken, pepperoni and sausage." },
  // Fried Chicken (8)
  { id: "c1", name: "8 Piece Broast Bucket", category: "Fried Chicken", price: 1850, image: "/images/products/chicken-1.jpg", description: "Eight pieces of pressure-fried chicken with signature spice mix.", featured: true },
  { id: "c2", name: "Spicy Wings (6 pcs)", category: "Fried Chicken", price: 720, image: "/images/products/chicken-2.jpg", description: "Six crispy wings tossed in hot sauce.", featured: true },
  { id: "c3", name: "Chicken Zinger Burger", category: "Fried Chicken", price: 590, image: "/images/products/chicken-3.jpg", description: "Crunchy fillet, mayo, lettuce and a soft sesame bun." },
  { id: "c4", name: "Crispy Chicken Strips (5 pcs)", category: "Fried Chicken", price: 650, image: "/images/products/chicken-4.jpg", description: "Five golden crispy chicken strips with dip." },
  { id: "c5", name: "Hot & Crispy Pieces (4 pcs)", category: "Fried Chicken", price: 890, image: "/images/products/chicken-5.jpg", description: "Four hot and crispy fried chicken pieces." },
  { id: "c6", name: "Popcorn Chicken", category: "Fried Chicken", price: 490, image: "/images/products/chicken-6.jpg", description: "Bite-sized crispy popcorn chicken with sauce." },
  { id: "c7", name: "Chicken Nuggets (8 pcs)", category: "Fried Chicken", price: 550, image: "/images/products/chicken-7.jpg", description: "Eight tender chicken nuggets with BBQ dip." },
  { id: "c8", name: "Fried Chicken Sandwich", category: "Fried Chicken", price: 720, image: "/images/products/chicken-8.jpg", description: "Crispy chicken fillet sandwich with slaw." },
  // Cold Drinks (10)
  { id: "d1", name: "Fresh Lime Soda", category: "Cold Drinks", price: 220, image: "/images/products/drink-1.jpg", description: "Hand-squeezed lime, soda and a pinch of black salt." },
  { id: "d2", name: "Nutella Shake", category: "Cold Drinks", price: 480, image: "/images/products/drink-2.jpg", description: "Thick Nutella milkshake topped with whipped cream." },
  { id: "d3", name: "Pepsi 1.5L", category: "Cold Drinks", price: 250, image: "/images/products/drink-3.jpg", description: "Chilled 1.5 litre bottle." },
  { id: "d4", name: "Mango Smoothie", category: "Cold Drinks", price: 380, image: "/images/products/drink-4.jpg", description: "Fresh mango blended with yoghurt and ice." },
  { id: "d5", name: "Iced Coffee", category: "Cold Drinks", price: 320, image: "/images/products/drink-5.jpg", description: "Double shot espresso over ice." },
  { id: "d6", name: "Strawberry Shake", category: "Cold Drinks", price: 420, image: "/images/products/drink-6.jpg", description: "Creamy strawberry milkshake." },
  { id: "d7", name: "Mint Margarita", category: "Cold Drinks", price: 290, image: "/images/products/drink-7.jpg", description: "Refreshing mint and lemon cooler." },
  { id: "d8", name: "Mineral Water 500ml", category: "Cold Drinks", price: 100, image: "/images/products/drink-8.jpg", description: "Chilled bottled water." },
  { id: "d9", name: "Chocolate Shake", category: "Cold Drinks", price: 450, image: "/images/products/drink-9.jpg", description: "Rich chocolate milkshake with whipped cream." },
  { id: "d10", name: "Lemon iced Tea", category: "Cold Drinks", price: 260, image: "/images/products/drink-10.jpg", description: "Chilled lemon iced tea." },
  // Desserts (10)
  { id: "s1", name: "Molten Chocolate Cake", category: "Desserts", price: 550, image: "/images/products/dessert-1.jpg", description: "Warm chocolate cake with a flowing centre.", featured: true },
  { id: "s2", name: "New York Cheesecake Slice", category: "Desserts", price: 480, image: "/images/products/dessert-2.jpg", description: "Dense baked cheesecake on a butter biscuit base.", featured: true },
  { id: "s3", name: "Lotus Biscoff Brownie", category: "Desserts", price: 390, image: "/images/products/dessert-3.jpg", description: "Fudgy brownie topped with Biscoff spread." },
  { id: "s4", name: "Chocolate Lava Cake", category: "Desserts", price: 590, image: "/images/products/dessert-4.jpg", description: "Warm lava cake with molten chocolate centre." },
  { id: "s5", name: "Red Velvet Cake Slice", category: "Desserts", price: 450, image: "/images/products/dessert-5.jpg", description: "Moist red velvet with cream cheese frosting." },
  { id: "s6", name: "Ice Cream Sundae", category: "Desserts", price: 390, image: "/images/products/dessert-6.jpg", description: "Vanilla ice cream, chocolate sauce and nuts." },
  { id: "s7", name: "Brownie with Ice Cream", category: "Desserts", price: 490, image: "/images/products/dessert-7.jpg", description: "Warm brownie topped with vanilla ice cream." },
  { id: "s8", name: "Gulab Jamun (4 pcs)", category: "Desserts", price: 290, image: "/images/products/dessert-8.jpg", description: "Soft gulab jamun in warm sugar syrup." },
  { id: "s9", name: "Kheer", category: "Desserts", price: 260, image: "/images/products/dessert-9.jpg", description: "Traditional rice pudding with nuts." },
  { id: "s10", name: "Chocolate Mousse", category: "Desserts", price: 420, image: "/images/products/dessert-10.jpg", description: "Light and airy chocolate mousse." },
];

export const POPULAR_ITEMS = MENU_ITEMS.filter((i) => i.featured);

export function initials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export { RESTAURANT };
