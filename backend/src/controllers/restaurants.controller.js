import * as restaurantService from "../services/restaurant.service.js";

export async function list(req, res) {
  const result = await restaurantService.listRestaurants(req.valid.query);
  res.json({ success: true, ...result });
}

export async function getOne(req, res) {
  const result = await restaurantService.getRestaurant(
    req.params.idOrSlug,
    req.user?.id
  );
  res.json({ success: true, ...result });
}

export async function menu(req, res) {
  const result = await restaurantService.getMenu(req.params.idOrSlug);
  res.json({ success: true, ...result });
}

export async function menuItem(req, res) {
  const result = await restaurantService.getMenuItem(req.params.id);
  res.json({ success: true, ...result });
}

export async function categories(req, res) {
  const categories = await restaurantService.listCategories();
  res.json({ success: true, categories });
}

export async function cities(req, res) {
  const cities = await restaurantService.listCities();
  res.json({ success: true, cities });
}

export async function search(req, res) {
  const result = await restaurantService.search({
    q: req.query.q,
    limit: Number(req.query.limit) || 6,
  });
  res.json({ success: true, ...result });
}
