import { renderToString } from "react-dom/server";
import { Route, Routes, StaticRouter } from "react-router-dom";
import BlogList from "./pages/BlogList";
import BlogPost from "./pages/BlogPost";

export { blogPosts } from "./lib/blog";

// Server render for scripts/prerender.mjs: only the blog routes. Their pages need just the router
// (helmet v3 on React 19 renders head tags inline, no provider); the client App boots over this with createRoot.
export const render = (url: string) =>
  renderToString(
    <StaticRouter location={url}>
      <Routes>
        <Route path="/blog" element={<BlogList />} />
        <Route path="/blog/:slug" element={<BlogPost />} />
      </Routes>
    </StaticRouter>,
  );
