import { prisma } from "../lib/prisma.js";
import { sendContactReplyEmail } from "../utils/email.js";
import { ApiError } from "../utils/ApiError.js";

export async function createContactMessage({ name, email, message }) {
  return prisma.contactMessage.create({
    data: { name, email, message },
  });
}

export async function listContactMessages(query = {}) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 20));
  const skip = (page - 1) * limit;

  const [messages, total] = await Promise.all([
    prisma.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.contactMessage.count(),
  ]);

  return {
    messages,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function deleteContactMessage(id) {
  const existing = await prisma.contactMessage.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound("Message not found");
  await prisma.contactMessage.delete({ where: { id } });
  return { id };
}

export async function replyToContactMessage(id, reply) {
  const existing = await prisma.contactMessage.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound("Message not found");
  await sendContactReplyEmail(existing.email, existing.name, reply);
  const updated = await prisma.contactMessage.update({
    where: { id },
    data: { isRead: true },
  });
  return updated;
}
