import type { LucideIcon } from "lucide-react";
import {
  CreditCard,
  FolderTree,
  LayoutDashboard,
  Library,
  MessageSquare,
  Newspaper,
  Rocket,
  Settings,
  Tags,
  Users,
  Wrench,
} from "lucide-react";

export type AdminNavChild = {
  title: string;
  href: string;
};

export type AdminNavItem = {
  title: string;
  href?: string;
  icon: LucideIcon;
  children?: AdminNavChild[];
};

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { title: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { title: "Tools", href: "/admin/tools", icon: Wrench },
  { title: "Categories", href: "/admin/categories", icon: FolderTree },
  { title: "Tags", href: "/admin/tags", icon: Tags },
  {
    title: "Content",
    icon: Newspaper,
    children: [
      { title: "Blogs", href: "/admin/content/blogs" },
      { title: "Blog Categories", href: "/admin/content/blog-categories" },
    ],
  },
  {
    title: "Resources",
    icon: Library,
    children: [{ title: "Prompts", href: "/admin/resources/prompts" }],
  },
  { title: "Users", href: "/admin/users", icon: Users },
  {
    title: "Founder Outreach",
    icon: Rocket,
    children: [
      { title: "Overview", href: "/admin/founder-outreach" },
      { title: "Draft Listings", href: "/admin/founder-outreach/drafts" },
      { title: "Invitations", href: "/admin/founder-outreach/invitations" },
      { title: "Claimed Listings", href: "/admin/founder-outreach/claimed" },
    ],
  },
  { title: "Payments", href: "/admin/payments", icon: CreditCard },
  { title: "Reviews", href: "/admin/reviews", icon: MessageSquare },
  { title: "Settings", href: "/admin/settings", icon: Settings },
];

export const ADMIN_BREADCRUMB_LABELS: Record<string, string> = {
  admin: "Dashboard",
  tools: "Tools",
  categories: "Categories",
  tags: "Tags",
  content: "Content",
  blogs: "Blogs",
  "blog-categories": "Blog Categories",
  resources: "Resources",
  prompts: "Prompts",
  users: "Users",
  "founder-outreach": "Founder Outreach",
  drafts: "Draft Listings",
  invitations: "Invitations",
  claimed: "Claimed Listings",
  payments: "Payments",
  reviews: "Reviews",
  settings: "Settings",
  new: "New",
  edit: "Edit",
};
