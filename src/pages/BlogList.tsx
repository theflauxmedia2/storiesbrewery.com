import { ArrowRight, Calendar } from "lucide-react";
import Navigation from "@/components/Navigation";
import ResponsiveImage from "@/components/ResponsiveImage";
import Footer from "@/components/Footer";
import DeveloperCredit from "@/components/DeveloperCredit";
import SEOHead from "@/components/SEOHead";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { blogPosts, formatPostDate, postPath } from "@/lib/blog";
import { SITE_NAME } from "@/lib/seo";

// The /blog list. Plain <a> links (like Navigation) so each post loads its prerendered HTML.
const BlogList = () => (
  <>
    <SEOHead
      title={`Blog | ${SITE_NAME} — Rooftop Brewery in BTM Layout, Bengaluru`}
      description="Stories from Stories Brewery & Kitchen, BTM Layout, Bengaluru: craft beer, food, rooftop evenings, music nights and celebrations."
      keywords="stories brewery blog, craft beer blog bangalore, brewpub btm layout, rooftop brewery bengaluru"
      path="/blog/"
      // Until the first post is published the page is empty: keep it out of search results.
      noindex={blogPosts.length === 0}
    />
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="pt-20">
        <header className="py-12 sm:py-16 px-4 lg:px-8 bg-gradient-to-b from-background to-secondary/10">
          <div className="container mx-auto max-w-4xl text-center">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-foreground mb-4 sm:mb-6">Blog</h1>
            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
              Craft beer, food and rooftop evenings at Stories Brewery &amp; Kitchen, BTM Layout.
            </p>
          </div>
        </header>

        <section className="py-12 sm:py-16 px-4 lg:px-8">
          <div className="container mx-auto max-w-6xl">
            {blogPosts.length === 0 ? (
              <p className="text-center text-muted-foreground">New stories from our rooftop are on their way.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                {blogPosts.map((post) => (
                  <Card
                    key={post.slug}
                    className="group relative overflow-hidden bg-card/50 backdrop-blur-sm border-border/50 hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
                  >
                    <div className="aspect-video overflow-hidden">
                      <ResponsiveImage
                        src={post.image}
                        alt={post.imageAlt}
                        disableVariants
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <CardHeader className="pb-3">
                      <span className="text-xs text-muted-foreground flex items-center gap-1 mb-2">
                        <Calendar className="h-3 w-3" />
                        <time dateTime={post.datePublished}>{formatPostDate(post.datePublished)}</time>
                      </span>
                      <CardTitle className="text-base sm:text-lg leading-tight group-hover:text-accent transition-colors">
                        {/* The link covers the whole card (after:inset-0) so the card is one tap target. */}
                        <a href={postPath(post)} className="after:absolute after:inset-0">
                          {post.title}
                        </a>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <CardDescription className="text-xs sm:text-sm text-muted-foreground line-clamp-3 mb-3">
                        {post.description}
                      </CardDescription>
                      <span className="inline-flex items-center gap-2 text-sm font-medium text-accent">
                        Read more
                        <ArrowRight className="h-3 w-3" />
                      </span>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
      <DeveloperCredit />
    </div>
  </>
);

export default BlogList;
