/**
 * Set a new password for an account.
 * Usage: node scripts/set-password.js <email> [newPassword]
 * If no password is given, a strong random password is generated and printed once.
 */
import { randomBytes } from "node:crypto";
import "../src/config/env.js";
import { prisma } from "../src/lib/prisma.js";
import { hashPassword } from "../src/utils/password.js";

function generatePassword() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*";
  const bytes = randomBytes(20);
  let password = "";
  for (let index = 0; index < 20; index += 1) {
    password += chars[bytes[index] % chars.length];
  }
  return password;
}

async function main() {
  const email = (process.argv[2] || "").trim().toLowerCase();
  if (!email) {
    console.error("Usage: node scripts/set-password.js <email> [newPassword]");
    process.exitCode = 1;
    return;
  }

  const user = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (!user) {
    console.error(`No account found for ${email}`);
    process.exitCode = 1;
    return;
  }

  const provided = process.argv[3];
  const password = provided && provided.length >= 12 ? provided : generatePassword();
  await prisma.user.update({
    where: { id: user.id },
    data: { password: await hashPassword(password) },
  });

  console.log(`Password updated for ${email}`);
  console.log(`New password: ${password}`);
  console.log("Store this password safely. It is not shown again.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
