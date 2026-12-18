import { MENU_ITEMS, POPULAR_ITEMS, money } from "./format.js";

const STOP_WORDS = new Set(
  (
    "a an the i im i'm me my mine we us our you your yours is are am was were be been being " +
    "to for of in on at with and or but if then than please pls can could would should do does did done " +
    "want wanna need like love some any something anything show tell give find get have has had it this that these those " +
    "from about menu food eat eating hungry craving crave order ordering info details more best top good great nice " +
    "recommend recommendation recommendations suggest suggestion suggestions popular featured favourite favorite favourites favorites " +
    "signature must try price prices cost how much what which where when who why also just only really very too " +
    "sasta sasti cheap cheapest affordable budget under below less within upto up max around " +
    "rs pkr rupee rupees " +
    "spicy spice teekha tikha chilli chili veg veggie vegetarian vegan " +
    "bhai bro yaar ji popular bestseller bestsellers featured recommend recommended recommendation recommendations suggest suggestion suggestions favourite favorite favourites favorites signature picks pick must try options option items item something anything best top good great nice"
  ).split(/\s+/)
);

const GREETING_RE =
  /^(hi|hii+|hello|hey+|salam|salaam|assalam|assalamualaikum|assalam o alaikum|aoa|hola|good (morning|afternoon|evening|night))(\s+(there|ji|bhai|bro|friend|dost|cravely))?$/;

const THANKS_RE =
  /^(thanks|thank you|thanks a lot|thanks so much|thx|shukriya|great|awesome|perfect|nice|ok|okay|done|cool)(\s+(a lot|so much|bhai|bro|yaar|ji))?$/;

const CHECKOUT_RE =
  /\b(cart|checkout|check out|place (an |my |a )?order|how (do|can|to) (i )?(order|place|buy)|how to order|order kaise|order karna|start (an )?order|buy (food|something)|where.*checkout)\b/;

const TRACK_RE = /\b(track|tracking|order status|mera order|my order|order kahan|where is my order|where's my order|order track)\b/;

const PAYMENT_RE =
  /\b(payment|pay|paying|cash on delivery|cod|cash|card|credit|debit|easypaisa|jazzcash|bank transfer|online payment)\b/;

const DELIVERY_RE =
  /\b(deliver|delivery|delivers|shipping|how long|how much time|how many minutes|eta|time to deliver|timing|timings|hours|open|opening|closed|closing|what time|kitni der|kitni dair|kitne time|kitne minute)\b/;

const CONTACT_RE =
  /\b(contact|phone|call|email|e-mail|address|location|located|where are you|where is cravely|branch|branches|karachi)\b/;

const OFFERS_RE = /\b(offer|offers|deal|deals|discount|discounts|promo|promo code|coupon|voucher|sale)\b/;

const HELP_RE =
  /\b(who are you|what are you|your name|what can you do|how can you help|^help$|help me$|what is cravely|about cravely)\b/;
const SUGGEST_RE = /(suggest|surprise|recommend|kya khana|kya khayen|kuch batao|kuch suggest|combo|meal|khana batao)/;


const BROWSE_RE =
  /\b(menu|full menu|categories|category|what do you (have|sell|serve|offer)|what food|food items|what can i (eat|order))\b/;

const POPULAR_RE =
  /\b(popular|bestsellers?|best ?sellers?|featured|recommend(ed|ation|ations)?|suggest(ion|ions)?|favourite|favorite|favourites|favorites|top picks?|signature|must try|best)\b/;

const SPICY_RE = /\b(spicy|teekha|tikha|chilli|chili|peri peri|peri)\b/;

const VEG_RE = /\b(veg|veggie|vegetarian|vegan|without meat|no meat)\b/;

const CATEGORY_META = [
  {
    category: "Burgers",
    test: /\b(burgers?|buns?|smash)\b/,
    drop: ["burger", "burgers", "bun", "buns", "smash"],
  },
  {
    category: "Pizza",
    test: /\bpizzas?\b/,
    drop: ["pizza", "pizzas"],
  },
  {
    category: "Fried Chicken",
    test: /\b(fried chicken|chicken|wings?|broast|nuggets?|strips?)\b/,
    drop: ["fried", "chicken", "wing", "wings", "broast", "nugget", "nuggets", "strip", "strips"],
  },
  {
    category: "Cold Drinks",
    test:
      /\b(cold drinks?|drinks?|shakes?|sodas?|pepsi|cola|water|smoothies?|smoothie|margaritas?|iced tea|coffee)\b/,
    drop: [
      "cold",
      "drink",
      "drinks",
      "shake",
      "shakes",
      "soda",
      "sodas",
      "pepsi",
      "cola",
      "water",
      "smoothie",
      "smoothies",
      "margarita",
      "margaritas",
      "iced",
      "tea",
      "coffee",
    ],
  },
  {
    category: "Desserts",
    test:
      /\b(desserts?|cakes?|brownies?|brownie|ice cream|sundaes?|sweets?|meetha|gulab jamun|kheer|mousse|cheesecakes?)\b/,
    drop: [
      "dessert",
      "desserts",
      "cake",
      "cakes",
      "brownie",
      "brownies",
      "ice",
      "cream",
      "sundae",
      "sundaes",
      "sweet",
      "sweets",
      "meetha",
      "gulab",
      "jamun",
      "kheer",
      "mousse",
      "cheesecake",
      "cheesecakes",
    ],
  },
];

const MEAT_RE = /\b(chicken|beef|bacon|pepperoni|sausage|mutton|fish|prawn|pork|meat)\b/;
const SPICY_ITEM_RE = /spicy|hot|chilli|chili|jalape|peri|nashville|chipotle|teekha/;

const CHIPS = {
  greeting: ["Popular picks", "Delivery info"],
  menu: ["Burgers", "Pizza", "Spicy food", "Delivery info"],
  category: ["Popular picks", "Under Rs. 500", "Cold Drinks", "Delivery info"],
  spicy: ["Popular picks", "Cold Drinks", "Burgers", "Delivery info"],
  budget: ["Burgers", "Pizza", "Desserts", "Popular picks"],
  veg: ["Pizza", "Desserts", "Cold Drinks", "Under Rs. 500"],
  help: ["Popular picks", "Track my order", "Delivery info", "Contact info"],
  checkout: ["Track my order", "Delivery info", "Payment info"],
  support: ["Track my order", "Contact info", "Delivery info", "Popular picks"],
};

function normalize(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(value) {
  return normalize(value).split(" ").filter(Boolean);
}

function searchText(item) {
  return normalize(`${item.name} ${item.description} ${item.category}`);
}

function isVegItem(item) {
  if (item.category === "Cold Drinks" || item.category === "Desserts") return true;
  const description = normalize(item.description);
  return /\b(veggie|vegetarian|margherita)\b/.test(normalize(item.name)) && !MEAT_RE.test(description);
}

function isSpicyItem(item) {
  return SPICY_ITEM_RE.test(searchText(item));
}

function parseBudget(q) {
  const patterns = [
    /(?:under|below|less than|within|upto|up to|max|budget|around|for)\s*(?:rs\.?|pkr|rupees?)?\s*(\d{2,5})\b/,
    /\b(\d{2,5})\s*(?:rs|pkr|rupees?)?\s*(?:se kam|se niche|ke andar|budget|max|or less|mein|me)\b/,
    /\b(?:rs\.?|pkr|rupees?)\s*(\d{2,5})\s*(?:ka|ki|ke|me|mein|budget|tak)\b/,
  ];
  for (const re of patterns) {
    const match = q.match(re);
    if (match) {
      const value = Number(match[1]);
      if (Number.isFinite(value) && value >= 50) return value;
    }
  }
  if (/\b(budget|cheap|cheapest|affordable|sasta|sasti|low price|low budget)\b/.test(q)) {
    return 500;
  }
  return null;
}

function scoreItem(item, tokens) {
  const name = normalize(item.name);
  const text = searchText(item);
  let score = 0;
  for (const rawToken of tokens) {
    if (rawToken.length < 3) continue;
    let hitName = false;
    let hitText = false;

    if (/^(spicy|spice|teekha|tikha|chilli|chili|hot)$/.test(rawToken)) {
      hitName = /spicy|hot|chilli|chili|jalape|peri|nashville|chipotle/.test(name);
      hitText = SPICY_ITEM_RE.test(text);
    } else if (/^(cheese|cheesy)$/.test(rawToken)) {
      hitName = /cheese|cheddar|swiss/.test(name);
      hitText = /cheese|cheddar|mozzarella|swiss|parmesan|gorgonzola/.test(text);
    } else if (/^(sweet|meetha|dessert)$/.test(rawToken)) {
      hitText = /cake|brownie|shake|sundae|gulab|kheer|mousse|cheesecake|chocolate|cookie/.test(text);
    } else {
      const stem =
        rawToken.length > 3 && rawToken.endsWith("s") ? rawToken.slice(0, -1) : rawToken;
      const variants = stem !== rawToken && stem.length >= 3 ? [rawToken, stem] : [rawToken];
      hitName = variants.some((variant) => name.includes(variant));
      hitText = hitName || variants.some((variant) => text.includes(variant));
    }

    if (hitName) score += 3;
    else if (hitText) score += 1;
  }
  return score;
}

function rankItems(list, tokens) {
  return list
    .map((item) => ({ item, score: scoreItem(item, tokens) }))
    .filter((entry) => entry.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score || Number(!!b.item.featured) - Number(!!a.item.featured)
    )
    .map((entry) => entry.item);
}

function sortFeaturedFirst(list) {
  return [...list].sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
}


export function decideReply(raw, context = {}) {
  const q = normalize(raw);
  const rawTokens = tokenize(raw);
  const signedIn = Boolean(context.signedIn);
  const cartCount = Number(context.cartCount || 0);
  const userName = context.userName ? String(context.userName).trim().split(/\s+/)[0] : "";

  if (!q) {
    return {
      text: "Hamare menu, prices, delivery ya order ke baare mein poochho.",
      chips: CHIPS.greeting,
    };
  }

  if (GREETING_RE.test(q)) {
    return {
      text: userName
        ? `Hi ${userName}! Kya khana hai aaj?`
        : "Hi! Kya khana hai aaj?",
      chips: CHIPS.greeting,
    };
  }

  if (THANKS_RE.test(q)) {
    return {
      text: "Khush raho! Aur kuch help chahiye?",
      chips: ["Popular picks", "Track my order", "Delivery info", "Contact info"],
    };
  }

  if (/\b(order|cart|checkout)\b/.test(q) && CHECKOUT_RE.test(q)) {
    const text = cartCount
      ? `Tumhare cart mein ${cartCount} item${cartCount === 1 ? "" : "s"} (${money(
          context.cartSubtotal || 0
        )}). Cart kholo aur checkout par jao order place karne ke liye. Payment sirf cash on delivery hai.`
      : "Order karna easy hai: items cart mein add karo, cart kholo aur checkout par jao. Payment sirf cash on delivery hai. Abhi cart khali hai.";
    return {
      text,
      actions: cartCount
        ? [{ label: "Open cart", action: "cart" }]
        : [{ label: "Browse menu", action: "menu" }],
      chips: CHIPS.checkout,
    };
  }

  if (TRACK_RE.test(q)) {
    return signedIn
      ? {
          text: "My account kholo, phir My orders par jao har order ka status aur delivery updates dekhne ke liye.",
          actions: [{ label: "My orders", to: "/account" }],
          chips: CHIPS.support,
        }
      : {
          text: "Sign in karo, phir My account > My orders kholo apna order status aur delivery updates dekhne ke liye.",
          actions: [
            { label: "Sign in", to: "/login?next=%2Faccount" },
            { label: "My orders", to: "/account" },
          ],
          chips: CHIPS.support,
        };
  }

  if (PAYMENT_RE.test(q)) {
    return {
      text: "Payment sirf cash on delivery (COD) hai. Rider aaye to pay karo.",
      chips: ["Delivery info", "How do I place an order?", "Popular picks"],
    };
  }

  if (DELIVERY_RE.test(q)) {
    const asksHours = /\b(hours|open|opening|closed|closing|what time|timing|timings)\b/.test(q);
    return {
      text: asksHours
        ? "Exact opening hours yahan listed nahi hain. Confirm karne ke liye 021-35800000 call karo, ya Contact Us page use karo. Hum sirf Karachi mein deliver karte hain, usually 25-45 minutes."
        : "Hum sirf Karachi mein deliver karte hain. Delivery usually 25-45 minutes leti hai, aur payment cash on delivery hai. Delivery fee checkout par confirm hoti hai.",
      actions: asksHours ? [{ label: "Contact us", to: "/contact" }] : undefined,
      chips: asksHours ? CHIPS.support : ["Track my order", "Payment info", "Popular picks"],
    };
  }

  if (CONTACT_RE.test(q)) {
    return {
      text: "CRAVELY Kitchen Karachi, Pakistan mein hai. Call karo 021-35800000 ya email karo hello@cravely.pk. Branches sirf Karachi mein hain.",
      actions: [
        { label: "Call now", href: "tel:+922135800000" },
        { label: "Contact us", to: "/contact" },
      ],
      chips: CHIPS.support,
    };
  }

  if (OFFERS_RE.test(q)) {
    const valuePicks = [...POPULAR_ITEMS].sort((a, b) => a.price - b.price).slice(0, 4);
    return {
      text: "Sorry bhai, hamare prices fixed hain, koi discount ya promo code nahi chalta. But ye great value picks hain:",
      items: valuePicks,
      chips: CHIPS.budget,
    };
  }

  if (HELP_RE.test(q)) {
    return {
      text: "Main CRAVELY Assistant hoon, tumhara guide CRAVELY Kitchen ke liye. Main menu se dishes recommend kar sakta hoon, prices bata sakta hoon, cart tak le ja sakta hoon aur delivery/payment sawal ka jawab de sakta hoon.",
      chips: CHIPS.help,
    };
  }

  const suggestItems = [
    MENU_ITEMS.find((i) => i.category === "Burgers" && i.featured) ||
      MENU_ITEMS.find((i) => i.category === "Burgers"),
    MENU_ITEMS.find((i) => i.category === "Cold Drinks"),
    MENU_ITEMS.find((i) => i.category === "Desserts" && i.featured) ||
      MENU_ITEMS.find((i) => i.category === "Desserts"),
  ].filter(Boolean);

  if (SUGGEST_RE.test(q)) {
    return {
      text: "Bhai, ye combo try karo (burger + drink + dessert):",
      items: suggestItems,
      chips: CHIPS.menu,
    };
  }

  const categoryMeta = CATEGORY_META.find((meta) => meta.test.test(q)) || null;
  const budget = parseBudget(q);
  const wantsSpicy = SPICY_RE.test(q);
  const wantsVeg = VEG_RE.test(q);
  const wantsPopular = POPULAR_RE.test(q);

  const dropWords = new Set(categoryMeta ? categoryMeta.drop : []);
  const tokens = rawTokens.filter(
    (token) =>
      !STOP_WORDS.has(token) &&
      !dropWords.has(token) &&
      !/^\d+$/.test(token)
  );

  if (BROWSE_RE.test(q) && !categoryMeta && budget === null && !wantsSpicy && !wantsVeg) {
    const picks = sortFeaturedFirst(POPULAR_ITEMS).slice(0, 4);
    return {
      text: `Hum ${MENU_ITEMS.length} items serve karte hain 5 categories mein: Burgers, Pizza, Fried Chicken, Cold Drinks aur Desserts. Har pizza Small, Medium aur Large size mein milta hai. Shuru karne ke liye popular picks:`,
      items: picks,
      chips: CHIPS.menu,
    };
  }

  const applyFilters = (list) => {
    let out = list;
    if (wantsVeg) out = out.filter(isVegItem);
    if (wantsSpicy) out = out.filter(isSpicyItem);
    if (budget !== null) out = out.filter((item) => item.price <= budget);
    return out;
  };

  const basePool = categoryMeta
    ? MENU_ITEMS.filter((item) => item.category === categoryMeta.category)
    : MENU_ITEMS;

  let results = [];
  let usedTokens = false;

  if (tokens.length) {
    results = rankItems(applyFilters(basePool), tokens);
    if (!results.length && categoryMeta) {
      results = rankItems(applyFilters(MENU_ITEMS), tokens);
    }
    usedTokens = results.length > 0;
  }

  let usedFallbackPool = false;
  if (!usedTokens) {
    let pool = applyFilters(basePool);
    if (wantsVeg && !categoryMeta) {
      pool = pool.filter((item) => item.category === "Burgers" || item.category === "Pizza");
    }
    if (!pool.length && budget !== null) {
      usedFallbackPool = true;
      pool = [...MENU_ITEMS]
        .sort((a, b) => a.price - b.price)
        .slice(0, 4);
    }
    if (!pool.length && tokens.length) {
      usedFallbackPool = true;
      pool = categoryMeta ? basePool : MENU_ITEMS;
    }
    results = sortFeaturedFirst(pool);
  }

  if (!usedTokens) {
    const hadSignal =
      Boolean(categoryMeta) || budget !== null || wantsSpicy || wantsVeg || wantsPopular;
    if (!hadSignal) {
      return {
        text: "Koi specific dish nahi batai, to ye popular combo try karo:",
        items: suggestItems,
        chips: CHIPS.menu,
      };
    }
  }

  const shown = results.slice(0, usedTokens && results.length === 1 ? 1 : 4);

  let text;
  if (usedTokens) {
    text =
      shown.length === 1
        ? "Ye match mila tumhare liye:"
        : "Hamare menu mein ye mila:";
  } else if (wantsVeg && !categoryMeta) {
    text = "Ye vegetarian-friendly picks hain. Drinks aur desserts meat-free bhi hain." ;
  } else if (wantsSpicy && !categoryMeta) {
    text = "Spicy chahiye? Inme real heat hai:";
  } else if (budget !== null && usedFallbackPool) {
    text = `Abhi ${money(budget)} mein kuch nahi aata, but ye hamare sabse affordable picks hain:`;
  } else if (budget !== null) {
    text = categoryMeta
      ? `${categoryMeta.category} ke picks under ${money(budget)}:`
      : `Tasty picks under ${money(budget)}:`;
  } else if (wantsVeg && categoryMeta) {
    text = `Vegetarian-friendly ${categoryMeta.category} picks:`;
  } else if (wantsSpicy && categoryMeta) {
    text = `Menu se spicy ${categoryMeta.category} picks:`;
  } else if (categoryMeta) {
    text = `Menu se ${categoryMeta.category} picks:`;
  } else if (wantsPopular) {
    text = "Abhi crowd favourites:";
  } else {
    text = "Shuru karne ke liye popular picks:";
  }

  if (shown.some((i) => i.category === "Pizza")) {
    text = `${text} Pizza Small, Medium aur Large size mein milta hai.`;
  }

  let chips = CHIPS.menu;
  if (categoryMeta) chips = CHIPS.category;
  if (wantsSpicy) chips = CHIPS.spicy;
  if (budget !== null) chips = CHIPS.budget;
  if (wantsVeg) chips = CHIPS.veg;

  return { text, items: shown, chips };
}

export { CHIPS, OFFERS_RE };
