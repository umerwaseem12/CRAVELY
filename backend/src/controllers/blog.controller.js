import * as blogService from "../services/blog.service.js";
import * as storageService from "../services/storage.service.js";

export async function list(req, res) {
  const result = await blogService.listPublishedPosts(req.valid?.query || req.query);
  res.json({ success: true, ...result });
}

export async function getBySlug(req, res) {
  const post = await blogService.getPublishedPostBySlug(req.params.slug);
  res.json({ success: true, post });
}

export async function adminList(req, res) {
  const result = await blogService.adminListPosts(req.valid?.query || req.query);
  res.json({ success: true, ...result });
}

export async function adminGet(req, res) {
  const post = await blogService.adminGetPost(req.params.id);
  res.json({ success: true, post });
}

export async function adminCreate(req, res) {
  const post = await blogService.adminCreatePost(req.valid.body, req.user);
  res.status(201).json({ success: true, post });
}

export async function adminUpdate(req, res) {
  const post = await blogService.adminUpdatePost(req.params.id, req.valid.body);
  res.json({ success: true, post });
}

export async function adminDelete(req, res) {
  const result = await blogService.adminDeletePost(req.params.id);
  res.json({ success: true, ...result });
}

export async function adminUpload(req, res) {
  const result = await storageService.uploadBlogImage(req.file);
  res.status(201).json({ success: true, ...result });
}
