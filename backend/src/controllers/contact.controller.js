import * as contactService from "../services/contact.service.js";

export async function create(req, res) {
  const message = await contactService.createContactMessage(req.valid.body);
  res.status(201).json({ success: true, message });
}

export async function list(req, res) {
  const result = await contactService.listContactMessages(req.query);
  res.json({ success: true, ...result });
}

export async function remove(req, res) {
  const result = await contactService.deleteContactMessage(req.params.id);
  res.json({ success: true, ...result });
}

export async function reply(req, res) {
  const result = await contactService.replyToContactMessage(
    req.params.id,
    req.valid.body.reply
  );
  res.json({ success: true, message: result });
}
