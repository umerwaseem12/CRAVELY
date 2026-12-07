import * as reviewService from "../services/review.service.js";

export async function listForRestaurant(req, res) {
  const result = await reviewService.listRestaurantReviews(
    req.params.idOrSlug,
    req.query
  );
  res.json({ success: true, ...result });
}

export async function create(req, res) {
  const result = await reviewService.createReview(
    req.user,
    req.params.idOrSlug,
    req.valid.body
  );
  res.status(201).json({ success: true, ...result });
}

export async function remove(req, res) {
  const result = await reviewService.deleteReview(req.user, req.params.id);
  res.json({ success: true, ...result });
}

export async function setVisibility(req, res) {
  const review = await reviewService.setReviewVisibility(
    req.params.id,
    req.valid.body.isHidden
  );
  res.json({ success: true, review });
}
