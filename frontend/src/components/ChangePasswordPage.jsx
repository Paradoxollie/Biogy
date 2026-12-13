import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BROWSER_API_URL } from '../config';
import { safeRedirect, isDocumentPath } from '../utils/navigation';

function ChangePasswordPage() {
  const { userInfo, login, logout, loadingAuth } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (loadingAuth) {
      return;
    }

    if (!userInfo) {
      navigate('/login', { replace: true });
      return;
    }
  }, [loadingAuth, navigate, userInfo]);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError('Tous les champs sont requis.');
      return;
    }

    if (newPassword.length < 8) {
      setError('Le nouveau mot de passe doit contenir au moins 8 caractères.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Les deux nouveaux mots de passe doivent être identiques.');
      return;
    }

    if (currentPassword === newPassword) {
      setError('Choisis un mot de passe différent du précédent.');
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch(`${BROWSER_API_URL}/auth/change-password`, {
        method: 'POST',
        signal: AbortSignal.timeout(15000),
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`,
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          logout();
          navigate('/login', { replace: true, state: { sessionExpired: true } });
          return;
        }

        throw new Error(data.message || 'Erreur lors du changement de mot de passe');
      }

      login(data.user);
      setSuccess('Mot de passe mis à jour avec succès. Redirection en cours…');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');

      const requested = safeRedirect(location.state?.from || '/');
      const target = requested === '/' ? (data.user.role === 'admin' ? '/admin?onglet=suivi' : '/progression') : requested;
      if (isDocumentPath(target)) window.location.assign(target);
      else navigate(target, { replace: true });
    } catch (requestError) {
      console.error('Erreur lors du changement de mot de passe:', requestError);
      setError(requestError.message || 'Erreur lors du changement de mot de passe');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingAuth) {
    return (
      <div className="container mx-auto max-w-xl px-4 py-10">
        <div className="bg-white rounded-xl shadow-md p-8 text-center">
          <p className="text-ink-700">Chargement de la session…</p>
        </div>
      </div>
    );
  }

  if (!userInfo) {
    return null;
  }

  return (
    <div className="page mx-auto max-w-xl py-6 sm:py-12">
      <div className="mx-auto max-w-xl overflow-hidden rounded-frame border border-surface-line bg-white">
        <div className="border-b border-surface-line bg-biogy-50 px-5 py-5 sm:px-7">
          <p className="break-words text-sm font-semibold text-biogy-800">Mon compte · {userInfo.username}</p>
          <h1 className="mt-3 font-display text-3xl">Choisir un nouveau mot de passe</h1>
          <p className="mt-3 leading-7 text-ink-700">
            {userInfo.mustChangePassword
              ? 'Recopie le code temporaire de ton enseignante. Choisis ensuite le mot de passe qui te permettra de retrouver ta progression.'
              : 'Tu peux remplacer ton code personnel ou ton mot de passe. Après cette modification, utilise ton nouveau mot de passe avec ton pseudo.'}
          </p>
        </div>

        <div className="px-6 py-6">
          {error ? (
            <div role="alert" className="mb-5 notice">
              {error}
            </div>
          ) : null}

          {success ? (
            <div className="mb-5 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-green-700">
              {success}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="currentPassword" className="block text-sm font-medium text-ink-800 mb-1">
                {userInfo.mustChangePassword ? 'Code temporaire' : 'Code personnel ou mot de passe actuel'}
              </label>
              <input
                id="currentPassword"
                type="password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                className="input"
                autoComplete="current-password"
                required
              />
            </div>

            <div>
              <label htmlFor="newPassword" className="block text-sm font-medium text-ink-800 mb-1">
                Nouveau mot de passe
              </label>
              <input
                id="newPassword"
                type="password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                className="input"
                autoComplete="new-password"
                minLength="8"
                maxLength={72}
                required
              />
              <p className="mt-1 text-sm text-ink-600">Utilise au moins 8 caractères.</p>
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-ink-800 mb-1">
                Confirmer le nouveau mot de passe
              </label>
              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                className="input"
                autoComplete="new-password"
                minLength="8"
                maxLength={72}
                required
              />
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary"
              >
                {submitting ? 'Enregistrement…' : 'Enregistrer le mot de passe'}
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="btn-secondary"
              >
                Se déconnecter
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ChangePasswordPage;
