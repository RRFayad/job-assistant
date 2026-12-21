export type ProfileLink = {
  id: string;
  label: string;
  url: string;
};

// How the uploaded photo is panned/zoomed within the header's picture
// frame. zoom: 1 is the tightest fit (today's automatic center-crop, no
// pan); higher zooms crop a smaller, more zoomed-in region. offsetX/
// offsetY are fractions of the available pan range at the current zoom
// (-1/1 = fully one edge/the other, 0 = centered).
export type PictureAdjustment = {
  zoom: number;
  offsetX: number;
  offsetY: number;
};

export const DEFAULT_PICTURE_ADJUSTMENT: PictureAdjustment = {
  zoom: 1,
  offsetX: 0,
  offsetY: 0,
};

export type ProfileHeader = {
  fullName: string;
  careerTitle: string;
  subtitle?: string;
  email: string;
  phone: string;
  location: string;
  links: ProfileLink[];
  primaryColor: string;
  secondaryColor: string;
  // A data URL, or undefined/null for the no-picture export layout.
  picture?: string | null;
  pictureAdjustment: PictureAdjustment;
};

export type TextSection = {
  id: string;
  type: "text";
  title: string;
  forcePageBreak: boolean;
  body: string;
};

export type TagsSection = {
  id: string;
  type: "tags";
  title: string;
  forcePageBreak: boolean;
  categories: { id: string; label: string; items: string[] }[];
};

export type Entry = {
  id: string;
  heading: string;
  dates: string;
  body: string;
  forcePageBreak: boolean;
};

// No section-level forcePageBreak here (unlike the other section types) —
// see entrySchema in packages/shared for why.
export type EntriesSection = {
  id: string;
  type: "entries";
  title: string;
  entries: Entry[];
};

export type ListSection = {
  id: string;
  type: "list";
  title: string;
  forcePageBreak: boolean;
  items: string[];
  layout: "vertical" | "horizontal";
};

export type PairsSection = {
  id: string;
  type: "pairs";
  title: string;
  forcePageBreak: boolean;
  pairs: { id: string; left: string; right: string }[];
  layout: "vertical" | "horizontal";
};

export type ProfileSection =
  TextSection | TagsSection | EntriesSection | ListSection | PairsSection;

export type Profile = {
  id: string;
  name: string;
  header: ProfileHeader;
  sections: ProfileSection[];
};

export type SuggestionTarget =
  | { kind: "header"; header: ProfileHeader }
  | { kind: "section"; section: ProfileSection };
