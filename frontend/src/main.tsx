import React, { Suspense, lazy } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SiteConfigProvider } from "./config/SiteConfig";
import Layout from "./layouts/Layout";
import Home from "./pages/Home";
import { Loading } from "./components/ui";
import "./styles/index.css";
const Public = lazy(() => import("./pages/Public"));
const WhoWeAre = lazy(() => import("./pages/WhoWeAre"));
const Curriculum = lazy(() => import("./pages/Curriculum"));
const Gym = lazy(() => import("./pages/Gym"));
const Forms = lazy(() => import("./pages/Forms"));

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <SiteConfigProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="about" element={<Public kind="about" />} />
              <Route path="who-we-are" element={<WhoWeAre />} />
              <Route path="program" element={<Public kind="program" />} />
              <Route path="privacy" element={<Public kind="privacy" />} />
              <Route path="curriculum" element={<Curriculum />} />
              <Route path="brain-gym" element={<Gym />} />
              <Route
                path="apply"
                element={<Forms key="apply" kind="apply" />}
              />
              <Route
                path="contact"
                element={<Forms key="contact" kind="contact" />}
              />
              <Route path="*" element={<Public kind="404" />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </SiteConfigProvider>
  </React.StrictMode>,
);
