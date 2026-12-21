import { z } from "zod";

const phone = z
  .string()
  .trim()
  .regex(/^(\+92|0)?3\d{9}$|^(\+92|0)?\d{9,11}$/, "Enter a valid phone number");

export const idParam = z.object({ id: z.string().uuid("Invalid id") });

export const paginationQuery = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(50).optional(),
});

/* ---------------------------------- auth --------------------------------- */

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(72, "Password is too long"),
  phone: phone.optional(),
});

export const verifyOtpSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit verification code"),
});

export const resendOtpSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export const googleAuthSchema = z.object({
  accessToken: z.string().trim().min(20, "Google token is missing").max(4096),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  phone: phone.nullable().optional(),
  avatarUrl: z.string().url().max(500).nullable().optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8).max(72),
});

/* -------------------------------- addresses ------------------------------ */

export const addressSchema = z.object({
  label: z.string().trim().min(1).max(30).default("Home"),
  line1: z.string().trim().min(5, "Address is too short").max(240),
  city: z.string().trim().min(2).max(60),
  area: z.string().trim().max(80).optional().nullable(),
  postalCode: z.string().trim().max(20).optional().nullable(),
  phone: phone.optional().nullable(),
  isDefault: z.boolean().optional(),
});

export const addressUpdateSchema = addressSchema.partial();

/* ------------------------------- restaurants ----------------------------- */

export const restaurantQuerySchema = z.object({
  q: z.string().trim().max(80).optional(),
  city: z.string().trim().max(60).optional(),
  category: z.string().trim().max(60).optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  maxDeliveryFee: z.coerce.number().min(0).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  sort: z
    .enum(["popular", "rating", "delivery", "newest", "name"])
    .optional()
    .default("popular"),
  featured: z.coerce.boolean().optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(50).optional(),
});

export const restaurantUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().max(2000).optional(),
  image: z.string().url().max(500).optional(),
  coverImage: z.string().url().max(500).optional(),
  address: z.string().trim().min(5).max(240).optional(),
  city: z.string().trim().min(2).max(60).optional(),
  area: z.string().trim().max(80).optional(),
  phone: phone.optional(),
  cuisine: z.string().trim().max(80).optional(),
  priceRange: z.enum(["$", "$$", "$$$"]).optional(),
  deliveryFee: z.coerce.number().min(0).max(5000).optional(),
  minOrder: z.coerce.number().min(0).max(100000).optional(),
  deliveryMinMinutes: z.coerce.number().int().min(5).max(180).optional(),
  deliveryMaxMinutes: z.coerce.number().int().min(5).max(240).optional(),
  openingTime: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  closingTime: z.string().regex(/^\d{2}:\d{2}$/).optional(),
});

/* -------------------------------- menu ---------------------------------- */

export const menuItemSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(1000).optional().nullable(),
  image: z.string().url().max(500).optional().nullable(),
  price: z.coerce.number().positive("Price must be greater than zero").max(1000000),
  compareAtPrice: z.coerce.number().positive().max(1000000).optional().nullable(),
  categoryId: z.string().uuid().optional().nullable(),
  isAvailable: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  prepTimeMinutes: z.coerce.number().int().min(1).max(240).optional().nullable(),
  calories: z.coerce.number().int().min(0).max(5000).optional().nullable(),
  customizations: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(60),
        type: z.enum(["SINGLE", "MULTIPLE"]).default("SINGLE"),
        isRequired: z.boolean().default(false),
        minSelect: z.coerce.number().int().min(0).max(20).default(0),
        maxSelect: z.coerce.number().int().min(1).max(20).default(1),
        options: z
          .array(
            z.object({
              name: z.string().trim().min(1).max(60),
              priceDelta: z.coerce.number().min(0).max(100000).default(0),
            })
          )
          .min(1)
          .max(20),
      })
    )
    .max(10)
    .optional(),
});

export const menuItemUpdateSchema = menuItemSchema.partial();

export const menuCategorySchema = z.object({
  name: z.string().trim().min(2).max(60),
  sortOrder: z.coerce.number().int().min(0).max(999).optional(),
  isActive: z.boolean().optional(),
});

/* --------------------------------- cart --------------------------------- */

export const addCartItemSchema = z.object({
  menuItemId: z.string().uuid(),
  quantity: z.coerce.number().int().min(1).max(30).default(1),
  optionIds: z.array(z.string().uuid()).max(20).optional().default([]),
  notes: z.string().trim().max(300).optional(),
});

export const updateCartItemSchema = z.object({
  quantity: z.coerce.number().int().min(1).max(30),
});

export const mergeCartSchema = z.object({
  items: z
    .array(
      z.object({
        menuItemId: z.string().uuid(),
        quantity: z.coerce.number().int().min(1).max(30),
      })
    )
    .max(50),
});

/* -------------------------------- orders -------------------------------- */

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2).max(80),
  customerPhone: phone,
  addressId: z.string().uuid().optional(),
  deliveryAddress: z.string().trim().min(5).max(240).optional(),
  city: z.string().trim().min(2).max(60).optional(),
  area: z.string().trim().max(80).optional(),
  notes: z.string().trim().max(500).optional(),
  deliveryMethod: z
    .enum(["STANDARD", "EXPRESS", "PICKUP"])
    .optional()
    .default("STANDARD"),
  paymentMethod: z
    .enum(["CASH_ON_DELIVERY", "CARD", "JAZZCASH", "EASYPAISA", "BANK_TRANSFER"])
    .optional()
    .default("CASH_ON_DELIVERY"),
  couponCode: z.string().trim().max(30).optional(),
});

export const orderStatusSchema = z.object({
  status: z.enum([
    "PENDING",
    "CONFIRMED",
    "PREPARING",
    "READY",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "CANCELLED",
  ]),
  note: z.string().trim().max(300).optional(),
});

/* -------------------------------- reviews ------------------------------- */

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1, "Rating is required").max(5),
  comment: z.string().trim().max(1000).optional(),
  menuItemId: z.string().uuid().optional(),
});

export const favoriteSchema = z
  .object({
    restaurantId: z.string().uuid().optional(),
    menuItemId: z.string().uuid().optional(),
  })
  .refine((data) => Boolean(data.restaurantId) !== Boolean(data.menuItemId), {
    message: "Provide either a restaurantId or a menuItemId",
  });

/* --------------------------------- admin -------------------------------- */

export const adminUserUpdateSchema = z.object({
  role: z.enum(["CUSTOMER", "RESTAURANT_OWNER", "ADMIN"]).optional(),
  isActive: z.boolean().optional(),
});

export const restaurantModerationSchema = z.object({
  isApproved: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

export const couponSchema = z.object({
  code: z.string().trim().min(3).max(30).regex(/^[A-Za-z0-9_-]+$/),
  type: z.enum(["PERCENT", "FLAT"]),
  value: z.coerce.number().positive().max(1000000),
  minSubtotal: z.coerce.number().min(0).max(1000000).optional(),
  maxDiscount: z.coerce.number().positive().max(1000000).optional().nullable(),
  restaurantId: z.string().uuid().optional().nullable(),
  usageLimit: z.coerce.number().int().positive().max(100000).optional().nullable(),
  expiresAt: z.coerce.date().optional().nullable(),
  isActive: z.boolean().optional(),
});

export const settingsSchema = z
  .object({
    platformCommissionPercent: z.coerce.number().min(0).max(100).optional(),
    supportPhone: z.string().trim().max(30).optional(),
    supportEmail: z
      .string()
      .trim()
      .max(150)
      .refine((value) => value === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), {
        message: "Enter a valid support email",
      })
      .optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: "Provide at least one setting",
  });

export const contactMessageSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(150),
  message: z.string().trim().min(1).max(2000),
});

export const contactReplySchema = z.object({
  reply: z.string().trim().min(1, "Reply is required").max(2000),
});

/* --------------------------------- blog --------------------------------- */

const blogSlug = z
  .string()
  .trim()
  .toLowerCase()
  .max(120, "Slug is too long")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens only");

const blogImage = z
  .string()
  .trim()
  .max(500, "Image URL is too long")
  .refine(
    (value) => value === "" || /^(\/|https?:\/\/)/i.test(value),
    "Enter an image URL that starts with https:// or /"
  );

const relatedLinksSchema = z
  .array(
    z.object({
      to: z.string().trim().min(1).max(300),
      label: z.string().trim().min(1).max(160),
    })
  )
  .max(10)
  .optional();

export const blogPostSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200, "Title is too long"),
  slug: blogSlug.optional(),
  metaTitle: z.string().trim().max(60, "Meta title must be 60 characters or fewer").optional(),
  metaDescription: z
    .string()
    .trim()
    .max(160, "Meta description must be 160 characters or fewer")
    .optional(),
  excerpt: z.string().trim().max(500, "Excerpt must be 500 characters or fewer").optional(),
  content: z.string().max(200000, "Content is too long").optional(),
  coverImage: blogImage.optional(),
  coverImageAlt: z.string().trim().max(200, "Image alt text is too long").optional(),
  status: z.enum(["DRAFT", "PUBLISHED"]).optional(),
  relatedLinks: relatedLinksSchema,
});

export const blogPostUpdateSchema = blogPostSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: "Provide at least one field to update",
  });

export const blogAdminQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(50).optional(),
  status: z.enum(["DRAFT", "PUBLISHED"]).optional(),
  search: z.string().trim().max(120).optional(),
});
