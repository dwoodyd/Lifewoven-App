import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation, Redirect } from "wouter";
import { useEffect, useLayoutEffect } from "react";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { useAuth } from "./_core/hooks/useAuth";
import OnboardingModal from "./components/OnboardingModal";
import PracticeAccessBoundary from "./components/PracticeAccessBoundary";
import { moduleIntroductions } from "./data/practiceAccess";

import { BetaExpiredModal } from "./components/BetaExpiredModal";
import { PWAInstallPrompt } from "./components/PWAInstallPrompt";
import Home from "./pages/Home";
import AlignmentAudit from "./pages/AlignmentAudit";
import Pricing from "./pages/Pricing";
import About from "./pages/About";
import Sources from "./pages/Sources";
import AuthCallback from "./pages/AuthCallback";
import AuthComplete from "./pages/AuthComplete";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import StateModule from "./pages/modules/StateModule";
import StoryModule from "./pages/modules/StoryModule";
import StandardsModule from "./pages/modules/StandardsModule";
import StrategyModule from "./pages/modules/StrategyModule";
import StewardshipModule from "./pages/modules/StewardshipModule";
import PathwayPage from "./pages/PathwayPage";
import PathwaysListing from "./pages/PathwaysListing";
import Journal from "./pages/Journal";
import JournalEntry from "./pages/JournalEntry";
import Goals from "./pages/Goals";
import Oracle from "./pages/Oracle";
import Store from "./pages/Store";
import CourseDetail from "./pages/CourseDetail";
import ProductDetail from "./pages/ProductDetail";
import Community from "./pages/Community";
import ResourceLibrary from "./pages/ResourceLibrary";
import LibraryArticlePage from "./pages/LibraryArticlePage";
import Settings from "./pages/Settings";
import Downloads from "./pages/Downloads";
import Referrals from "./pages/Referrals";
import BetaAccess from "./pages/BetaAccess";
import SubscriptionSuccess from "./pages/SubscriptionSuccess";
import InviteRedeem from "./pages/InviteRedeem";
import Character from "./pages/Character";
import CharacterBook from "./pages/CharacterBook";
import MoodRhythmChart from "./pages/MoodRhythmChart";
import FirstHonestWeek from "./pages/FirstHonestWeek";
import Dimensions from "./pages/Dimensions";
import MyLibrary from "./pages/MyLibrary";
import LibraryReader from "./pages/LibraryReader";
import ReadingBridge from "./pages/ReadingBridge";
import BTWLanding from "./pages/btw/BTWLanding";
import GroundCheck from "./pages/btw/GroundCheck";
import EnterTheGround from "./pages/btw/EnterTheGround";
import ReturnToGround from "./pages/btw/ReturnToGround";
import StateYouEnter from "./pages/btw/StateYouEnter";
import LivingAsHeard from "./pages/btw/LivingAsHeard";
import ThankingFromThere from "./pages/btw/ThankingFromThere";
import WordsWithWeight from "./pages/btw/WordsWithWeight";
import ClosingTheGap from "./pages/btw/ClosingTheGap";
import BTWLibrary from "./pages/btw/BTWLibrary";
import BTWArticlePage from "./pages/btw/BTWArticlePage";
import Terms from "./pages/legal/Terms";
import Privacy from "./pages/legal/Privacy";
import Refunds from "./pages/legal/Refunds";
import Support from "./pages/Support";
import Admin from "./pages/Admin";

function RouterSwitch() {
  return (
    <Switch>
      {/* Public */}
      <Route path="/" component={Home} />
      <Route path="/audit" component={AlignmentAudit} />
      <Route path="/pricing" component={Pricing} />
      <Route path="/about" component={About} />
      <Route path="/sources" component={Sources} />

      {/* Auth */}
      <Route path="/login" component={Login} />
      <Route path="/signin"><Redirect to="/login" replace /></Route>
      <Route path="/signup" component={Login} />
      <Route path="/auth" component={Login} />
      <Route path="/auth/callback" component={AuthCallback} />
      {/* Client-side fallback for cross-domain OAuth handoff (server handles first; this catches SPA-served cases) */}
      <Route path="/api/auth/complete" component={AuthComplete} />

      {/* App */}
      <Route path="/dashboard"><PracticeAccessBoundary><Dashboard /></PracticeAccessBoundary></Route>
      <Route path="/profile" component={Profile} />

      {/* 5S Modules */}
      <Route path="/state"><PracticeAccessBoundary introduction={moduleIntroductions.state}><StateModule /></PracticeAccessBoundary></Route>
      <Route path="/story"><PracticeAccessBoundary introduction={moduleIntroductions.story}><StoryModule /></PracticeAccessBoundary></Route>
      <Route path="/standards"><PracticeAccessBoundary introduction={moduleIntroductions.standards}><StandardsModule /></PracticeAccessBoundary></Route>
      <Route path="/habits"><Redirect to="/standards" replace /></Route>
      <Route path="/strategy"><PracticeAccessBoundary introduction={moduleIntroductions.strategy}><StrategyModule /></PracticeAccessBoundary></Route>
      <Route path="/stewardship"><PracticeAccessBoundary introduction={moduleIntroductions.stewardship}><StewardshipModule /></PracticeAccessBoundary></Route>

      {/* Pathways */}
      <Route path="/pathways" component={PathwaysListing} />
      <Route path="/pathway/:slug"><PracticeAccessBoundary><PathwayPage /></PracticeAccessBoundary></Route>

      {/* The Weave (journal) — /weave is canonical; /journal is legacy redirect only */}
      <Route path="/weave"><PracticeAccessBoundary><Journal /></PracticeAccessBoundary></Route>
      <Route path="/weave/:id" component={JournalEntry} />
      <Route path="/journal"><Redirect to="/weave" replace /></Route>
      <Route path="/journal/:id">{(params: { id: string }) => <Redirect to={`/weave/${params.id}`} replace />}</Route>

      {/* Goals */}
      <Route path="/goals" component={Goals} />

      {/* Oracle */}
      <Route path="/oracle" component={Oracle} />

      {/* Commerce */}
      <Route path="/store" component={Store} />
      <Route path="/course/:id" component={CourseDetail} />
      <Route path="/product/:id" component={ProductDetail} />

      {/* Community */}
      <Route path="/community" component={Community} />

      {/* Character & Growth */}
      <Route path="/character" component={Character} />
      <Route path="/character/:id" component={CharacterBook} />

      {/* Mood Rhythm */}
      <Route path="/mood-rhythm" component={MoodRhythmChart} />
      <Route path="/mood"><Redirect to="/mood-rhythm" replace /></Route>

      {/* Resources */}
      <Route path="/library" component={ResourceLibrary} />
      <Route path="/library/:slug" component={LibraryArticlePage} />
      <Route path="/resources"><Redirect to="/library" replace /></Route>

      {/* Legacy reader and app vocabulary */}
      <Route path="/today"><Redirect to="/dashboard" replace /></Route>
      <Route path="/assessment"><Redirect to="/audit" replace /></Route>
      <Route path="/survey"><Redirect to="/audit" replace /></Route>
      <Route path="/ground-check"><Redirect to="/ground/ground-check" replace /></Route>
      <Route path="/check-in"><Redirect to="/dashboard" replace /></Route>

      {/* Settings */}
      <Route path="/settings" component={Settings} />
      <Route path="/downloads" component={Downloads} />
      <Route path="/referrals" component={Referrals} />
      <Route path="/beta" component={BetaAccess} />
      <Route path="/apply"><Redirect to="/signup" replace /></Route>
      <Route path="/invite/:code" component={InviteRedeem} />
      <Route path="/subscription/success" component={SubscriptionSuccess} />

      {/* First Honest Week */}
      <Route path="/first-honest-week"><PracticeAccessBoundary><FirstHonestWeek /></PracticeAccessBoundary></Route>

      {/* 6 Dimensions Life Map */}
      <Route path="/dimensions"><PracticeAccessBoundary><Dimensions /></PracticeAccessBoundary></Route>

      {/* Personal Library */}
      <Route path="/my-library" component={MyLibrary} />
      <Route path="/my-library/:id" component={LibraryReader} />

      {/* Reading Bridge */}
      <Route path="/reading-bridge" component={ReadingBridge} />

      {/* The Ground (formerly Before the Words) */}
      <Route path="/ground" component={BTWLanding} />
      <Route path="/ground/ground-check"><PracticeAccessBoundary><GroundCheck /></PracticeAccessBoundary></Route>
      <Route path="/ground/enter-the-ground"><PracticeAccessBoundary><EnterTheGround /></PracticeAccessBoundary></Route>
      <Route path="/ground/return"><PracticeAccessBoundary><ReturnToGround /></PracticeAccessBoundary></Route>
      <Route path="/ground/state"><PracticeAccessBoundary><StateYouEnter /></PracticeAccessBoundary></Route>
      <Route path="/ground/prayers"><PracticeAccessBoundary><LivingAsHeard /></PracticeAccessBoundary></Route>
      <Route path="/ground/gratitude"><PracticeAccessBoundary><ThankingFromThere /></PracticeAccessBoundary></Route>
      <Route path="/ground/words"><PracticeAccessBoundary><WordsWithWeight /></PracticeAccessBoundary></Route>
      <Route path="/ground/insights" component={ClosingTheGap} />
      <Route path="/ground/library" component={BTWLibrary} />
      <Route path="/ground/library/:slug" component={BTWArticlePage} />

      {/* Legal & Support */}
      <Route path="/legal/terms" component={Terms} />
      <Route path="/legal/privacy" component={Privacy} />
      <Route path="/legal/refunds" component={Refunds} />
      <Route path="/support" component={Support} />

      {/* Admin */}
      <Route path="/admin" component={Admin} />

      {/* Fallback */}
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function ScrollToTop() {
  const [location] = useLocation();

  useEffect(() => {
    const priorRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    return () => { window.history.scrollRestoration = priorRestoration; };
  }, []);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    const frame = window.requestAnimationFrame(() => window.scrollTo(0, 0));
    const timer = window.setTimeout(() => window.scrollTo(0, 0), 120);
    return () => { window.cancelAnimationFrame(frame); window.clearTimeout(timer); };
  }, [location]);
  return null;
}

function Router() {
  const [location] = useLocation();
  return (
    <>
      <ScrollToTop />
      <div key={location} className="settle-in">
        <RouterSwitch />
      </div>
    </>
  );
}

function App() {
  const { user } = useAuth();
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark" switchable>
        <TooltipProvider>
          <Toaster duration={3000} />
          <BetaExpiredModal />
          <PWAInstallPrompt />
          <OnboardingModal userId={user?.id} />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
