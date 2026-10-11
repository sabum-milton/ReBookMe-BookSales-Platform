import { useCallback, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../../lib/supabase';
import { AdminDashboard } from './AdminDashboard';
import { Loader2, Lock, LogOut, ShieldAlert } from 'lucide-react';

type AccessState = 'checking' | 'signed-out' | 'forbidden' | 'authorized';

const inputClass =
  'w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent';

export function AdminGate() {
  const [access, setAccess] = useState<AccessState>('checking');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resolveAccess = useCallback(async (session: Session | null) => {
    if (!session) {
      setAccess('signed-out');
      return;
    }

    const { data, error: roleError } = await supabase.rpc('is_moderator');
    if (roleError) {
      setAccess('forbidden');
      return;
    }
    setAccess(data ? 'authorized' : 'forbidden');
  }, []);

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (active) void resolveAccess(data.session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      (async () => {
        if (active) await resolveAccess(session);
      })();
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [resolveAccess]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });

    if (signInError) {
      setError(signInError.message);
      setSubmitting(false);
      return;
    }

    const { data } = await supabase.auth.getSession();
    await resolveAccess(data.session);
    setSubmitting(false);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setPassword('');
    setAccess('signed-out');
  };

  if (access === 'checking') {
    return (
      <div className="max-w-md mx-auto bg-white rounded-2xl border border-gray-100 shadow-sm p-8 sm:p-10 text-center">
        <Loader2 className="w-8 h-8 text-orange-600 animate-spin mx-auto mb-4" />
        <p className="text-gray-600">Checking your access...</p>
      </div>
    );
  }

  if (access === 'forbidden') {
    return (
      <div className="max-w-md mx-auto bg-white rounded-2xl border border-gray-100 shadow-sm p-8 sm:p-10 text-center">
        <div className="w-14 h-14 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-5">
          <ShieldAlert className="w-7 h-7 text-red-600" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Not an administrator</h2>
        <p className="text-gray-600 text-sm mb-6">
          This account does not have administrator access to ReBookMe.
        </p>
        <button
          onClick={handleSignOut}
          className="inline-flex items-center gap-2 bg-gray-900 hover:bg-gray-800 text-white font-semibold px-5 py-2.5 rounded-lg transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    );
  }

  if (access === 'signed-out') {
    return (
      <div className="max-w-md mx-auto bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 bg-orange-100 rounded-xl flex items-center justify-center">
            <Lock className="w-5 h-5 text-orange-600" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Administrator Sign In</h2>
            <p className="text-sm text-gray-600">ReBookMe review dashboard</p>
          </div>
        </div>

        <form onSubmit={handleSignIn} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
            <input
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
              placeholder="Your password"
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 bg-orange-600 hover:bg-orange-700 text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    );
  }

  return <AdminDashboard onSignOut={handleSignOut} />;
}
