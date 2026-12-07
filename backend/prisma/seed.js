/**
 * CRAVELY seed script.
 * Safe to re-run: every record is looked up before it is created, so existing
 * rows (including ones created by real users) are never deleted or overwritten.
 */
import "../src/config/env.js"; // loads .env before Prisma reads DATABASE_URL
import { prisma } from "../src/lib/prisma.js";
import { hashPassword } from "../src/utils/password.js";

const img = (id, width = 900) => `https://images.unsplash.com/${id}?w=${width}&q=85&auto=format&fit=crop`;

const users = [
  {
    email: "admin@cravely.pk",
    name: "CRAVELY Admin",
    password: "Admin@12345",
    role: "ADMIN",
  },
  {
    email: "owner@burgerlab.pk",
    name: "Hamza Sheikh",
    password: "Owner@12345",
    role: "RESTAURANT_OWNER",
    businessName: "Burger Lab Pakistan",
  },
  {
    email: "owner@romapizza.pk",
    name: "Sana Iqbal",
    password: "Owner@12345",
    role: "RESTAURANT_OWNER",
    businessName: "Roma Pizza Group",
  },
  {
    email: "owner@tikkahouse.pk",
    name: "Bilal Ahmed",
    password: "Owner@12345",
    role: "RESTAURANT_OWNER",
    businessName: "Tikka House Restaurants",
  },
  {
    email: "owner@bunintended.pk",
    name: "Ayesha Khan",
    password: "Owner@12345",
    role: "RESTAURANT_OWNER",
    businessName: "Bun Intended",
  },
  {
    email: "customer@cravely.pk",
    name: "Usman Raza",
    password: "Customer@12345",
    role: "CUSTOMER",
    phone: "03001234567",
  },
  {
    email: "ali@example.com",
    name: "Ali Hassan",
    password: "Customer@12345",
    role: "CUSTOMER",
    phone: "03219876543",
  },
];

const CUSTOM = {
  burger: [
    {
      name: "Choose your size",
      type: "SINGLE",
      isRequired: true,
      minSelect: 1,
      maxSelect: 1,
      options: [
        { name: "Single patty", priceDelta: 0 },
        { name: "Double patty", priceDelta: 350 },
      ],
    },
    {
      name: "Add-ons",
      type: "MULTIPLE",
      isRequired: false,
      minSelect: 0,
      maxSelect: 4,
      options: [
        { name: "Extra cheese", priceDelta: 120 },
        { name: "Jalapeños", priceDelta: 80 },
        { name: "Beef bacon", priceDelta: 180 },
        { name: "Fried egg", priceDelta: 90 },
      ],
    },
  ],
  pizza: [
    {
      name: "Pizza size",
      type: "SINGLE",
      isRequired: true,
      minSelect: 1,
      maxSelect: 1,
      options: [
        { name: "Small 7\"", priceDelta: 0 },
        { name: "Medium 10\"", priceDelta: 350 },
        { name: "Large 13\"", priceDelta: 700 },
      ],
    },
    {
      name: "Extra toppings",
      type: "MULTIPLE",
      isRequired: false,
      minSelect: 0,
      maxSelect: 3,
      options: [
        { name: "Extra mozzarella", priceDelta: 180 },
        { name: "Black olives", priceDelta: 110 },
        { name: "Chicken tikka chunks", priceDelta: 220 },
      ],
    },
  ],
  chicken: [
    {
      name: "Spice level",
      type: "SINGLE",
      isRequired: true,
      minSelect: 1,
      maxSelect: 1,
      options: [
        { name: "Mild", priceDelta: 0 },
        { name: "Hot", priceDelta: 0 },
        { name: "Extra hot", priceDelta: 0 },
      ],
    },
    {
      name: "Add a side",
      type: "MULTIPLE",
      isRequired: false,
      minSelect: 0,
      maxSelect: 2,
      options: [
        { name: "Masala fries", priceDelta: 220 },
        { name: "Coleslaw", priceDelta: 130 },
        { name: "Garlic mayo dip", priceDelta: 90 },
      ],
    },
  ],
  drink: [
    {
      name: "Size",
      type: "SINGLE",
      isRequired: true,
      minSelect: 1,
      maxSelect: 1,
      options: [
        { name: "Regular", priceDelta: 0 },
        { name: "Large", priceDelta: 90 },
      ],
    },
  ],
};

const restaurants = [
  {
    slug: "burger-lab-lahore",
    name: "Burger Lab",
    ownerEmail: "owner@burgerlab.pk",
    description:
      "Smash burgers with hand-pressed beef, brioche buns and house sauces. Lahore's late-night burger obsession since 2013.",
    city: "Lahore",
    area: "Gulberg III",
    address: "12-C MM Alam Road, Gulberg III, Lahore",
    phone: "04235789412",
    cuisine: "Burgers, American, Fast Food",
    priceRange: "$$",
    image: img("photo-1568901346375-23c9450c58cd"),
    coverImage: img("photo-1550547660-d9450f859349", 1400),
    deliveryFee: 99,
    minOrder: 400,
    deliveryMinMinutes: 25,
    deliveryMaxMinutes: 40,
    openingTime: "12:00",
    closingTime: "02:00",
    categories: ["Burgers", "Sandwiches", "Cold Drinks"],
    items: [
      {
        name: "The Classic Smash",
        category: "Burgers",
        description: "Double beef smash patty, cheddar, pickles, onions and Burger Lab sauce.",
        price: 890,
        image: img("photo-1568901346375-23c9450c58cd", 600),
        customizations: CUSTOM.burger,
        isFeatured: true,
      },
      {
        name: "Nashville Hot Chicken Burger",
        category: "Burgers",
        description: "Buttermilk fried chicken thigh glazed in Nashville hot butter, slaw and pickles.",
        price: 940,
        image: img("photo-1606755962773-d324e0a13086", 600),
        customizations: CUSTOM.burger,
        isFeatured: true,
      },
      {
        name: "Truffle Mushroom Burger",
        category: "Burgers",
        description: "Beef patty, sautéed mushrooms, truffle mayo and Swiss cheese.",
        price: 1090,
        image: img("photo-1553979459-d2229ba7433b", 600),
        customizations: CUSTOM.burger,
      },
      {
        name: "Grilled Chicken Sandwich",
        category: "Sandwiches",
        description: "Marinated chicken breast, lettuce, tomato and garlic aioli in toasted sourdough.",
        price: 720,
        image: img("photo-1528735602780-2552fd46c7af", 600),
      },
      {
        name: "Loaded Masala Fries",
        category: "Sandwiches",
        description: "Crispy fries topped with chicken chunks, cheese sauce and green chutney.",
        price: 520,
        image: img("photo-1573080496219-bb080dd4f877", 600),
      },
      {
        name: "Fresh Lime Soda",
        category: "Cold Drinks",
        description: "Hand-squeezed lime, soda and a pinch of black salt.",
        price: 220,
        image: img("photo-1513558161293-cdaf765ed2fd", 600),
        customizations: CUSTOM.drink,
      },
      {
        name: "Nutella Shake",
        category: "Cold Drinks",
        description: "Thick Nutella milkshake topped with whipped cream.",
        price: 480,
        image: img("photo-1572490122747-3968b75cc699", 600),
        customizations: CUSTOM.drink,
      },
    ],
  },
  {
    slug: "roma-pizza-karachi",
    name: "Pizza Roma",
    ownerEmail: "owner@romapizza.pk",
    description:
      "Stone-baked Neapolitan pizza with 48-hour fermented dough, imported mozzarella and Karachi's favourite toppings.",
    city: "Karachi",
    area: "Clifton",
    address: "Plot 7, Khayaban-e-Shahbaz, Clifton Block 6, Karachi",
    phone: "02135874001",
    cuisine: "Pizza, Italian, Fast Food",
    priceRange: "$$",
    image: img("photo-1513104890138-7c749659a591"),
    coverImage: img("photo-1565299624946-b28f40a0ae38", 1400),
    deliveryFee: 129,
    minOrder: 600,
    deliveryMinMinutes: 30,
    deliveryMaxMinutes: 45,
    openingTime: "12:00",
    closingTime: "01:00",
    categories: ["Pizza", "Sides", "Cold Drinks"],
    items: [
      {
        name: "Chicken Tikka Pizza",
        category: "Pizza",
        description: "Tandoori chicken tikka, red onion, mozzarella and fresh coriander.",
        price: 1250,
        image: img("photo-1565299624946-b28f40a0ae38", 600),
        customizations: CUSTOM.pizza,
        isFeatured: true,
      },
      {
        name: "Margherita Classica",
        category: "Pizza",
        description: "San Marzano tomato, fior di latte mozzarella and basil.",
        price: 1050,
        image: img("photo-1574071318508-1cdbab80d002", 600),
        customizations: CUSTOM.pizza,
      },
      {
        name: "Beef Pepperoni",
        category: "Pizza",
        description: "Beef pepperoni cups, mozzarella and oregano.",
        price: 1350,
        image: img("photo-1628840042765-356cda07504e", 600),
        customizations: CUSTOM.pizza,
        isFeatured: true,
      },
      {
        name: "Garlic Bread with Cheese",
        category: "Sides",
        description: "Freshly baked garlic butter bread loaded with mozzarella.",
        price: 420,
        image: img("photo-1619535860434-cf9b902a0e0e", 600),
      },
      {
        name: "Chicken Caesar Salad",
        category: "Sides",
        description: "Grilled chicken, romaine, parmesan and creamy Caesar dressing.",
        price: 690,
        image: img("photo-1550304943-4f24f54ddde9", 600),
      },
      {
        name: "Pepsi 1.5L",
        category: "Cold Drinks",
        description: "Chilled 1.5 litre bottle.",
        price: 250,
        image: img("photo-1554866585-cd94860890b7", 600),
      },
    ],
  },
  {
    slug: "karachi-broast-co",
    name: "Karachi Broast Co.",
    ownerEmail: "owner@romapizza.pk",
    description:
      "Crispy pressure-fried chicken, spicy wings and masala fries. Made fresh every 20 minutes, never reheated.",
    city: "Karachi",
    area: "DHA Phase 5",
    address: "Shop 4, Bukhari Commercial Lane 3, DHA Phase 5, Karachi",
    phone: "02135842200",
    cuisine: "Fried Chicken, Fast Food",
    priceRange: "$",
    image: img("photo-1626082927389-6cd097cdc6ec"),
    coverImage: img("photo-1562967914-608f82629710", 1400),
    deliveryFee: 89,
    minOrder: 350,
    deliveryMinMinutes: 20,
    deliveryMaxMinutes: 35,
    openingTime: "11:30",
    closingTime: "23:30",
    categories: ["Fried Chicken", "Sides", "Cold Drinks"],
    items: [
      {
        name: "8 Piece Broast Bucket",
        category: "Fried Chicken",
        description: "Eight pieces of pressure-fried chicken with signature spice mix.",
        price: 1850,
        image: img("photo-1626082927389-6cd097cdc6ec", 600),
        customizations: CUSTOM.chicken,
        isFeatured: true,
      },
      {
        name: "Spicy Wings (6 pcs)",
        category: "Fried Chicken",
        description: "Six crispy wings tossed in Karachi hot sauce.",
        price: 720,
        image: img("photo-1567620832903-9fc6debc209f", 600),
        customizations: CUSTOM.chicken,
        isFeatured: true,
      },
      {
        name: "Chicken Zinger Burger",
        category: "Fried Chicken",
        description: "Crunchy fillet, mayo, lettuce and a soft sesame bun.",
        price: 590,
        image: img("photo-1571091718767-18b5b1457add", 600),
        customizations: CUSTOM.chicken,
      },
      {
        name: "Masala Fries",
        category: "Sides",
        description: "Fries dusted with chaat masala and red chilli.",
        price: 260,
        image: img("photo-1573080496219-bb080dd4f877", 600),
      },
      {
        name: "Coleslaw",
        category: "Sides",
        description: "Creamy cabbage and carrot slaw.",
        price: 180,
        image: img("photo-1625944230945-8418e2978c38", 600),
      },
      {
        name: "Mineral Water 500ml",
        category: "Cold Drinks",
        description: "Chilled bottled water.",
        price: 100,
        image: img("photo-1523362628745-0c100150b504", 600),
      },
    ],
  },
  {
    slug: "lahore-tikka-house",
    name: "Lahore Tikka House",
    ownerEmail: "owner@tikkahouse.pk",
    description:
      "Charcoal-grilled seekh kebab, malai boti and dum biryani cooked the old Lahore way, with family recipes since 1988.",
    city: "Lahore",
    area: "Johar Town",
    address: "Main Boulevard, Johar Town Block G, Lahore",
    phone: "04235901122",
    cuisine: "BBQ, Pakistani, Biryani",
    priceRange: "$$",
    image: img("photo-1529193591184-b1d58069ecdd"),
    coverImage: img("photo-1563379091339-03b21ab4a4f8", 1400),
    deliveryFee: 79,
    minOrder: 500,
    deliveryMinMinutes: 30,
    deliveryMaxMinutes: 50,
    openingTime: "12:00",
    closingTime: "01:30",
    categories: ["BBQ", "Pakistani Food", "Biryani", "Cold Drinks"],
    items: [
      {
        name: "Chicken Malai Boti",
        category: "BBQ",
        description: "Creamy marinated chicken boti grilled over charcoal. Served with mint chutney.",
        price: 950,
        image: img("photo-1599487488170-d11ec9c172f0", 600),
        isFeatured: true,
      },
      {
        name: "Beef Seekh Kebab (4 pcs)",
        category: "BBQ",
        description: "Hand-minced beef seekh, charred and juicy.",
        price: 780,
        image: img("photo-1529193591184-b1d58069ecdd", 600),
        isFeatured: true,
      },
      {
        name: "Chicken Dum Biryani",
        category: "Biryani",
        description: "Long grain basmati, saffron, chicken and fried onions. Served with raita.",
        price: 620,
        image: img("photo-1563379091339-03b21ab4a4f8", 600),
        isFeatured: true,
      },
      {
        name: "Mutton Karahi (Half)",
        category: "Pakistani Food",
        description: "Slow-cooked mutton in tomato and green chilli masala.",
        price: 2400,
        image: img("photo-1631452180519-c014fe946bc7", 600),
      },
      {
        name: "Butter Naan",
        category: "Pakistani Food",
        description: "Tandoor-baked naan brushed with butter.",
        price: 120,
        image: img("photo-1565557623262-b51c2513a641", 600),
      },
      {
        name: "Sweet Lassi",
        category: "Cold Drinks",
        description: "Traditional churned yoghurt drink, served chilled.",
        price: 250,
        image: img("photo-1571091718767-18b5b1457add", 600),
      },
    ],
  },
  {
    slug: "bun-intended-islamabad",
    name: "Bun Intended",
    ownerEmail: "owner@bunintended.pk",
    description:
      "Serious burgers and loaded sandwiches in F-7. Small menu, huge flavour, everything made in-house.",
    city: "Islamabad",
    area: "F-7 Markaz",
    address: "Shop 11, F-7 Markaz, Islamabad",
    phone: "0512654300",
    cuisine: "Burgers, Sandwiches",
    priceRange: "$$",
    image: img("photo-1550547660-d9450f859349"),
    coverImage: img("photo-1553979459-d2229ba7433b", 1400),
    deliveryFee: 110,
    minOrder: 450,
    deliveryMinMinutes: 25,
    deliveryMaxMinutes: 40,
    openingTime: "12:30",
    closingTime: "23:59",
    categories: ["Burgers", "Sandwiches", "Cold Drinks"],
    items: [
      {
        name: "Punjabi Smash Burger",
        category: "Burgers",
        description: "Beef smash, chilli garlic mayo, pickled onions and mint chutney.",
        price: 850,
        image: img("photo-1553979459-d2229ba7433b", 600),
        customizations: CUSTOM.burger,
        isFeatured: true,
      },
      {
        name: "Crispy Chicken Burger",
        category: "Burgers",
        description: "Buttermilk chicken fillet, lettuce, cheese and honey mustard.",
        price: 790,
        image: img("photo-1606755962773-d324e0a13086", 600),
        customizations: CUSTOM.burger,
      },
      {
        name: "Philly Cheesesteak",
        category: "Sandwiches",
        description: "Thin-sliced beef, caramelised onions, peppers and melted cheese.",
        price: 980,
        image: img("photo-1550547660-d9450f859349", 600),
        isFeatured: true,
      },
      {
        name: "Chicken Shawarma Roll",
        category: "Sandwiches",
        description: "Marinated chicken, pickles, garlic sauce in a warm pita.",
        price: 380,
        image: img("photo-1528735602780-2552fd46c7af", 600),
      },
      {
        name: "Iced Americano",
        category: "Cold Drinks",
        description: "Double shot espresso over ice.",
        price: 320,
        image: img("photo-1517701550927-30cf4ba1dba5", 600),
        customizations: CUSTOM.drink,
      },
    ],
  },
  {
    slug: "sweet-tooth-islamabad",
    name: "Sweet Tooth",
    ownerEmail: "owner@bunintended.pk",
    description:
      "Cakes, cheesecakes and desserts baked fresh every morning. Order whole cakes 24 hours in advance.",
    city: "Islamabad",
    area: "Blue Area",
    address: "Jinnah Avenue, Blue Area, Islamabad",
    phone: "0512876000",
    cuisine: "Desserts, Bakery, Cold Drinks",
    priceRange: "$$",
    image: img("photo-1551024506-0bccd828d307"),
    coverImage: img("photo-1578985545062-69928b1d9587", 1400),
    deliveryFee: 149,
    minOrder: 300,
    deliveryMinMinutes: 35,
    deliveryMaxMinutes: 55,
    openingTime: "11:00",
    closingTime: "23:00",
    categories: ["Desserts", "Cold Drinks"],
    items: [
      {
        name: "Molten Chocolate Cake",
        category: "Desserts",
        description: "Warm chocolate cake with a flowing centre, served with vanilla cream.",
        price: 550,
        image: img("photo-1606313564200-e75d5e30476c", 600),
        isFeatured: true,
      },
      {
        name: "New York Cheesecake Slice",
        category: "Desserts",
        description: "Dense baked cheesecake on a butter biscuit base.",
        price: 480,
        image: img("photo-1533134242443-d4fd215305ad", 600),
        isFeatured: true,
      },
      {
        name: "Lotus Biscoff Brownie",
        category: "Desserts",
        description: "Fudgy brownie topped with Biscoff spread and crushed biscuits.",
        price: 390,
        image: img("photo-1607920591413-4ec007e70023", 600),
      },
      {
        name: "Cold Brew Coffee",
        category: "Cold Drinks",
        description: "18-hour steeped cold brew, served over ice.",
        price: 350,
        image: img("photo-1517701550927-30cf4ba1dba5", 600),
        customizations: CUSTOM.drink,
      },
    ],
  },
];

async function seedUsers() {
  const byEmail = new Map();

  for (const entry of users) {
    const password = await hashPassword(entry.password);
    const user = await prisma.user.upsert({
      where: { email: entry.email },
      update: { name: entry.name, role: entry.role },
      create: {
        email: entry.email,
        name: entry.name,
        password,
        role: entry.role,
        phone: entry.phone,
      },
    });
    byEmail.set(entry.email, user);

    if (entry.role === "RESTAURANT_OWNER") {
      await prisma.restaurantOwner.upsert({
        where: { userId: user.id },
        update: { businessName: entry.businessName, status: "APPROVED" },
        create: {
          userId: user.id,
          businessName: entry.businessName,
          status: "APPROVED",
          contactPhone: user.phone,
        },
      });
    }
  }

  return byEmail;
}

async function seedRestaurant(definition, ownerProfiles, customerUsers) {
  const existing = await prisma.restaurant.findUnique({
    where: { slug: definition.slug },
    include: { _count: { select: { menuItems: true } } },
  });

  if (existing) {
    console.log(`  = ${definition.name} already exists, skipping`);
    return existing;
  }

  const owner = ownerProfiles.get(definition.ownerEmail);

  const restaurant = await prisma.restaurant.create({
    data: {
      ownerId: owner?.id,
      name: definition.name,
      slug: definition.slug,
      description: definition.description,
      image: definition.image,
      coverImage: definition.coverImage,
      address: definition.address,
      city: definition.city,
      area: definition.area,
      phone: definition.phone,
      cuisine: definition.cuisine,
      priceRange: definition.priceRange,
      deliveryFee: definition.deliveryFee,
      minOrder: definition.minOrder,
      deliveryMinMinutes: definition.deliveryMinMinutes,
      deliveryMaxMinutes: definition.deliveryMaxMinutes,
      openingTime: definition.openingTime,
      closingTime: definition.closingTime,
      isApproved: true,
      isActive: true,
    },
  });

  const categoryIds = new Map();
  let sortOrder = 0;
  for (const name of definition.categories) {
    const category = await prisma.menuCategory.create({
      data: { restaurantId: restaurant.id, name, sortOrder },
    });
    categoryIds.set(name, category.id);
    sortOrder += 1;
  }

  const createdItems = [];
  for (const item of definition.items) {
    const { customizations, category, ...rest } = item;
    const created = await prisma.menuItem.create({
      data: {
        ...rest,
        restaurantId: restaurant.id,
        categoryId: categoryIds.get(category),
        customizationGroups: customizations
          ? {
              create: customizations.map((group) => ({
                name: group.name,
                type: group.type,
                isRequired: group.isRequired,
                minSelect: group.minSelect,
                maxSelect: group.maxSelect,
                options: { create: group.options },
              })),
            }
          : undefined,
      },
    });
    createdItems.push(created);
  }

  // Delivered orders + reviews so ratings, order history and dashboards have data.
  const reviewSeeds = [
    { rating: 5, comment: "Absolutely worth it. Packaging was clean and the food arrived hot." },
    { rating: 4, comment: "Great taste and quick delivery. Portion could be a little bigger." },
  ];

  for (let index = 0; index < customerUsers.length; index += 1) {
    const customer = customerUsers[index];
    const reviewSeed = reviewSeeds[index % reviewSeeds.length];
    const orderNumber = `SEED-${definition.slug.slice(0, 8).toUpperCase()}-${index + 1}`;

    const existingOrder = await prisma.order.findUnique({ where: { orderNumber } });
    if (existingOrder) continue;

    const items = createdItems.slice(index, index + 2);
    if (items.length === 0) continue;

    const subtotal = items.reduce((sum, item) => sum + Number(item.price), 0);
    const total = Number((subtotal + definition.deliveryFee).toFixed(2));

    const address = await prisma.address.findFirst({ where: { userId: customer.id } });

    const order = await prisma.order.create({
      data: {
        orderNumber,
        userId: customer.id,
        restaurantId: restaurant.id,
        addressId: address?.id,
        status: "DELIVERED",
        subtotal,
        deliveryFee: definition.deliveryFee,
        discount: 0,
        total,
        customerName: customer.name,
        customerPhone: customer.phone || "03001234567",
        deliveryAddress: address?.line1 || "House 12, Street 4",
        city: definition.city,
        deliveryMethod: "STANDARD",
        estimatedMinutes: definition.deliveryMaxMinutes,
        placedAt: new Date(Date.now() - (index + 1) * 86400000),
        items: {
          create: items.map((item) => ({
            menuItemId: item.id,
            name: item.name,
            unitPrice: Number(item.price),
            quantity: 1,
            lineTotal: Number(item.price),
          })),
        },
        payment: {
          create: {
            method: "CASH_ON_DELIVERY",
            status: "PAID",
            amount: total,
            paidAt: new Date(),
          },
        },
        delivery: {
          create: {
            method: "STANDARD",
            fee: definition.deliveryFee,
            status: "DELIVERED",
            estimatedMinutes: definition.deliveryMaxMinutes,
            deliveredAt: new Date(),
          },
        },
        statusHistory: {
          create: [
            { status: "PENDING", note: "Order placed" },
            { status: "CONFIRMED", note: "Restaurant accepted the order" },
            { status: "PREPARING", note: "Kitchen started preparing" },
            { status: "READY", note: "Order ready for pickup" },
            { status: "OUT_FOR_DELIVERY", note: "Rider picked up the order" },
            { status: "DELIVERED", note: "Delivered to customer" },
          ],
        },
      },
    });

    // Composite unique keys with a NULL column cannot be used in an upsert,
    // so check for an existing restaurant-level review first.
    const existingReview = await prisma.review.findFirst({
      where: { userId: customer.id, restaurantId: restaurant.id, menuItemId: null },
      select: { id: true },
    });

    if (!existingReview) {
      await prisma.review.create({
        data: {
          userId: customer.id,
          restaurantId: restaurant.id,
          rating: reviewSeed.rating,
          comment: reviewSeed.comment,
          createdAt: order.placedAt,
        },
      });
    }
  }

  const aggregate = await prisma.review.aggregate({
    where: { restaurantId: restaurant.id, isHidden: false },
    _avg: { rating: true },
    _count: { _all: true },
  });

  await prisma.restaurant.update({
    where: { id: restaurant.id },
    data: {
      ratingAvg: aggregate._avg.rating ? Number(aggregate._avg.rating.toFixed(2)) : 0,
      ratingCount: aggregate._count._all,
    },
  });

  console.log(`  + ${definition.name} (${definition.items.length} items)`);
  return restaurant;
}

async function seedCoupons(restaurantsBySlug) {
  const coupons = [
    { code: "WELCOME10", type: "PERCENT", value: 10, minSubtotal: 500, maxDiscount: 400 },
    { code: "FLAT200", type: "FLAT", value: 200, minSubtotal: 1500 },
    {
      code: "ROMAPIZZA15",
      type: "PERCENT",
      value: 15,
      minSubtotal: 1000,
      maxDiscount: 500,
      restaurantId: restaurantsBySlug.get("roma-pizza-karachi")?.id,
    },
  ];

  for (const coupon of coupons) {
    await prisma.coupon.upsert({
      where: { code: coupon.code },
      update: {},
      create: { ...coupon, isActive: true },
    });
  }
}

async function seedAddresses(customers) {
  for (const customer of customers) {
    const count = await prisma.address.count({ where: { userId: customer.id } });
    if (count > 0) continue;

    await prisma.address.create({
      data: {
        userId: customer.id,
        label: "Home",
        line1: "House 24, Street 8, Gulberg III",
        city: "Lahore",
        area: "Gulberg III",
        phone: customer.phone,
        isDefault: true,
      },
    });

    await prisma.address.create({
      data: {
        userId: customer.id,
        label: "Office",
        line1: "3rd Floor, Arfa Software Technology Park, Ferozepur Road",
        city: "Lahore",
        area: "Ferozepur Road",
        phone: customer.phone,
        isDefault: false,
      },
    });
  }
}

async function main() {
  console.log("Seeding CRAVELY...");
  const byEmail = await seedUsers();

  const ownerProfiles = new Map();
  for (const entry of users.filter((user) => user.role === "RESTAURANT_OWNER")) {
    const user = byEmail.get(entry.email);
    const profile = await prisma.restaurantOwner.findUnique({ where: { userId: user.id } });
    if (profile) ownerProfiles.set(entry.email, profile);
  }

  const customers = [byEmail.get("customer@cravely.pk"), byEmail.get("ali@example.com")];
  await seedAddresses(customers);

  const restaurantsBySlug = new Map();
  for (const definition of restaurants) {
    // eslint-disable-next-line no-await-in-loop
    const restaurant = await seedRestaurant(definition, ownerProfiles, customers);
    restaurantsBySlug.set(definition.slug, restaurant);
  }

  await seedCoupons(restaurantsBySlug);

  const counts = {
    users: await prisma.user.count(),
    restaurants: await prisma.restaurant.count(),
    menuItems: await prisma.menuItem.count(),
    orders: await prisma.order.count(),
    reviews: await prisma.review.count(),
  };

  console.log("Seed complete:", counts);
  console.log("\nDemo accounts (change these on a real deployment):");
  console.log("  admin@cravely.pk / Admin@12345");
  console.log("  owner@burgerlab.pk / Owner@12345");
  console.log("  customer@cravely.pk / Customer@12345");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
