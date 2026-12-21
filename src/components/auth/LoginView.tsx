import React, { useState } from 'react';
import { signInWithGoogle, isFirebaseConfigured } from '../../services/firebase';
import type { NavPage } from '../layout/Navbar';
import { AlertCircle, Cloud, CheckCircle2, Flame } from 'lucide-react';

interface LoginViewProps {
  onNavigate: (page: NavPage, questionId?: number, trackId?: string) => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onNavigate }) => {
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const isConfigured = isFirebaseConfigured();

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const { user, error } = await signInWithGoogle();
      if (error) {
        setErrorMessage(error.message);
      } else if (user) {
        onNavigate('profile');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'An unexpected error occurred during Google sign-in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center p-6 sm:p-12 min-h-screen nb-dots">
      <div className="w-full max-w-xl nb-card nb-card-accent overflow-hidden" style={{ boxShadow: '10px 10px 0 0 var(--nb-accent-shadow)' }}>
        <div className="nb-head nb-head-violet">
          <span>✦ Hey there, welcome</span>
          <span className="text-[10px]">Sign in</span>
        </div>

        <div className="p-8 sm:p-10 space-y-7">
          <div className="space-y-4">
            <h1 className="font-display text-3xl sm:text-4xl uppercase leading-tight nb-text">The database doesn't lie.</h1>
            <span className="nb-highlight font-display text-2xl sm:text-3xl uppercase -rotate-1">Your query might.</span>
            <p className="font-sans text-base font-medium pt-2 nb-muted">Write it. Run it. Prove it.</p>
          </div>

          <ul className="space-y-2.5">
            {[
              [CheckCircle2, 'Keep every solved problem'],
              [Cloud, 'Sync progress across devices'],
              [Flame, 'Track your streak and XP'],
            ].map(([Icon, text]: any) => (
              <li key={text} className="flex items-center gap-2.5 font-sans text-sm font-semibold nb-text">
                <span className="nb-check nb-check-on">
                  <Icon className="w-3.5 h-3.5" />
                </span>
                {text}
              </li>
            ))}
          </ul>

          {!isConfigured && (
            <div className="p-3 flex items-start gap-2 font-mono text-xs font-bold nb-tag-fail" style={{ border: '2px solid' }}>
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              Firebase credentials not detected in .env
            </div>
          )}
          {errorMessage && (
            <div role="alert" className="p-3 flex items-start gap-2 font-mono text-xs font-bold nb-tag-fail" style={{ border: '2px solid' }}>
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              {errorMessage}
            </div>
          )}

          <button onClick={handleGoogleSignIn} disabled={loading} className="nb-btn nb-btn-primary nb-btn-lg w-full">
            <svg className="w-5 h-5 shrink-0 fill-current" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
            </svg>
            {loading ? 'Connecting…' : 'Continue with Google'}
          </button>
        </div>
      </div>
    </div>
  );
};
