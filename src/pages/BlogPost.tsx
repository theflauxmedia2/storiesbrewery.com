import { ArrowLeft, Calendar } from "lucide-react";
import { useParams } from "react-router-dom";
import { BlogButtons, Linked } from "@/components/BlogBits";
import Navigation from "@/components/Navigation";
import ResponsiveImage from "@/components/ResponsiveImage";
import Footer from "@/components/Footer";
import DeveloperCredit from "@/components/DeveloperCredit";
import SEOHead from "@/components/SEOHead";
import NotFound from "@/pages/NotFound";
import { formatPostDate, getBlogPost, postPath } from "@/lib/blog";
import { SITE_NAME, SITE_URL, absoluteUrl } from "@/lib/seo";

// Post text is publisher content: rendered as React text only, never as HTML.
const BlogPost = () => {
  const { slug = "" } = useParams();
  const post = getBlogPost(slug);
  if (!post) return <NotFound />;

  const url = absoluteUrl(postPath(post));
  const org = { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: SITE_NAME, url: SITE_URL, logo: absoluteUrl("/logos/stbc.webp") };
  const blogPosting = {
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: post.title,
    description: post.description,
    datePublished: post.datePublished,
    image: absoluteUrl(post.image),
    keywords: post.keywords.join(", "),
    inLanguage: "en-IN",
    author: org,
    publisher: org,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
  };

  return (
    <>
      <SEOHead
        title={`${post.title} | ${SITE_NAME}`}
        description={post.description}
        keywords={post.keywords.join(", ")}
        image={post.image}
        imageAlt={post.imageAlt}
        type="article"
        path={postPath(post)}
        structuredData={[blogPosting]}
      />
      <div className="min-h-screen bg-background">
        <Navigation />
        <main className="pt-20">
          <article>
            <header className="pt-12 sm:pt-16 pb-8 bg-gradient-to-b from-background to-secondary/10">
              {/* Padding on the container itself, like the other pages: an outer px-4 doubled it and squeezed phones. */}
              <div className="container mx-auto max-w-3xl px-4 lg:px-8">
                <a href="/blog/" className="inline-flex items-center gap-2 text-sm text-foreground/70 hover:text-accent transition-colors mb-6">
                  <ArrowLeft className="h-4 w-4" />
                  All posts
                </a>
                {/* The title is the one big heading; heroTitle is only for text on a photo, so it is not shown here. */}
                <h1 className="font-heading text-4xl sm:text-5xl font-black text-accent leading-tight mb-4">{post.title}</h1>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  <time dateTime={post.datePublished}>{formatPostDate(post.datePublished)}</time>
                </p>
              </div>
            </header>

            <div className="pb-12 sm:pb-16">
              <div className="container mx-auto max-w-3xl px-4 lg:px-8">
                <div className="aspect-video overflow-hidden rounded-lg mb-10">
                  <ResponsiveImage src={post.image} alt={post.imageAlt} disableVariants priority className="w-full h-full object-cover" />
                </div>
                {post.sections.map((section, i) => (
                  <section key={i} className="mb-10">
                    <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-4">{section.heading}</h2>
                    {section.paragraphs.map((text, j) => (
                      <p key={j} className="text-base sm:text-lg text-foreground/80 leading-relaxed mb-4"><Linked text={text} /></p>
                    ))}
                    {section.list?.length ? (
                      <ul className="list-disc pl-6 space-y-2 text-base sm:text-lg text-foreground/80 leading-relaxed marker:text-accent">
                        {section.list.map((item, j) => <li key={j}><Linked text={item} /></li>)}
                      </ul>
                    ) : null}
                    <BlogButtons buttons={section.buttons} />
                  </section>
                ))}
              </div>
            </div>
          </article>
        </main>
        <Footer />
        <DeveloperCredit />
      </div>
    </>
  );
};

export default BlogPost;
