import { lazy, Suspense, useState, useEffect, useCallback, useRef } from 'react';
import { Navbar, type NavPage } from './components/layout/Navbar';
import { AppShell } from './components/layout/AppShell';
import { scrollTop } from './components/layout/scrollTop';
import { HomeView } from './components/home/HomeView';
import { SqlQuestionsView } from './components/ide/SqlQuestionsView';
import { ResourcesView } from './components/resources/ResourcesView';
import { ProfileView } from './components/profile/ProfileView';
import { LoginView } from './components/auth/LoginView';
import { 
  loadUserProfile, 
  saveUserProfile, 
  loadUserProgress, 
  saveUserProgress,
  mergeProgress,
  CHALLENGE_KEY,
  setStudyMark,
  toggleStudyMark
} from './services/storage';
import { 
  subscribeToAuthState, 
  loadProgressFromFirebase, 
  syncProgressToFirebase,
  signOutUser,
  type CloudResult
} from './services/firebase';
import { SyncBanner, type SyncState } from './components/common/SyncBanner';
import { FROM_CHALLENGE } from './services/challenge';
import { getSqlEngine } from './services/sqlEngine';
import type { UserProfile, UserProgress } from './types';

// Loaded on first visit, so the notes do not slow down the home page.
const DsaView = lazy(() => import('./components/dsa/DsaView').then((m) => ({ default: m.DsaView })));
const ChallengeView = lazy(() => import('./components/challenge/ChallengeView').then((m) => ({ default: m.ChallengeView })));
const ComplexityView = lazy(() => import('./components/complexity/ComplexityView').then((m) => ({ default: m.ComplexityView })));
const CoreView = lazy(() => import('./components/core/CoreView').then((m) => ({ default: m.CoreView })));

export function App() {
  // Determine initial page from URL pathname
  const getInitialPage = (): NavPage => {
    const path = window.location.pathname.toLowerCase();
    if (path.startsWith('/dsa')) return 'dsa';
    if (path.startsWith('/core')) return 'core';
    if (path.startsWith('/complexity')) return 'complexity';
    if (path.startsWith('/challenge')) return 'challenge';
    if (path === '/questions' || path.startsWith('/questions')) return 'questions';
    if (path === '/resources' || path.startsWith('/resources')) return 'resources';
    if (path === '/profile' || path.startsWith('/profile')) return 'profile';
    if (path === '/login' || path.startsWith('/login')) return 'login';
    return 'home';
  };

  const initialProfile = loadUserProfile();
  const [currentPage, setCurrentPage] = useState<NavPage>(getInitialPage);
  const [activeQuestionId, setActiveQuestionId] = useState<number | null>(null);
  // Changes on every navigation, so a navbar link resets a page that is already open.
  const [visit, setVisit] = useState(0);
  const [userProfile, setUserProfile] = useState<UserProfile>(initialProfile);
  const [userProgress, setUserProgress] = useState<UserProgress>(() => loadUserProgress());

  // Preload SQLite WebAssembly engine in background on launch
  useEffect(() => {
    getSqlEngine().catch((err) => {
      console.warn('SQLite engine background preloading:', err);
    });
  }, []);

  // Listen to browser back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPage(getInitialPage());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Cloud sync status for signed-in users (shown in a banner when it fails)
  const [syncState, setSyncState] = useState<SyncState>({ status: 'idle' });
  const signedInUidRef = useRef<string | null>(null);

  const applyCloudResult = (result: CloudResult) => {
    setSyncState(
      result.ok
        ? { status: 'synced', at: new Date() }
        : { status: 'error', code: result.code, message: result.message }
    );
  };

  /** Pushes the latest stored progress (including drafts) to the cloud. */
  const pushToCloud = useCallback(async () => {
    const uid = signedInUidRef.current;
    if (!uid) return;
    setSyncState((s) => ({ ...s, status: 'syncing' }));
    applyCloudResult(await syncProgressToFirebase(uid, loadUserProgress()));
  }, []);

  /** Save locally, then to the cloud when signed in. */
  const persistProgress = useCallback(
    (updated: UserProgress) => {
      saveUserProgress(updated);
      setUserProgress(loadUserProgress());
      void pushToCloud();
    },
    [pushToCloud]
  );

  const handleToggleStudy = useCallback(
    (key: string) => persistProgress(toggleStudyMark(loadUserProgress(), key)),
    [persistProgress]
  );

  const handleMarkStudy = useCallback(
    (key: string, done: boolean) => persistProgress(setStudyMark(loadUserProgress(), key, done)),
    [persistProgress]
  );

  // Retry a failed sync when the connection or the tab comes back.
  useEffect(() => {
    const retry = () => {
      if (syncState.status === 'error') void pushToCloud();
    };
    window.addEventListener('online', retry);
    window.addEventListener('focus', retry);
    return () => {
      window.removeEventListener('online', retry);
      window.removeEventListener('focus', retry);
    };
  }, [syncState.status, pushToCloud]);

  // Listen to Firebase Auth state changes
  useEffect(() => {
    const unsubscribe = subscribeToAuthState(async (profile) => {
      if (profile && !profile.isGuest) {
        signedInUidRef.current = profile.id;
        setUserProfile(profile);
        saveUserProfile(profile);
        setSyncState({ status: 'syncing' });

        // Merge cloud and local progress so nothing from either side is lost.
        const { progress: cloudProgress, result } = await loadProgressFromFirebase(profile.id);
        const merged = mergeProgress(loadUserProgress(), cloudProgress);
        saveUserProgress(merged);
        setUserProgress(loadUserProgress());

        if (!result.ok) {
          // Could not read the cloud copy: do not overwrite it, just report.
          applyCloudResult(result);
          return;
        }
        applyCloudResult(await syncProgressToFirebase(profile.id, loadUserProgress()));
      } else {
        signedInUidRef.current = null;
        setSyncState({ status: 'idle' });
        const guest = loadUserProfile();
        setUserProfile(guest);
        // Persist local progress for guest (never wipe solved problems)
        setUserProgress(loadUserProgress());
      }
    });

    return () => unsubscribe();
  }, []);

  /** `trackId` is a SQL track, or the problem slug on the DSA page. */
  const handleNavigate = (page: NavPage, questionId?: number, trackId?: string) => {
    if (typeof questionId === 'number') {
      setActiveQuestionId(questionId);
    } else if (page === 'questions' && !questionId) {
      // If clicking "Problems" directly, open the problems list
      setActiveQuestionId(null);
    }

    setCurrentPage(page);
    setVisit((v) => v + 1);

    // Update browser URL without reload
    const targetPath = page === 'home' ? '/' : trackId && (page === 'dsa' || page === 'resources') ? `/${page}/${trackId}` : `/${page}`;
    if (window.location.pathname !== targetPath) {
      const isProblem = page === 'dsa' ? !!trackId : page === 'questions' && !!questionId;
      window.history.pushState(currentPage === 'challenge' && isProblem ? FROM_CHALLENGE : {}, '', targetPath);
    }

    scrollTop();
  };

  const handleSignOut = async () => {
    await signOutUser();
    const guest: UserProfile = {
      id: 'guest_' + Math.random().toString(36).substring(2, 9),
      username: 'Guest',
      email: 'guest@nytdev.dev',
      avatarUrl: '',
      memberSince: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      isGuest: true,
    };
    setUserProfile(guest);
    saveUserProfile(guest);
    setUserProgress(loadUserProgress());
  };

  const handleOpenAuth = () => {
    handleNavigate('login');
  };

  const pages = (
    <>
      {/* Page 1: Home (/) */}
      {currentPage === 'home' && (
        <HomeView
          progress={userProgress}
          onNavigate={handleNavigate}
        />
      )}

      {/* DSA patterns (/dsa), the 40-day challenge (/challenge) and core subject notes (/core) */}
      <Suspense fallback={<p className={`p-10 text-center nb-muted ${currentPage === 'core' ? 'ap-full' : ''}`}>Loading…</p>}>
        {currentPage === 'dsa' && <DsaView key={visit} progress={userProgress} onMark={handleMarkStudy} onChallenge={() => handleNavigate('challenge')} />}
        {currentPage === 'challenge' && <ChallengeView progress={userProgress} onNavigate={handleNavigate} onAccept={() => handleMarkStudy(CHALLENGE_KEY, true)} />}
        {currentPage === 'complexity' && <ComplexityView key={visit} />}
        {currentPage === 'core' && <CoreView key={visit} progress={userProgress} onToggle={handleToggleStudy} />}
      </Suspense>

      {/* Page 2: SQL Questions (/questions) */}
      {currentPage === 'questions' && (
        <SqlQuestionsView
          key={visit}
          initialQuestionId={activeQuestionId}
          progress={userProgress}
          profile={userProfile}
          onNavigate={handleNavigate}
          onProgressUpdated={persistProgress}
          onOpenGoogleAuth={() => handleOpenAuth()}
        />
      )}

      {/* Page 3: SQL Resources (/resources) */}
      {currentPage === 'resources' && (
        <ResourcesView
          key={visit}
          onNavigate={handleNavigate} 
          progress={userProgress}
        />
      )}

      {/* Page 4: Profile (/profile) */}
      {currentPage === 'profile' && (
        <ProfileView
          profile={userProfile}
          progress={userProgress}
          onNavigate={handleNavigate}
          onOpenGoogleAuth={() => handleOpenAuth()}
          onSignOut={handleSignOut}
        />
      )}

      {/* Page 5: Dedicated Login Page (/login) */}
      {currentPage === 'login' && (
        <LoginView onNavigate={handleNavigate} />
      )}
    </>
  );
  const syncNotice = !userProfile.isGuest && <SyncBanner state={syncState} onRetry={pushToCloud} />;

  // Practice pages sit in the app frame. The public pages scroll under a floating bar.
  if (currentPage === 'home' || currentPage === 'challenge' || currentPage === 'login') {
    return (
      <div className="min-h-screen nb-page antialiased flex flex-col relative">
        <Navbar currentPage={currentPage} onNavigate={handleNavigate} profile={userProfile} onSignOut={handleSignOut} />
        {syncNotice}
        <main className="flex-1 w-full flex flex-col">{pages}</main>
      </div>
    );
  }
  return (
    <div className="nb-page antialiased">
      <AppShell currentPage={currentPage} onNavigate={handleNavigate} profile={userProfile} progress={userProgress} onSignOut={handleSignOut} notice={syncNotice}>
        {pages}
      </AppShell>
    </div>
  );
}

export default App;
