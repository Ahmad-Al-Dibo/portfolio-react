import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { ContentProvider } from "./context/ContentContext";
import SiteLayout from "./layout/SiteLayout";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import Dashboard from "./pages/Dashboard";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import ProjectDetail from "./pages/ProjectDetail";
import Projects from "./pages/Projects";
import "./styles/base.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ContentProvider>
      {/* BASE_URL = "/portfolio-react/" op GitHub Pages, "" lokaal */}
      <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "")}>
        <Routes>
          {/* Publieke site */}
          <Route element={<SiteLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/projecten" element={<Projects />} />
            <Route path="/projecten/:slug" element={<ProjectDetail />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="*" element={<NotFound />} />
          </Route>

          {/* Los dashboard — eigen layout, geen site-navigatie */}
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </BrowserRouter>
    </ContentProvider>
  </StrictMode>,
);
