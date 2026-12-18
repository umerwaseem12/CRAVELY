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
  Burgers: "/images/categories/burgers.jpg",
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
  { id: "b1", name: "Classic Smash Burger", category: "Burgers", price: 890, image: "/images/products/burger-1.jpg?v=3", description: "Double beef smash patty, cheddar, pickles, onions and house sauce.", featured: true },
  { id: "b2", name: "Nashville Hot Chicken Burger", category: "Burgers", price: 940, image: "/images/products/burger-2.jpg?v=2", description: "Buttermilk fried chicken thigh glazed in Nashville hot butter, slaw and pickles.", featured: true },
  { id: "b3", name: "Truffle Mushroom Burger", category: "Burgers", price: 1090, image: "/images/products/burger-3.jpg?v=2", description: "Beef patty, sautéed mushrooms, truffle mayo and Swiss cheese." },
  { id: "b4", name: "BBQ Bacon Burger", category: "Burgers", price: 1150, image: "/images/products/burger-4.jpg?v=5", description: "Beef patty, smoked beef bacon, BBQ sauce and crispy onion rings." },
  { id: "b5", name: "Crispy Chicken Burger", category: "Burgers", price: 790, image: "/images/products/burger-5.jpg?v=2", description: "Buttermilk chicken fillet, lettuce, cheese and honey mustard." },
  { id: "b6", name: "Punjabi Smash Burger", category: "Burgers", price: 850, image: "/images/products/burger-6.jpg?v=2", description: "Beef smash, chilli garlic mayo, pickled onions and mint chutney." },
  { id: "b7", name: "Mushroom Swiss Burger", category: "Burgers", price: 990, image: "/images/products/burger-7.jpg?v=5", description: "Beef patty, Swiss cheese and garlic mushrooms on a brioche bun." },
  { id: "b8", name: "Double Cheese Burger", category: "Burgers", price: 920, image: "/images/products/burger-8.jpg?v=2", description: "Two beef patties, double cheddar and house sauce." },
  { id: "b9", name: "Veggie Delight Burger", category: "Burgers", price: 690, image: "/images/products/burger-9.jpg?v=2", description: "Crispy veggie patty, lettuce, tomato and garlic mayo." },
  { id: "b10", name: "Spicy Jalapeno Burger", category: "Burgers", price: 950, image: "/images/products/burger-10.jpg?v=2", description: "Beef patty, jalapeños, pepper jack and spicy chipotle sauce." },
  // Pizza (8)
  { id: "p1", name: "Chicken Tikka Pizza", category: "Pizza", price: 1250, image: "/images/products/pizza-1.jpg?v=2", description: "Tandoori chicken tikka, red onion, mozzarella and fresh coriander.", featured: true },
  { id: "p2", name: "Margherita Classica", category: "Pizza", price: 1050, image: "/images/products/pizza-2.jpg?v=2", description: "San Marzano tomato, fior di latte mozzarella and basil." },
  { id: "p3", name: "Beef Pepperoni", category: "Pizza", price: 1350, image: "/images/products/pizza-3.jpg?v=2", description: "Beef pepperoni cups, mozzarella and oregano.", featured: true },
  { id: "p4", name: "BBQ Chicken Pizza", category: "Pizza", price: 1290, image: "/images/products/pizza-4.jpg?v=2", description: "Smoky BBQ chicken, red onion and mozzarella." },
  { id: "p5", name: "Veggie Supreme", category: "Pizza", price: 1150, image: "/images/products/pizza-5.jpg?v=2", description: "Bell peppers, olives, mushrooms, onion and mozzarella." },
  { id: "p6", name: "Four Cheese Pizza", category: "Pizza", price: 1390, image: "/images/products/pizza-6.jpg?v=2", description: "Mozzarella, cheddar, parmesan and gorgonzola." },
  { id: "p7", name: "Spicy Peri Peri Pizza", category: "Pizza", price: 1290, image: "/images/products/pizza-7.jpg?v=2", description: "Peri peri chicken, jalapeños and mozzarella." },
  { id: "p8", name: "Meat Lovers Pizza", category: "Pizza", price: 1490, image: "/images/products/pizza-8.jpg?v=2", description: "Beef, chicken, pepperoni and sausage." },
  // Fried Chicken (8)
  { id: "c1", name: "8 Piece Broast Bucket", category: "Fried Chicken", price: 1850, image: "/images/products/chicken-1.jpg?v=3", description: "Eight pieces of pressure-fried chicken with signature spice mix.", featured: true },
  { id: "c2", name: "Spicy Wings (6 pcs)", category: "Fried Chicken", price: 720, image: "/images/products/chicken-2.jpg?v=4", description: "Six crispy wings tossed in hot sauce.", featured: true },
  { id: "c4", name: "Crispy Chicken Strips (5 pcs)", category: "Fried Chicken", price: 650, image: "/images/products/chicken-4.jpg?v=2", description: "Five golden crispy chicken strips with dip." },
  { id: "c5", name: "Hot & Crispy Pieces (4 pcs)", category: "Fried Chicken", price: 890, image: "/images/products/chicken-5.jpg?v=2", description: "Four hot and crispy fried chicken pieces." },
  { id: "c6", name: "Popcorn Chicken", category: "Fried Chicken", price: 490, image: "/images/products/chicken-6.jpg?v=2", description: "Bite-sized crispy popcorn chicken with sauce." },
  { id: "c7", name: "Chicken Nuggets (8 pcs)", category: "Fried Chicken", price: 550, image: "/images/products/chicken-7.jpg?v=2", description: "Eight tender chicken nuggets with BBQ dip." },
  { id: "c8", name: "Fried Chicken Sandwich", category: "Fried Chicken", price: 720, image: "/images/products/chicken-8.jpg?v=5", description: "Crispy chicken fillet sandwich with slaw." },
  // Cold Drinks (10)
  { id: "d1", name: "Fresh Lime Soda", category: "Cold Drinks", price: 220, image: "/images/products/drink-1.jpg?v=2", description: "Hand-squeezed lime, soda and a pinch of black salt." },
  { id: "d2", name: "Nutella Shake", category: "Cold Drinks", price: 480, image: "/images/products/drink-2.jpg?v=2", description: "Thick Nutella milkshake topped with whipped cream." },
  { id: "d3", name: "Pepsi 1.5L", category: "Cold Drinks", price: 250, image: "/images/products/drink-3.jpg?v=2", description: "Chilled 1.5 litre bottle." },
  { id: "d4", name: "Mango Smoothie", category: "Cold Drinks", price: 380, image: "/images/products/drink-4.jpg?v=2", description: "Fresh mango blended with yoghurt and ice." },
  { id: "d5", name: "Iced Coffee", category: "Cold Drinks", price: 320, image: "/images/products/drink-5.jpg?v=3", description: "Double shot espresso over ice." },
  { id: "d6", name: "Strawberry Shake", category: "Cold Drinks", price: 420, image: "/images/products/drink-6.jpg?v=2", description: "Creamy strawberry milkshake." },
  { id: "d7", name: "Mint Margarita", category: "Cold Drinks", price: 290, image: "/images/products/drink-7.jpg?v=2", description: "Refreshing mint and lemon cooler." },
  { id: "d8", name: "Mineral Water 500ml", category: "Cold Drinks", price: 100, image: "/images/products/drink-8.jpg?v=2", description: "Chilled bottled water." },
  { id: "d9", name: "Chocolate Shake", category: "Cold Drinks", price: 450, image: "/images/products/drink-9.jpg?v=2", description: "Rich chocolate milkshake with whipped cream." },
  { id: "d10", name: "Lemon iced Tea", category: "Cold Drinks", price: 260, image: "/images/products/drink-10.jpg?v=3", description: "Chilled lemon iced tea." },
  // Desserts (10)
  { id: "s1", name: "Molten Chocolate Cake", category: "Desserts", price: 550, image: "/images/products/dessert-1.jpg?v=2", description: "Warm chocolate cake with a flowing centre.", featured: true },
  { id: "s2", name: "New York Cheesecake Slice", category: "Desserts", price: 480, image: "/images/products/dessert-2.jpg?v=2", description: "Dense baked cheesecake on a butter biscuit base.", featured: true },
  { id: "s3", name: "Lotus Biscoff Brownie", category: "Desserts", price: 390, image: "/images/products/dessert-3.jpg?v=2", description: "Fudgy brownie topped with Biscoff spread." },
  { id: "s4", name: "Chocolate Lava Cake", category: "Desserts", price: 590, image: "/images/products/dessert-4.jpg?v=2", description: "Warm lava cake with molten chocolate centre." },
  { id: "s5", name: "Red Velvet Cake Slice", category: "Desserts", price: 450, image: "/images/products/dessert-5.jpg?v=2", description: "Moist red velvet with cream cheese frosting." },
  { id: "s6", name: "Ice Cream Sundae", category: "Desserts", price: 390, image: "/images/products/dessert-6.jpg?v=2", description: "Vanilla ice cream, chocolate sauce and nuts." },
  { id: "s7", name: "Brownie with Ice Cream", category: "Desserts", price: 490, image: "/images/products/dessert-7.jpg?v=2", description: "Warm brownie topped with vanilla ice cream." },
  { id: "s8", name: "Gulab Jamun (4 pcs)", category: "Desserts", price: 290, image: "/images/products/dessert-8.jpg?v=2", description: "Soft gulab jamun in warm sugar syrup." },
  { id: "s9", name: "Kheer", category: "Desserts", price: 260, image: "/images/products/dessert-9.jpg?v=2", description: "Traditional rice pudding with nuts." },
  { id: "s10", name: "Chocolate Mousse", category: "Desserts", price: 420, image: "/images/products/dessert-10.jpg", description: "Light and airy chocolate mousse." },
];

export const POPULAR_ITEMS = MENU_ITEMS.filter((i) => i.featured);

// Pizza base price is Medium. Small is Rs. 300 less, Large is Rs. 400 more.
export const PIZZA_SIZES = [
  { id: "pizza-size-small", name: "Small", priceDelta: -300 },
  { id: "pizza-size-medium", name: "Medium", priceDelta: 0 },
  { id: "pizza-size-large", name: "Large", priceDelta: 400 },
];

export function pizzaSizePrice(basePrice, size) {
  return Math.max(0, Number(basePrice || 0) + Number(size?.priceDelta || 0));
}

export function pizzaSizeLabel(basePrice, sep = " · ") {
  return PIZZA_SIZES.map(
    (size) => `${size.name} ${money(pizzaSizePrice(basePrice, size))}`
  ).join(sep);
}

export const ITEM_ADDONS = {
  b1: [
    { id: "extra-patty", name: "Extra beef patty", priceDelta: 250 },
    { id: "extra-cheddar", name: "Extra cheddar", priceDelta: 120 },
    { id: "beef-bacon", name: "Beef bacon", priceDelta: 180 },
    { id: "fried-egg", name: "Fried egg", priceDelta: 90 },
    { id: "extra-pickles", name: "Extra pickles", priceDelta: 60 },
    { id: "extra-onions", name: "Extra onions", priceDelta: 40 },
  ],
  b2: [
    { id: "extra-chicken-patty", name: "Extra chicken patty", priceDelta: 220 },
    { id: "extra-slaw", name: "Extra slaw", priceDelta: 80 },
    { id: "extra-pickles", name: "Extra pickles", priceDelta: 60 },
    { id: "extra-hot-sauce", name: "Extra hot sauce", priceDelta: 50 },
    { id: "fried-egg", name: "Fried egg", priceDelta: 90 },
    { id: "extra-cheese", name: "Extra cheese", priceDelta: 120 },
  ],
  b3: [
    { id: "extra-patty", name: "Extra beef patty", priceDelta: 250 },
    { id: "extra-swiss", name: "Extra Swiss cheese", priceDelta: 130 },
    { id: "extra-mushrooms", name: "Extra mushrooms", priceDelta: 100 },
    { id: "extra-truffle-mayo", name: "Extra truffle mayo", priceDelta: 70 },
    { id: "fried-egg", name: "Fried egg", priceDelta: 90 },
  ],
  b4: [
    { id: "extra-patty", name: "Extra beef patty", priceDelta: 250 },
    { id: "extra-bacon", name: "Extra beef bacon", priceDelta: 180 },
    { id: "extra-bbq-sauce", name: "Extra BBQ sauce", priceDelta: 60 },
    { id: "extra-onion-rings", name: "Extra onion rings", priceDelta: 120 },
    { id: "extra-cheese", name: "Extra cheese", priceDelta: 120 },
    { id: "fried-egg", name: "Fried egg", priceDelta: 90 },
  ],
  b5: [
    { id: "extra-chicken-fillet", name: "Extra chicken fillet", priceDelta: 220 },
    { id: "extra-cheese", name: "Extra cheese", priceDelta: 120 },
    { id: "extra-lettuce", name: "Extra lettuce", priceDelta: 40 },
    { id: "extra-honey-mustard", name: "Extra honey mustard", priceDelta: 50 },
    { id: "fried-egg", name: "Fried egg", priceDelta: 90 },
    { id: "jalapenos", name: "Jalapeños", priceDelta: 80 },
  ],
  b6: [
    { id: "extra-patty", name: "Extra beef patty", priceDelta: 250 },
    { id: "extra-chilli-garlic-mayo", name: "Extra chilli garlic mayo", priceDelta: 60 },
    { id: "extra-pickled-onions", name: "Extra pickled onions", priceDelta: 50 },
    { id: "extra-mint-chutney", name: "Extra mint chutney", priceDelta: 50 },
    { id: "fried-egg", name: "Fried egg", priceDelta: 90 },
    { id: "extra-cheese", name: "Extra cheese", priceDelta: 120 },
  ],
  b7: [
    { id: "extra-patty", name: "Extra beef patty", priceDelta: 250 },
    { id: "extra-swiss", name: "Extra Swiss cheese", priceDelta: 130 },
    { id: "extra-mushrooms", name: "Extra mushrooms", priceDelta: 100 },
    { id: "garlic-mayo", name: "Garlic mayo", priceDelta: 60 },
    { id: "fried-egg", name: "Fried egg", priceDelta: 90 },
  ],
  b8: [
    { id: "extra-patty", name: "Extra beef patty", priceDelta: 250 },
    { id: "extra-cheddar", name: "Extra cheddar", priceDelta: 120 },
    { id: "beef-bacon", name: "Beef bacon", priceDelta: 180 },
    { id: "fried-egg", name: "Fried egg", priceDelta: 90 },
    { id: "extra-house-sauce", name: "Extra house sauce", priceDelta: 50 },
  ],
  b9: [
    { id: "extra-veggie-patty", name: "Extra veggie patty", priceDelta: 200 },
    { id: "extra-cheese", name: "Extra cheese", priceDelta: 120 },
    { id: "extra-lettuce", name: "Extra lettuce", priceDelta: 40 },
    { id: "extra-tomato", name: "Extra tomato", priceDelta: 40 },
    { id: "garlic-mayo", name: "Garlic mayo", priceDelta: 50 },
    { id: "jalapenos", name: "Jalapeños", priceDelta: 80 },
  ],
  b10: [
    { id: "extra-patty", name: "Extra beef patty", priceDelta: 250 },
    { id: "extra-jalapenos", name: "Extra jalapeños", priceDelta: 80 },
    { id: "extra-pepper-jack", name: "Extra pepper jack", priceDelta: 130 },
    { id: "extra-chipotle", name: "Extra chipotle sauce", priceDelta: 60 },
    { id: "fried-egg", name: "Fried egg", priceDelta: 90 },
    { id: "beef-bacon", name: "Beef bacon", priceDelta: 180 },
  ],
  p1: [
    { id: "extra-chicken-tikka", name: "Extra chicken tikka", priceDelta: 200 },
    { id: "extra-mozzarella", name: "Extra mozzarella", priceDelta: 150 },
    { id: "extra-red-onion", name: "Extra red onion", priceDelta: 60 },
    { id: "jalapenos", name: "Jalapeños", priceDelta: 80 },
    { id: "extra-coriander", name: "Extra coriander", priceDelta: 40 },
  ],
  p2: [
    { id: "extra-mozzarella", name: "Extra mozzarella", priceDelta: 150 },
    { id: "extra-basil", name: "Extra basil", priceDelta: 50 },
    { id: "extra-tomato-sauce", name: "Extra tomato sauce", priceDelta: 60 },
    { id: "olives", name: "Olives", priceDelta: 80 },
    { id: "jalapenos", name: "Jalapeños", priceDelta: 80 },
    { id: "mushrooms", name: "Mushrooms", priceDelta: 90 },
  ],
  p3: [
    { id: "extra-pepperoni", name: "Extra beef pepperoni", priceDelta: 200 },
    { id: "extra-mozzarella", name: "Extra mozzarella", priceDelta: 150 },
    { id: "jalapenos", name: "Jalapeños", priceDelta: 80 },
    { id: "olives", name: "Olives", priceDelta: 80 },
    { id: "extra-oregano", name: "Extra oregano", priceDelta: 40 },
    { id: "beef-bacon", name: "Beef bacon", priceDelta: 180 },
  ],
  p4: [
    { id: "extra-bbq-chicken", name: "Extra BBQ chicken", priceDelta: 200 },
    { id: "extra-bbq-sauce", name: "Extra BBQ sauce", priceDelta: 60 },
    { id: "extra-mozzarella", name: "Extra mozzarella", priceDelta: 150 },
    { id: "extra-red-onion", name: "Extra red onion", priceDelta: 60 },
    { id: "jalapenos", name: "Jalapeños", priceDelta: 80 },
  ],
  p5: [
    { id: "extra-mozzarella", name: "Extra mozzarella", priceDelta: 150 },
    { id: "extra-bell-peppers", name: "Extra bell peppers", priceDelta: 70 },
    { id: "olives", name: "Olives", priceDelta: 80 },
    { id: "mushrooms", name: "Mushrooms", priceDelta: 90 },
    { id: "jalapenos", name: "Jalapeños", priceDelta: 80 },
    { id: "extra-onion", name: "Extra onion", priceDelta: 50 },
  ],
  p6: [
    { id: "extra-mozzarella", name: "Extra mozzarella", priceDelta: 150 },
    { id: "extra-cheddar", name: "Extra cheddar", priceDelta: 120 },
    { id: "extra-parmesan", name: "Extra parmesan", priceDelta: 120 },
    { id: "extra-gorgonzola", name: "Extra gorgonzola", priceDelta: 130 },
    { id: "jalapenos", name: "Jalapeños", priceDelta: 80 },
    { id: "olives", name: "Olives", priceDelta: 80 },
  ],
  p7: [
    { id: "extra-peri-peri-chicken", name: "Extra peri peri chicken", priceDelta: 200 },
    { id: "extra-jalapenos", name: "Extra jalapeños", priceDelta: 80 },
    { id: "extra-mozzarella", name: "Extra mozzarella", priceDelta: 150 },
    { id: "extra-peri-peri-sauce", name: "Extra peri peri sauce", priceDelta: 60 },
    { id: "olives", name: "Olives", priceDelta: 80 },
  ],
  p8: [
    { id: "extra-beef", name: "Extra beef", priceDelta: 200 },
    { id: "extra-chicken", name: "Extra chicken", priceDelta: 200 },
    { id: "extra-pepperoni", name: "Extra pepperoni", priceDelta: 200 },
    { id: "extra-sausage", name: "Extra sausage", priceDelta: 180 },
    { id: "extra-mozzarella", name: "Extra mozzarella", priceDelta: 150 },
    { id: "jalapenos", name: "Jalapeños", priceDelta: 80 },
  ],
  c1: [
    { id: "extra-dip", name: "Extra dip", priceDelta: 60 },
    { id: "extra-spicy", name: "Extra spicy", priceDelta: 40 },
  ],
  c2: [
    { id: "extra-dip", name: "Extra dip", priceDelta: 60 },
    { id: "extra-spicy", name: "Extra spicy", priceDelta: 40 },
  ],
  c4: [
    { id: "extra-dip", name: "Extra dip", priceDelta: 60 },
    { id: "extra-spicy", name: "Extra spicy", priceDelta: 40 },
  ],
  c5: [
    { id: "extra-dip", name: "Extra dip", priceDelta: 60 },
    { id: "extra-spicy", name: "Extra spicy", priceDelta: 40 },
  ],
  c6: [
    { id: "extra-dip", name: "Extra dip", priceDelta: 60 },
    { id: "extra-spicy", name: "Extra spicy", priceDelta: 40 },
  ],
  c7: [
    { id: "extra-dip", name: "Extra dip", priceDelta: 60 },
    { id: "extra-spicy", name: "Extra spicy", priceDelta: 40 },
  ],
  c8: [
    { id: "extra-dip", name: "Extra dip", priceDelta: 60 },
    { id: "extra-spicy", name: "Extra spicy", priceDelta: 40 },
  ],
};

export function initials(name = "") {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export { RESTAURANT };
