import * as favoriteService from "../services/favorite.service.js";

export async function list(req, res) {
  const result = await favoriteService.listFavorites(req.user.id);
  res.json({ success: true, ...result });
}

/** Adds the favourite, or removes it when it already exists. */
export async function toggle(req, res) {
  const { restaurantId, menuItemId } = req.valid.body;
  const result = await favoriteService.addFavorite(req.user.id, {
    restaurantId,
    menuItemId,
  });

  if (result.alreadyExists) {
    await favoriteService.removeFavoriteByTarget(req.user.id, {
      restaurantId,
      menuItemId,
    });
    return res.json({ success: true, favorited: false });
  }

  return res.status(201).json({ success: true, favorited: true });
}

export async function remove(req, res) {
  const result = await favoriteService.removeFavorite(req.user.id, req.params.id);
  res.json({ success: true, ...result });
}
