export type ProfileLink = {
  id: string;
  label: string;
  url: string;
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

export type EntriesSection = {
  id: string;
  type: "entries";
  title: string;
  forcePageBreak: boolean;
  entries: { id: string; heading: string; dates: string; body: string }[];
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
