export type PublicPromptCard = {
  id: string;
  title: string;
  slug: string;
  description: string;
  thumbnailUrl: string;
  category: string | null;
  supportingText: string | null;
  guide: string | null;
  content: string;
};
