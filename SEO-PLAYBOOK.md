# CRAVELY SEO Playbook

Built from the 84-lesson course "Full SEO Course and Tutorial in Hindi" (Umar Tazkeer,
Class Central Classroom). Each lesson is listed with the rule that applies to CRAVELY.

## What is already implemented in the code

| Course topic | Where it lives in CRAVELY |
| --- | --- |
| Title tags, meta description | `frontend/src/lib/seo.js` (`useSeo`), one unique title and description per page |
| Canonical URLs | `useSeo` sets one canonical per route; product, blog, about, contact, privacy, restaurant |
| Robots meta | `useSeo` (`index, follow, max-image-preview:large`; `noindex` on private and 404 pages) |
| X-Robots-Tag | `frontend/vercel.json` sends `noindex, nofollow` for `/admin`, `/owner`, `/account`, `/checkout`, `/order`, `/login`, `/register` |
| robots.txt | `frontend/public/robots.txt` blocks private routes and points to the sitemap |
| Dynamic sitemap | `frontend/api/sitemap.js` (rewritten at `/sitemap.xml`) lists products, blog posts and images |
| Schema markup | `frontend/index.html` (Restaurant, LocalBusiness, WebSite) and page-level JSON-LD (Product, Offer, BreadcrumbList, Article, FAQPage, CollectionPage, ItemList, ContactPage, WebPage) |
| SEO-friendly URLs | `/product/b1`, `/blog/best-burger-karachi`, `/restaurant/cravely-kitchen` |
| H1 and heading order | One H1 per page, section H2/H3 in the pages |
| Image alt text | Every product, blog and category image has descriptive alt text |
| Internal links | Home to products, product to related items, blog to menu and related posts, footer links |
| Mobile friendly | Responsive layout, viewport meta, tested at 390x844 and 1440x900 |
| 301 redirects / canonical | SPA uses one canonical URL per page; add 301 rules in `vercel.json` when a URL changes |
| Sitemap in Search Console | Google site verification meta is in `index.html` |

## Keyword map (lesson 77: keyword research)

Keywords were chosen from what people in Karachi actually search: foodpanda, Mangao and local
restaurant menus show that "food delivery Karachi", "burger delivery", "pizza delivery", "broast",
"zinger burger", "chicken tikka pizza", "cash on delivery" and "best burger in Karachi" are used
again and again. Every keyword below also matches a dish CRAVELY really sells. There is no biryani,
BBQ or karahi keyword because CRAVELY does not sell those dishes.

| Page | Main keyword | Supporting keywords | Where it is used |
| --- | --- | --- | --- |
| Home `/` | food delivery in Karachi | order food online Karachi, burgers, pizza, fried chicken, cash on delivery | title tag, meta description, Restaurant schema (Home.jsx page body is not changed) |
| Product `/product/:id` | dish name + order online in Karachi | smash burger, chicken tikka pizza, broast bucket, spicy wings, chocolate lava cake | title tag, meta description, H1, Product schema |
| Restaurant `/restaurant/cravely-kitchen` | CRAVELY Kitchen food delivery Karachi | restaurant in Karachi, cash on delivery | title tag, meta description, H1, Restaurant schema |
| Blog `/blog` | Karachi food blog | burgers, pizza, broast guides, family meal ideas, cash on delivery | title tag, meta description, H1, first paragraph |
| Blog post `/blog/:slug` | long-tail guide from the slug | best burger in Karachi, cash on delivery food ordering, pizza vs fried chicken | metaTitle and metaDescription set in admin, H1, Article schema |
| About `/about` | about CRAVELY Kitchen | order food online, delivery across Karachi, cash on delivery | title tag, meta description, FAQ question, FAQPage schema |
| Contact `/contact` | food delivery contact Karachi | phone number, email, message | title tag, meta description, ContactPage schema |
| Privacy `/privacy` | privacy policy | - | title tag (not a search target) |

Keyword rules followed (lessons 7, 9, 11, 17, 31, 71):

- One main keyword per page. Two or three close supporting words are used only where they read normally.
- The main keyword sits in the title tag (near the front), once in the meta description, once in the H1
  and once in the first paragraph. It is not repeated in a list.
- No hidden text, no keyword stuffing, no city pages for places CRAVELY does not deliver to.
- No "best" or "cheap" claim unless a real guide or real price supports it.
- "Broast" is used on the blog and restaurant text because Karachi customers search "broast" for
  pressure-fried chicken, and CRAVELY sells an 8 Piece Broast Bucket.
- Product page titles stay as the dish name so the page title looks clean, not spammed.

Next keyword targets (owner action):

1. When the blog grows, publish guides for "best burger in Karachi", "cash on delivery food ordering in Karachi"
   and "chicken tikka pizza vs pepperoni" and link each guide to two product pages.
2. In the admin blog editor, check that every post has its own metaTitle and metaDescription with its keyword.
3. If the menu grows, add a real category page for Burgers, Pizza and Fried Chicken (lesson 78) instead of
   repeating category keywords on the home page.
4. If the Crispy Chicken Burger is the same as a zinger, use the word "zinger" in that product description
   only when it is true.

## 84-lesson map and CRAVELY action

### Module 1: SEO basics (1-12)
1. Introduction: SEO brings free Google traffic. Goal: rank CRAVELY for Karachi food searches.
2. Introduction to SEO: on-page, off-page and technical work together.
3. On-page SEO: title, description, headings, content, images, internal links.
4. Working of a search engine: crawl, index, rank. Keep pages crawlable and fast.
5. Adding a website to Search Console: verify `https://cravely1.vercel.app`.
6. Important Google algorithms: Helpful Content, Panda, Penguin, Core Web Vitals. Publish real, useful food content.
7. How to do on-page SEO: one page for one main keyword.
8. Search Console vs Analytics: Search Console shows queries and indexing; Analytics shows behaviour.
9. Title tag: 50-60 characters, main keyword first, brand last. Done in `useSeo`.
10. Time to rank: weeks to months for a new site. Keep publishing.
11. Meta description: 140-160 characters, benefit plus call to action. Done per page.
12. Title and description practice: every page has a unique title and description.

### Module 2: Technical SEO (13-30)
13. Technical SEO: clean crawl, index and speed.
14. Indexing vs caching: get pages indexed; caching is speed.
15. SEO-friendly URLs: short, readable, keyword-based slugs.
16. H1 tag: one H1 per page that matches search intent.
17. Multiple keywords per page: one main keyword plus close variants.
18. Mobile friendliness: responsive layout and fast mobile load.
19. Sitemap types: XML sitemap for pages, images and posts.
20. Create sitemap: dynamic `/sitemap.xml` function plus Vercel rewrite.
21. Robots.txt: allow public pages, block admin, account, checkout and auth routes.
22. Alt text: describe the image and include the dish name.
23. Search intent: informational blog posts and transactional product pages are separate.
24. Single-page website ranking: CRAVELY has real routes for each dish and post, better than one page.
25. Canonical issue: one canonical tag per page in `useSeo`.
26. Redirection 301/302: use permanent redirects in `vercel.json` when URLs change.
27. Image SEO: descriptive file names, alt text, compressed images, lazy loading.
28. SERP features: FAQ rich results (About), product rich results, blog snippets.
29. Schema markup: JSON-LD added per page.
30. Product schema: `Product` plus `Offer` on every product page with price in PKR.

### Module 3: Crawl, Console and reports (31-48)
31. Old techniques that no longer work: no keyword stuffing, no hidden text, no spam links.
32. Internal links: product-to-related, blog-to-menu, breadcrumb links.
33. Crawl budget: keep private pages out of the sitemap and blocked in robots.txt.
34. Naked links: keep link text descriptive (for example "Chicken Tikka Pizza", not "click here").
35. Google Search Console overview: verify the site, submit the sitemap.
36. Domain vs URL prefix property: add both `https://cravely1.vercel.app` and the domain property.
37. URL prefix verification: HTML meta tag method.
38. DNS verification: use when the custom domain is connected.
39. Giving access: add team members as users in Search Console.
40. Indexing report: check which pages are indexed and why others are not.
41. URL inspection: inspect `/`, `/blog` and one product URL.
42. Performance report: track queries, clicks, impressions and position.
43. Temporary URL removal: hide a wrong URL for 6 months when needed.
44. URL parameters: avoid duplicate content from tracking parameters.
45. Enhancement reports: check Product, FAQ and Breadcrumb items for errors after deploy.
46. Manual actions and security: keep the site clean; fix any manual action at once.
47. Backlinks report: watch who links to CRAVELY.
48. Crawl stats: check crawl requests and response codes.

### Module 4: Off-page SEO and backlinks (49-75)
49. DA and PA: third-party scores; do not chase them blindly.
50. Spam score: avoid low-quality link farms.
51. Backlinks: quality links from relevant Karachi food and business sites.
52. Dofollow vs nofollow: build dofollow editorial links; nofollow still sends visitors.
53. Types of backlinks: mix editorial, local, social and resource links.
54. Guest blogging: write food guides for Karachi blogs with a link to CRAVELY.
55. Article submission: submit food articles to real directories only.
56. Social bookmarking: share blog posts on social sites.
57. Directory submission: list CRAVELY in real Karachi business directories.
58. Infographic submission: make a simple Karachi food price or calorie infographic.
59. Image backlinks: share dish photos with credit to CRAVELY.
60. Classified backlinks: low value; use only if relevant.
61. Profile backlinks: complete profiles on food and business sites.
62. Broken link strategy: find dead food links and suggest CRAVELY content.
63. PPT/PDF submission: share a menu or food guide PDF.
64. PBN: avoid private blog networks; they are risky.
65. Tier link building: no spam tiers; keep quality.
66. PR links: send news about new menu items to local media.
67. Link reclamation: claim mentions of CRAVELY that have no link.
68. Link roundup: ask food roundup posts to include CRAVELY.
69. HARO: answer journalist queries about food in Karachi.
70. Resource link building: add CRAVELY guides to food resource pages.
71. Keyword cannibalization: one page per keyword. Product pages target dish names; blog targets questions.
72. Dwell time and bounce rate: helpful content, fast pages and clear next steps.
73. Sandbox effect: new sites take time; keep publishing monthly.
74. KGR (Keyword Golden Ratio): target low-competition long-tail food questions.
75. X-Robots-Tag: noindex header added for private routes in `vercel.json`.

### Module 5: E-commerce SEO (76-84)
76. E-commerce vs blog SEO: product pages sell, blog posts answer questions and link to products.
77. Keyword research basics: dish names, "best ... in Karachi", "order ... online", "cash on delivery".
78. Category page SEO: category keywords are covered on the home page sections and blog guides; add a real category page when a category grows.
79. Category schema: ItemList is used on the blog list and available for category pages.
80. Product page SEO: unique title, description, H1, image alt, price, related items.
81. ItemList schema: blog listing uses `ItemList`.
82. Product schema on product pages: `Product` with `Offer`, `price`, `priceCurrency`, `availability`.
83. Robots.txt for e-commerce: blocks checkout, cart, account, order, login and admin.
84. E-commerce sitemap: product URLs, blog URLs and image sitemap entries.

## Manual work the owner must do (cannot be done in code)

1. Search Console: open the verified property, submit `/sitemap.xml`, inspect home, blog and one product URL, ask Google to index.
2. Enhancement reports: run the Rich Results Test on `/product/b1`, `/blog`, `/about` and one blog post.
3. Backlinks: complete Google Business Profile for CRAVELY Kitchen with a link to the site; list it in real Karachi directories; post blog guides on social pages.
4. Content plan: publish one helpful Karachi food guide each week, each linking to two product pages.
5. Reviews: collect real customer reviews; after 5 or more, add `aggregateRating` to product schema (only with real data).
6. Custom domain: when connected, update `SITE_URL` and add both properties in Search Console.

## Notes and limits

- CRAVELY is a single page app. Crawlers that run JavaScript see all titles, descriptions and JSON-LD.
  For non-JS crawlers, add prerendering later if needed.
- Unknown routes return the app shell. Keep the admin and private URLs blocked; do not link to dead pages.
