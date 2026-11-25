import React, { Suspense, lazy } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Layout from "./layouts/Layout";
import Home from "./pages/Home";
import { Loading } from "./components/ui";
import "./styles/index.css";
const Public = lazy(() => import("./pages/Public"));
const Curriculum = lazy(() => import("./pages/Curriculum"));
const Gym = lazy(() => import("./pages/Gym"));
const Forms = lazy(() => import("./pages/Forms"));
const Admin = lazy(() => import("./pages/Admin"));
const query = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 60000 } },
});
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={query}>
      <BrowserRouter>
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="about" element={<Public kind="about" />} />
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
              <Route path="admin" element={<Admin />} />
              <Route path="*" element={<Public kind="404" />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>,
);
