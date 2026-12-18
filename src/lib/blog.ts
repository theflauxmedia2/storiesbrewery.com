// Blog posts arrive from the Flaux Surface publisher as one JSON file each in content/blog/ (see its README).
// Adding a post = committing a file; the deploy workflow builds it. Validation runs when this module is
// evaluated, which `npm run build` does in scripts/prerender.mjs: a bad file fails the build with its name.

export type BlogSection = {
  heading: string;
  paragraphs: string[];
  list?: string[];
  buttons?: { label: string; url: string }[];
};

export type BlogPost = {
  slug: string;
  /** Full title: the <h1> and <title> */
  title: string;
  /** Short words for the hero heading */
  heroTitle: string;
  description: string;
  /** YYYY-MM-DD */
  datePublished: string;
  /** Path under public/, e.g. /blog/x.webp */
  image: string;
  imageAlt: string;
  keywords: string[];
  sections: BlogSection[];
};

// Raw text, parsed in load(): Vite's own JSON error does not name the file.
const files = import.meta.glob<string>("/content/blog/*.json", { eager: true, query: "?raw", import: "default" });

const isText = (v: unknown): v is string => typeof v === "string" && v.trim() !== "";
const isTextList = (v: unknown): v is string[] => Array.isArray(v) && v.every(isText);

function load(file: string, raw: string): BlogPost {
  function fail(why: string): never {
    throw new Error(`content/blog/${file}: ${why}`);
  }
  let p: Record<string, unknown>;
  try {
    p = JSON.parse(raw);
  } catch (e) {
    fail(`not valid JSON (${(e as Error).message})`);
  }
  if (!p || typeof p !== "object" || Array.isArray(p)) fail("must be one JSON object");
  for (const key of ["slug", "title", "heroTitle", "description", "datePublished", "image", "imageAlt"]) {
    if (!isText(p[key])) fail(`"${key}" is missing or empty`);
  }
  const slug = p.slug as string;
  if (`${slug}.json` !== file) fail(`slug "${slug}" must match the file name`);
  // The slug becomes a folder in dist/, so only lowercase words joined by hyphens.
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) fail(`slug "${slug}" may only use a-z, 0-9 and single hyphens`);
  const date = p.datePublished as string;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) fail(`datePublished "${date}" must be a real YYYY-MM-DD date`);
  if (!(p.image as string).startsWith("/")) fail(`image must be a path under public/, starting with "/"`);
  if (!isTextList(p.keywords)) fail(`keywords must be a list of phrases`);
  if (!Array.isArray(p.sections) || p.sections.length === 0) fail(`sections must be a non-empty list`);
  for (const [i, s] of (p.sections as Record<string, unknown>[]).entries()) {
    const where = `section ${i + 1}`;
    if (!isText(s?.heading)) fail(`${where} needs a heading`);
    if (!isTextList(s.paragraphs)) fail(`${where} needs paragraphs[] (may be empty when it has a list)`);
    if (s.list !== undefined && !isTextList(s.list)) fail(`${where}: list must be a list of text items`);
    // The publisher allows list-only sections; a section with neither has nothing to show.
    if (s.paragraphs.length === 0 && !(s.list as string[] | undefined)?.length) fail(`${where} has neither paragraphs nor list items`);
  }
  return p as BlogPost;
}

// Newest first; same-day posts by title. Files starting with "_" are drafts/examples and are skipped.
export const blogPosts: BlogPost[] = Object.entries(files)
  .map(([path, data]) => [path.slice(path.lastIndexOf("/") + 1), data] as const)
  .filter(([file]) => !file.startsWith("_"))
  .map(([file, data]) => load(file, data))
  .sort((a, b) => b.datePublished.localeCompare(a.datePublished) || a.title.localeCompare(b.title));

export const getBlogPost = (slug: string) => blogPosts.find((p) => p.slug === slug);

export const postPath = (p: BlogPost) => `/blog/${p.slug}/`;

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
// "2026-12-05" -> "5 December 2026". Built by hand: toLocaleDateString differs between Node (prerender) and browsers.
export const formatPostDate = (d: string) => {
  const [y, m, day] = d.split("-").map(Number);
  return `${day} ${MONTHS[m - 1]} ${y}`;
};
