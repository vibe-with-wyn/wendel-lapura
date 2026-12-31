import { lazy, Suspense, useEffect, useState } from 'react';
import { portfolioData } from './data/portfolioData';
import Header from './components/Header';
import Hero from './components/Hero';
import PwaUpdateBanner from './components/PwaUpdateBanner';
import { AudienceModeProvider, useAudienceMode } from './context/AudienceModeContext';
import { getProjectForMode } from './data/simplePortfolioData';
import { initBugCursorFlight } from './utils/bugCursorFlight';
import { watchServiceWorkerUpdates } from './utils/pwaUpdate';

const ProjectsSection = lazy(() => import('./components/ProjectsSection'));
const ExperienceAndAbout = lazy(() => import('./components/ExperienceAndAbout'));
const AwardsAndContact = lazy(() => import('./components/AwardsAndContact'));
const Footer = lazy(() => import('./components/Footer'));
const WelcomeModal = lazy(() => import('./components/WelcomeModal'));
const ChatWidget = lazy(() => import('./components/ChatWidget'));
const JourneyPage = lazy(() => import('./components/JourneyPage'));
const ProjectDetailPage = lazy(() => import('./components/ProjectDetailPage'));

function parseRoute() {
  const path = window.location.pathname;
  if (path.startsWith('/journey')) {
    return { view: 'journey', projectId: null };
  }
  const projMatch = path.match(/^\/projects\/([^/]+)/);
  if (projMatch) {
    return { view: 'project', projectId: decodeURIComponent(projMatch[1]) };
  }
  return { view: 'home', projectId: null };
}

const THEME_STORAGE_KEY = 'wendel_theme';

function getInitialDark() {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
  } catch {
    return false;
  }
}

function AppContent() {
  const { isSimple } = useAudienceMode();
  const [dark, setDark] = useState(getInitialDark);
  const [route, setRoute] = useState(() => parseRoute());
  const [journeyTargetYear, setJourneyTargetYear] = useState(null);
  const [pendingUpdate, setPendingUpdate] = useState(null);

  useEffect(() => {
    return watchServiceWorkerUpdates((applyUpdate) => {
      setPendingUpdate(() => applyUpdate);
    });
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (dark) {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', dark ? '#0e0f12' : '#ffffff');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, dark ? 'dark' : 'light');
    } catch {
      // Ignore storage write restrictions
    }
  }, [dark]);

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === THEME_STORAGE_KEY) {
        setDark(e.newValue === 'dark');
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    const onPopState = () => setRoute(parseRoute());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => initBugCursorFlight(), []);

  useEffect(() => {
    if (route.view === 'journey') {
      document.title = isSimple
        ? 'My Story (2023-2026) · Wendel Lapura'
        : 'Journey (2023-2026) · Full-Stack Dev';
      return;
    }
    if (route.view === 'project') {
      const rawProj =
        portfolioData.projects.find((p) => p.id === route.projectId) ||
        portfolioData.projects[0];
      const proj = rawProj ? getProjectForMode(rawProj, isSimple) : null;
      document.title = proj
        ? `${proj.title} · ${isSimple ? 'Project Overview' : 'Case Study'}`
        : isSimple
          ? 'Project Overview'
          : 'Case Study · Full-Stack Dev';
      return;
    }
    document.title = 'Developing Solutions, Not Just Software';
  }, [route, isSimple]);

  const navigateToHomeSection = (hash = '#top') => {
    const cleanHash = hash.startsWith('#') ? hash : `#${hash}`;
    const url = cleanHash === '#top' ? '/' : `/${cleanHash}`;
    window.history.pushState({}, '', url);
    setRoute({ view: 'home', projectId: null });

    if (cleanHash === '#top') {
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      return;
    }

    const targetId = cleanHash.slice(1);
    const alignToTarget = (attemptsLeft = 40) => {
      const target = document.getElementById(targetId);
      if (!target) {
        if (attemptsLeft > 0) {
          window.setTimeout(() => alignToTarget(attemptsLeft - 1), 50);
        }
        return;
      }

      target.scrollIntoView({ behavior: 'smooth', block: 'start' });

      // Re-align after deferred off-screen sections expand to their true heights
      [350, 750, 1200].forEach((delay) => {
        window.setTimeout(() => {
          const el = document.getElementById(targetId);
          if (!el) return;
          const top = el.getBoundingClientRect().top;
          if (Math.abs(top - 64) > 36) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, delay);
      });
    };

    window.requestAnimationFrame(() => alignToTarget());
  };

  const navigateToJourney = (year = null) => {
    const targetYear = typeof year === 'string' ? year : null;
    window.history.pushState({}, '', targetYear ? `/journey#y${targetYear}` : '/journey');
    setJourneyTargetYear(targetYear);
    setRoute({ view: 'journey', projectId: null });
  };

  const navigateToProject = (projectId) => {
    window.history.pushState({}, '', `/projects/${projectId}`);
    setRoute({ view: 'project', projectId });
  };

  if (route.view === 'journey') {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]" />
        }
      >
        <JourneyPage
          data={portfolioData}
          dark={dark}
          onToggleTheme={() => setDark((d) => !d)}
          onBack={() => navigateToHomeSection('#about')}
          initialYear={journeyTargetYear}
        />
        <ChatWidget data={portfolioData} />
        {pendingUpdate && (
          <PwaUpdateBanner
            onRefresh={pendingUpdate}
            onDismiss={() => setPendingUpdate(null)}
          />
        )}
      </Suspense>
    );
  }

  if (route.view === 'project') {
    const projects = portfolioData.projects;
    const currentIdx = projects.findIndex((p) => p.id === route.projectId);
    const safeIdx = currentIdx !== -1 ? currentIdx : 0;
    const activeProject = projects[safeIdx];
    const prevProject =
      projects.length > 1
        ? projects[(safeIdx - 1 + projects.length) % projects.length]
        : null;
    const nextProject =
      projects.length > 1
        ? projects[(safeIdx + 1) % projects.length]
        : null;

    return (
      <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-200 ease-google">
        <Header
          dark={dark}
          onToggleTheme={() => setDark((d) => !d)}
          resumePath={portfolioData.profile.resumePath}
          onSectionClick={navigateToHomeSection}
        />

        <main>
          <Suspense
            fallback={<div className="min-h-[70vh] bg-[var(--bg-primary)]" />}
          >
            <ProjectDetailPage
              project={activeProject}
              prevProject={prevProject}
              nextProject={nextProject}
              onBackToProjects={() => navigateToHomeSection('#projects')}
              onSelectProject={navigateToProject}
              onContactClick={() => navigateToHomeSection('#contact')}
            />
          </Suspense>
        </main>

        <Footer
          profile={portfolioData.profile}
          contact={portfolioData.contact}
          onOpenJourney={navigateToJourney}
          onOpenProject={navigateToProject}
          onSectionClick={navigateToHomeSection}
        />

        <Suspense fallback={null}>
          <ChatWidget data={portfolioData} />
        </Suspense>
        {pendingUpdate && (
          <PwaUpdateBanner
            onRefresh={pendingUpdate}
            onDismiss={() => setPendingUpdate(null)}
          />
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-200 ease-google">
      <Header
        dark={dark}
        onToggleTheme={() => setDark((d) => !d)}
        resumePath={portfolioData.profile.resumePath}
        onSectionClick={navigateToHomeSection}
      />

      <main>
        <Hero
          profile={portfolioData.profile}
          projects={portfolioData.projects}
          onOpenProject={navigateToProject}
        />
        <Suspense fallback={<div id="projects" className="min-h-[600px]" />}>
          <ProjectsSection
            projects={portfolioData.projects}
            githubUrl={portfolioData.contact.github}
            githubHandle={portfolioData.contact.githubHandle}
            onOpenProject={navigateToProject}
            onContactClick={() => navigateToHomeSection('#contact')}
          />
        </Suspense>
        <Suspense fallback={<div id="experience" className="min-h-[600px]" />}>
          <ExperienceAndAbout
            experience={portfolioData.experience}
            timeline={portfolioData.timeline}
            techStack={portfolioData.techStack}
            onOpenJourney={navigateToJourney}
          />
        </Suspense>
        <Suspense fallback={<div id="awards" className="min-h-[600px]" />}>
          <AwardsAndContact
            education={portfolioData.education}
            credentials={portfolioData.credentials}
            contact={portfolioData.contact}
            resumePath={portfolioData.profile.resumePath}
          />
        </Suspense>
      </main>

      <Suspense fallback={null}>
        <Footer
          profile={portfolioData.profile}
          contact={portfolioData.contact}
          onOpenJourney={navigateToJourney}
          onOpenProject={navigateToProject}
          onSectionClick={navigateToHomeSection}
        />
        <ChatWidget data={portfolioData} />
        <WelcomeModal
          contact={portfolioData.contact}
          resumePath={portfolioData.profile.resumePath}
          onGoToContact={() => navigateToHomeSection('#contact')}
        />
      </Suspense>
      {pendingUpdate && (
        <PwaUpdateBanner
          onRefresh={pendingUpdate}
          onDismiss={() => setPendingUpdate(null)}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AudienceModeProvider>
      <AppContent />
    </AudienceModeProvider>
  );
}
