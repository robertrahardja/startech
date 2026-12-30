import { useState, useCallback, useEffect, lazy, Suspense } from "react";
import Nav from "./components/Nav";
import HomePage from "./pages/HomePage";
import ScrollProgress from "./components/ScrollProgress";
import AskButton from "./components/AskButton";
import StickyCta from "./components/StickyCta";
import Footer from "./components/Footer";
import SplashScreen from "./components/SplashScreen";
import { useCurrentPage } from "./lib/router";
import { pageMeta } from "./lib/pageMeta";
import type { Page } from "./lib/routes";
import { I18nProvider, suiteDictionary } from "./i18n";
import LanguageHint from "./components/LanguageHint";
import { AI_CHAT_ENABLED } from "./lib/features";
import { ProductLinkScope } from "./components/suite/ProductText";

/**
 * Routes and the chat panel load on demand.
 *
 * These were statically imported, so someone landing on the homepage
 * downloaded every solution page and the chat panel before anything could
 * render — most of a 428KB main bundle for code the visit may never reach.
 * The homepage is what nearly every visitor sees first, so it stays in the
 * main chunk; everything else is fetched when its route is actually opened.
 */
const SolutionsIndex = lazy(() => import("./components/solutions/SolutionsIndex"));
const SolutionPage = lazy(() => import("./components/solutions/SolutionPage"));
const FlyerPage = lazy(() => import("./pages/FlyerPage"));
const TestimonialPage = lazy(() => import("./pages/TestimonialPage"));
const InvoiceNowPage = lazy(() => import("./pages/InvoiceNowPage"));
const SingpassPage = lazy(() => import("./pages/SingpassPage"));
const CharitiesPage = lazy(() => import("./pages/CharitiesPage"));
const UpdatesPage = lazy(() => import("./pages/UpdatesPage"));
const SuitePage = lazy(() => import("./pages/SuitePage"));
const ModulePage = lazy(() => import("./pages/ModulePage"));
const IndustryPage = lazy(() => import("./pages/IndustryPage"));
const GrantsPage = lazy(() => import("./pages/GrantsPage"));
const CustomPage = lazy(() => import("./pages/CustomPage"));
const ProductExplorerPage = lazy(() => import("./pages/ProductExplorerPage"));
const AnimationPage = lazy(() => import("./pages/AnimationPage"));
const ExplainersPage = lazy(() => import("./pages/ExplainersPage"));
const RenovationPage = lazy(() => import("./pages/RenovationPage"));
const AskStartech = lazy(() => import("./components/AskStartech"));

/**
 * Application shell: chrome, the chat panel, and whichever page the current
 * URL resolves to. Route resolution lives in lib/router, page content in
 * pages/ and components/ — this file only composes them.
 */
/** Pages whose title comes from lib/pageMeta after a client-side navigation. */
const TITLED_FROM_META = new Set<Page["type"]>([
  "home",
  "suite",
  "suite-module",
  "industry",
  "grants",
  "custom",
  "explorer",
  "animation",
  "explainers",
  "renovation",
  "solutions-index",
  "solution-page",
]);

/** Keeps the page height stable while a route chunk is fetched. */
function RouteFallback() {
  return <div className="min-h-[60vh]" aria-hidden="true" />;
}

export default function App() {
  const [chatOpen, setChatOpen] = useState(false);
  const [ctaBarUp, setCtaBarUp] = useState(false);
  const { page, locale } = useCurrentPage();

  // A deep link like /#products arrives before React has rendered the
  // section, so the browser finds no such element and stays at the top.
  // Re-run the jump once the page exists.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;

    const frame = requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView();
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  // The Worker serves each page with its own title. Pages that set no title
  // of their own (the homepage, the StarTech Suite pages and the demos) take
  // it from the same table after a client-side navigation, so the last
  // page's title never lingers. The flyer, InvoiceNow, Singpass, charities,
  // testimonial and updates pages set theirs, in the visitor's language.
  // The visitor's dictionary for the main pages' titles (loaded with the
  // catalogue before the first render; English needs none).
  const dict = suiteDictionary(locale);
  const meta = pageMeta(page, dict ? (s: string) => dict[s] ?? s : undefined);
  useEffect(() => {
    if (TITLED_FROM_META.has(page.type)) {
      document.title = meta.title;
    }
  }, [page.type, meta.title]);

  const toggleChat = useCallback(() => setChatOpen((prev) => !prev), []);
  const openChat = useCallback(() => setChatOpen(true), []);
  const closeChat = useCallback(() => setChatOpen(false), []);

  return (
    <I18nProvider locale={locale} englishOnly={meta.englishOnly}>
    <div className="min-h-screen bg-st-bg text-st-text">
      {page.type === "home" && <SplashScreen />}
      <ScrollProgress />
      <LanguageHint />
      <Nav onAskAi={openChat} />

      <main>
        <ProductLinkScope current={meta.route}>
          {page.type === "home" && <HomePage />}

          {page.type === "flyer" && (
            <Suspense fallback={<RouteFallback />}>
              <FlyerPage />
            </Suspense>
          )}

          {page.type === "testimonial" && (
            <Suspense fallback={<RouteFallback />}>
              <TestimonialPage />
            </Suspense>
          )}

          {page.type === "invoicenow" && (
            <Suspense fallback={<RouteFallback />}>
              <InvoiceNowPage />
            </Suspense>
          )}

          {page.type === "singpass" && (
            <Suspense fallback={<RouteFallback />}>
              <SingpassPage />
            </Suspense>
          )}

          {page.type === "charities" && (
            <Suspense fallback={<RouteFallback />}>
              <CharitiesPage />
            </Suspense>
          )}

          {page.type === "updates" && (
            <Suspense fallback={<RouteFallback />}>
              <UpdatesPage />
            </Suspense>
          )}

          {page.type === "suite" && (
            <Suspense fallback={<RouteFallback />}>
              <SuitePage />
            </Suspense>
          )}

          {page.type === "suite-module" && (
            <Suspense fallback={<RouteFallback />}>
              <ModulePage key={page.module.slug} module={page.module} />
            </Suspense>
          )}

          {page.type === "industry" && (
            <Suspense fallback={<RouteFallback />}>
              <IndustryPage key={page.industry.slug} industry={page.industry} />
            </Suspense>
          )}

          {page.type === "grants" && (
            <Suspense fallback={<RouteFallback />}>
              <GrantsPage />
            </Suspense>
          )}

          {page.type === "custom" && (
            <Suspense fallback={<RouteFallback />}>
              <CustomPage />
            </Suspense>
          )}

          {page.type === "explorer" && (
            <Suspense fallback={<RouteFallback />}>
              <ProductExplorerPage />
            </Suspense>
          )}

          {page.type === "animation" && (
            <Suspense fallback={<RouteFallback />}>
              <AnimationPage />
            </Suspense>
          )}

          {page.type === "explainers" && (
            <Suspense fallback={<RouteFallback />}>
              <ExplainersPage />
            </Suspense>
          )}

          {page.type === "renovation" && (
            <Suspense fallback={<RouteFallback />}>
              <RenovationPage />
            </Suspense>
          )}

          {page.type === "solutions-index" && (
            <Suspense fallback={<RouteFallback />}>
              <SolutionsIndex onAskAi={openChat} />
            </Suspense>
          )}

          {page.type === "solution-page" && (
            <Suspense fallback={<RouteFallback />}>
              <SolutionPage solution={page.solution} onAskAi={openChat} />
            </Suspense>
          )}
        </ProductLinkScope>
      </main>

      {/* /updates has the sign-up itself; one form per page. */}
      <Footer signup={page.type !== "updates"} />

      <StickyCta onVisibilityChange={setCtaBarUp} />

      {AI_CHAT_ENABLED && (
        <AskButton onClick={toggleChat} hidden={ctaBarUp} />
      )}

      {AI_CHAT_ENABLED && chatOpen && (
        <Suspense fallback={null}>
          <AskStartech isOpen={chatOpen} onClose={closeChat} />
        </Suspense>
      )}
    </div>
    </I18nProvider>
  );
}
