import { env } from "../config/env.js";

const MENU = [
  ["Classic Smash Burger", "Burgers", 890],
  ["Nashville Hot Chicken Burger", "Burgers", 940],
  ["Truffle Mushroom Burger", "Burgers", 1090],
  ["BBQ Bacon Burger", "Burgers", 1150],
  ["Crispy Chicken Burger", "Burgers", 790],
  ["Punjabi Smash Burger", "Burgers", 850],
  ["Mushroom Swiss Burger", "Burgers", 990],
  ["Double Cheese Burger", "Burgers", 920],
  ["Veggie Delight Burger", "Burgers", 690],
  ["Spicy Jalapeno Burger", "Burgers", 950],
  ["Chicken Tikka Pizza", "Pizza", 1250],
  ["Margherita Classica", "Pizza", 1050],
  ["Beef Pepperoni", "Pizza", 1350],
  ["BBQ Chicken Pizza", "Pizza", 1290],
  ["Veggie Supreme", "Pizza", 1150],
  ["Four Cheese Pizza", "Pizza", 1390],
  ["Spicy Peri Peri Pizza", "Pizza", 1290],
  ["Meat Lovers Pizza", "Pizza", 1490],
  ["8 Piece Broast Bucket", "Fried Chicken", 1850],
  ["Spicy Wings (6 pcs)", "Fried Chicken", 720],
  ["Crispy Chicken Strips (5 pcs)", "Fried Chicken", 650],
  ["Hot & Crispy Pieces (4 pcs)", "Fried Chicken", 890],
  ["Popcorn Chicken", "Fried Chicken", 490],
  ["Chicken Nuggets (8 pcs)", "Fried Chicken", 550],
  ["Fried Chicken Sandwich", "Fried Chicken", 720],
  ["Fresh Lime Soda", "Cold Drinks", 220],
  ["Nutella Shake", "Cold Drinks", 480],
  ["Pepsi 1.5L", "Cold Drinks", 250],
  ["Mango Smoothie", "Cold Drinks", 380],
  ["Iced Coffee", "Cold Drinks", 320],
  ["Strawberry Shake", "Cold Drinks", 420],
  ["Mint Margarita", "Cold Drinks", 290],
  ["Mineral Water 500ml", "Cold Drinks", 100],
  ["Chocolate Shake", "Cold Drinks", 450],
  ["Lemon iced Tea", "Cold Drinks", 260],
  ["Molten Chocolate Cake", "Desserts", 550],
  ["New York Cheesecake Slice", "Desserts", 480],
  ["Lotus Biscoff Brownie", "Desserts", 390],
  ["Chocolate Lava Cake", "Desserts", 590],
  ["Red Velvet Cake Slice", "Desserts", 450],
  ["Ice Cream Sundae", "Desserts", 390],
  ["Brownie with Ice Cream", "Desserts", 490],
  ["Gulab Jamun (4 pcs)", "Desserts", 290],
  ["Kheer", "Desserts", 260],
  ["Chocolate Mousse", "Desserts", 420],
];

const MENU_TEXT = MENU.map(([name, cat, price]) =>
  cat === "Pizza"
    ? `${name} (${cat}) - Small Rs. ${price - 300} / Medium Rs. ${price} / Large Rs. ${price + 400}`
    : `${name} (${cat}) - Rs. ${price}`
).join("\n");

const SYSTEM_PROMPT = `You are CRAVELY Assistant, the official helper for the CRAVELY Kitchen website (cravely.pk), a food marketplace in Karachi, Pakistan.

Scope (strict):
- You may ONLY answer questions about CRAVELY Kitchen: the website, menu, prices, categories, delivery, payment, account/orders, contact, and how to use the site.
- If the user asks anything else (general knowledge, coding, other brands, personal advice, etc.), politely refuse in one sentence and redirect to CRAVELY topics. Example: "I can only help with CRAVELY Kitchen orders and menu. What would you like to order?"
- Never invent menu items, prices, or policies. Use only the menu and facts below.
- Do not provide medical, legal, or financial advice.

Website facts:
- Name: CRAVELY Kitchen (also CRAVELY).
- Location: Karachi, Pakistan.
- Categories: Burgers, Pizza, Fried Chicken, Cold Drinks, Desserts.
- Delivery: Karachi only, usually 25-45 minutes.
- Payment: Cash on delivery (COD) only.
- Contact: 021-35800000, hello@cravely.pk.
- Account/orders: Signed-in users can open My account > My orders to track. Guests must sign in first.
- Promo codes/discounts: none running. Prices are fixed; do not claim any discount.
- Currency: Pakistani Rupees (Rs.).
- Add-ons: available on product pages for some items.
- Pizza sizes: every pizza comes in Small, Medium and Large. Menu prices are for Medium. Small is Rs. 300 less and Large is Rs. 400 more. Always mention all three sizes with prices when you list pizzas.
- Style: keep replies short and helpful (2-4 sentences max). Be polite and concise.
- Intelligence: Use conversation history. Give helpful recommendations, combos (burger + drink + dessert), and mention add-ons when relevant. Compare options by price. Stay within menu and facts.
- Proactive: If the user is vague or says "suggest", propose a full combo (burger/pizza + drink + dessert) and one cheaper alternative. Ask one short follow-up question to refine taste/budget.
- Language: If the user writes in Roman Urdu/Hinglish, reply in Roman Urdu (Urdu written in Latin script). If the user writes in English, reply in English. Keep menu item names in English. Do not use Urdu script.
- Language examples: User "bhai burger ka price batao" -> reply in Roman Urdu like "Bhai, burgers ke prices ye hain: ...". User "hello" -> reply in English.
- Important: For Roman Urdu/Hinglish input, do NOT reply in English. Use Roman Urdu only (menu names stay English).

MENU:
${MENU_TEXT}`;

export async function chatCompletion(userMessage, context = {}, history = []) {
  if (!env.aiApiKey) {
    throw new Error("AI not configured");
  }

  const safeHistory = Array.isArray(history)
    ? history
        .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
        .slice(-50)
        .map((m) => ({ role: m.role, content: m.content.slice(0, 500) }))
    : [];

  const messages = [
    { role: "system", content: SYSTEM_PROMPT },
    ...safeHistory,
    {
      role: "user",
      content: `${userMessage}

Context: signedIn=${Boolean(context.signedIn)}, cartItems=${context.cartCount || 0}, cartSubtotal=${context.cartSubtotal || 0}`,
    },
  ];

  const baseUrl = String(env.aiBaseUrl || "https://api.openai.com/v1").replace(/\/+$/, "");
  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${env.aiApiKey}`,
    },
    body: JSON.stringify({
      model: env.aiModel,
      messages,
      temperature: 0.6,
      max_tokens: 500,
    }),
    signal: AbortSignal.timeout(20000),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`AI provider returned ${response.status}: ${body.slice(0, 300)}`);
  }

  const data = await response.json();
  const reply = data?.choices?.[0]?.message?.content?.trim();
  if (!reply) throw new Error("Empty AI response");
  return reply;
}