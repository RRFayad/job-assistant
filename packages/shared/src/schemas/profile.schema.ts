import { z } from "zod";

// API contract for the Profile domain, shared by the backend and the
// frontend. The backend attaches these schemas to routes (request/response
// validation and Swagger docs); the frontend uses the inferred types for
// the data it sends and receives. None of this maps to a DB table — Profile
// isn't persisted yet (see #4).

export const profileLinkSchema = z.object({
  id: z.string(),
  label: z.string(),
  url: z.string(),
});

export type ProfileLink = z.infer<typeof profileLinkSchema>;

// How the uploaded photo is panned/zoomed within the header's picture
// frame. zoom: 1 is the tightest fit at the frame's aspect ratio (today's
// automatic center-crop, with no pan); higher zooms crop a smaller, more
// zoomed-in region. offsetX/offsetY are fractions of the available pan
// range at the current zoom (-1 = fully one edge, 1 = fully the other,
// 0 = centered) — so "fully panned" means the same thing at any zoom.
export const pictureAdjustmentSchema = z.object({
  zoom: z.number().min(1).max(3).default(1),
  offsetX: z.number().min(-1).max(1).default(0),
  offsetY: z.number().min(-1).max(1).default(0),
});

export type PictureAdjustment = z.infer<typeof pictureAdjustmentSchema>;

export const profileHeaderSchema = z.object({
  fullName: z.string(),
  careerTitle: z.string(),
  subtitle: z.string().optional(),
  email: z.string(),
  phone: z.string(),
  location: z.string(),
  links: z.array(profileLinkSchema),
  primaryColor: z.string(),
  secondaryColor: z.string(),
  // A data URL, or null/undefined for the no-picture export layout.
  picture: z.string().nullable().optional(),
  pictureAdjustment: pictureAdjustmentSchema.default(() => ({
    zoom: 1,
    offsetX: 0,
    offsetY: 0,
  })),
});

export type ProfileHeader = z.infer<typeof profileHeaderSchema>;

export const textSectionSchema = z.object({
  id: z.string(),
  type: z.literal("text"),
  title: z.string(),
  forcePageBreak: z.boolean().default(false),
  body: z.string(),
});

export type TextSection = z.infer<typeof textSectionSchema>;

export const tagCategorySchema = z.object({
  id: z.string(),
  label: z.string(),
  items: z.array(z.string()),
});

export type TagCategory = z.infer<typeof tagCategorySchema>;

export const tagsSectionSchema = z.object({
  id: z.string(),
  type: z.literal("tags"),
  title: z.string(),
  forcePageBreak: z.boolean().default(false),
  categories: z.array(tagCategorySchema),
});

export type TagsSection = z.infer<typeof tagsSectionSchema>;

export const entrySchema = z.object({
  id: z.string(),
  heading: z.string(),
  dates: z.string(),
  body: z.string(),
  forcePageBreak: z.boolean().default(false),
});

export type Entry = z.infer<typeof entrySchema>;

// No section-level forcePageBreak here (unlike the other section types):
// an Entries section's "items" each have their own title, so the break is
// a property of the entry you want to start a new page, not of the section
// as a whole — see entrySchema. Breaking on a section's first entry has the
// same visible effect as the old section-level toggle (see docx-export.ts).
export const entriesSectionSchema = z.object({
  id: z.string(),
  type: z.literal("entries"),
  title: z.string(),
  entries: z.array(entrySchema),
});

export type EntriesSection = z.infer<typeof entriesSectionSchema>;

export const listSectionSchema = z.object({
  id: z.string(),
  type: z.literal("list"),
  title: z.string(),
  forcePageBreak: z.boolean().default(false),
  items: z.array(z.string()),
  layout: z.enum(["vertical", "horizontal"]).default("vertical"),
});

export type ListSection = z.infer<typeof listSectionSchema>;

export const pairSchema = z.object({
  id: z.string(),
  left: z.string(),
  right: z.string(),
});

export type Pair = z.infer<typeof pairSchema>;

export const pairsSectionSchema = z.object({
  id: z.string(),
  type: z.literal("pairs"),
  title: z.string(),
  forcePageBreak: z.boolean().default(false),
  pairs: z.array(pairSchema),
  layout: z.enum(["vertical", "horizontal"]).default("vertical"),
});

export type PairsSection = z.infer<typeof pairsSectionSchema>;

export const profileSectionSchema = z.discriminatedUnion("type", [
  textSectionSchema,
  tagsSectionSchema,
  entriesSectionSchema,
  listSectionSchema,
  pairsSectionSchema,
]);

export type ProfileSection = z.infer<typeof profileSectionSchema>;

export const profileSchema = z.object({
  id: z.string(),
  name: z.string(),
  header: profileHeaderSchema,
  sections: z.array(profileSectionSchema),
});

export type Profile = z.infer<typeof profileSchema>;

export const suggestHeaderTargetSchema = z.object({
  kind: z.literal("header"),
  header: profileHeaderSchema,
});

export type SuggestHeaderTarget = z.infer<typeof suggestHeaderTargetSchema>;

export const suggestSectionTargetSchema = z.object({
  kind: z.literal("section"),
  section: profileSectionSchema,
});

export type SuggestSectionTarget = z.infer<typeof suggestSectionTargetSchema>;

export const suggestionTargetSchema = z.discriminatedUnion("kind", [
  suggestHeaderTargetSchema,
  suggestSectionTargetSchema,
]);

export type SuggestionTarget = z.infer<typeof suggestionTargetSchema>;
