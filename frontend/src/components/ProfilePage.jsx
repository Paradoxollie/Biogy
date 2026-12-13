import React, { useEffect, useState } from 'react';
import { Link, useLocation, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, FileText } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/request';
import { readStorage } from '../utils/storage';

const levelNames = { lycee: 'Lycée', bts: 'BTS', dut: 'DUT / BUT', licence: 'Licence', master: 'Master', doctorat: 'Doctorat', professionnel: 'Professionnel', autre: 'Autre' };
const linkNames = { website: 'Site web', linkedin: 'LinkedIn', twitter: 'Twitter', github: 'GitHub', researchGate: 'ResearchGate' };
const userIdOf = user => typeof user === 'string' ? user : user?._id;

function ProfileView({ userInfo, own, profileId, logout }) {
  const { state } = useLocation();
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [followingBusy, setFollowingBusy] = useState(false);
  const [followError, setFollowError] = useState('');
  const [brokenAvatar, setBrokenAvatar] = useState(false);
  const token = userInfo?.token;
  const returnTo = profileId ? '/profile/' + encodeURIComponent(profileId) : '/profile';

  useEffect(() => {
    let active = true;
    setError(null);
    apiRequest(own ? '/social/profile' : '/social/profile/' + encodeURIComponent(profileId), {
      headers: token ? { Authorization: 'Bearer ' + token } : {},
    }).then(data => { if (active) setProfile(data); }).catch(err => {
      if (!active) return;
      if (err.status === 401 && token) logout();
      else setError(err);
    });
    return () => { active = false; };
  }, [own, profileId, token, logout, attempt]);

  const followers = profile?.followers || [];
  const following = Boolean(userInfo && followers.some(value => userIdOf(value) === userInfo._id));
  async function toggleFollow() {
    if (followingBusy || !token) return;
    setFollowingBusy(true);
    setFollowError('');
    try {
      const data = await apiRequest('/social/profile/' + encodeURIComponent(profileId) + '/follow', {
        method: 'POST', headers: { Authorization: 'Bearer ' + token },
      });
      setProfile(previous => {
        const others = (previous.followers || []).filter(value => userIdOf(value) !== userInfo._id);
        return { ...previous, followers: data.following ? [...others, userInfo._id] : others };
      });
    } catch (err) {
      if (err.status === 401) logout();
      else setFollowError('La modification du suivi a échoué. Réessaie dans un instant.');
    } finally { setFollowingBusy(false); }
  }

  const name = profile?.displayName || profile?.user?.username || 'Membre';
  const avatar = profile?.avatar?.url || (own && readStorage('userAvatars', {})?.[userInfo?._id]);
  const date = profile?.createdAt && new Date(profile.createdAt);
  const fields = [['Spécialisation', profile?.specialization], ['Établissement', profile?.institution], ['Niveau', levelNames[profile?.level]]].filter(([, value]) => value);
  const links = Object.entries(linkNames).filter(([key]) => /^https?:\/\//i.test(profile?.socialLinks?.[key] || ''));
  const teacher = userInfo?.role === 'admin';
  return <section className="page max-w-3xl py-8 md:py-12">
    <Link to="/forum" className="btn-ghost mb-4"><ArrowLeft size={16} aria-hidden="true" />Forum des élèves</Link>
    <h1 className="font-display text-display-md">{own ? 'Mon profil' : 'Profil du membre'}</h1>
    {own && state?.updated && <p className="mt-3 text-biogy-800" role="status">Profil enregistré.</p>}
    {own && <nav aria-label="Mon espace" className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
      <Link to={teacher ? '/admin?onglet=suivi' : '/progression'} className="study-tool">{teacher ? 'Suivi des élèves' : 'Ma progression'} <ArrowRight size={16} /></Link>
      <Link to="/formules" className="study-tool">Mes formules <ArrowRight size={16}/></Link>
      <Link to="/change-password" state={{ from: '/profile' }} className="study-tool">Choisir un nouveau mot de passe</Link>
    </nav>}
    {error ? <div role="alert" className="card mt-5 p-5"><p>{error.status === 403 ? 'Ce profil est privé.' : error.status === 404 ? 'Ce profil est introuvable.' : error.message}</p>
      {![403, 404].includes(error.status) && <button className="btn-secondary mt-3" onClick={() => setAttempt(n => n + 1)}>Réessayer</button>}
    </div> : !profile ? <p className="mt-5" role="status">Chargement du profil…</p> :
      <article className="card mt-5 p-5 sm:p-8">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-biogy-100 text-2xl font-semibold text-biogy-900">
            {avatar && !brokenAvatar ? <img referrerPolicy="no-referrer" src={avatar} alt="" className="h-full w-full object-cover" onError={() => setBrokenAvatar(true)} /> : <span aria-hidden="true">{Array.from(name)[0]?.toLocaleUpperCase('fr')}</span>}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="break-words font-display text-3xl">{name}</h2>
            {profile.user?.username && <p className="break-all text-sm text-ink-600">@{profile.user.username}</p>}
            {own && <p className="mt-1 text-sm font-semibold text-biogy-700">{profile.settings?.privateProfile ? 'Profil privé' : 'Profil public'}</p>}
            {profile.user?.role === 'admin' && <p className="text-sm font-semibold">Administration</p>}
          </div>
          {own ? <Link to="/profile/edit" className="btn-secondary">Modifier mon profil</Link> : token ?
            <button type="button" className="btn-secondary" disabled={followingBusy} aria-pressed={following} onClick={toggleFollow}>{followingBusy ? 'Enregistrement…' : following ? 'Ne plus suivre' : 'Suivre'}</button> :
            <Link to="/login" state={{ from: returnTo }} className="btn-secondary">Se connecter pour suivre</Link>}
        </div>
        {followError && <p role="alert" className="notice mt-3">{followError}</p>}
        <div className="mt-5 flex flex-wrap gap-x-4 gap-y-1 border-t border-surface-line pt-4 text-sm text-ink-600">
          {date && Number.isFinite(date.getTime()) && <span>Membre depuis le {date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</span>}
          <span>{followers.length} abonné{followers.length > 1 ? 's' : ''}</span><span>{profile.following?.length || 0} abonnement{profile.following?.length > 1 ? 's' : ''}</span>
        </div>
        {profile.bio && <div className="mt-6"><h3 className="font-semibold">Présentation</h3><p className="mt-1 whitespace-pre-line break-words leading-7">{profile.bio}</p></div>}
        {fields.length > 0 && <dl className="mt-5 grid gap-3 sm:grid-cols-2">{fields.map(([label, value]) => <div key={label}><dt className="text-sm text-ink-600">{label}</dt><dd className="break-words">{value}</dd></div>)}</dl>}
        {profile.interests?.length > 0 && <div className="mt-5"><h3 className="font-semibold">Centres d’intérêt</h3><p className="break-words">{profile.interests.join(', ')}</p></div>}
        {links.length > 0 && <div className="mt-5"><h3 className="font-semibold">Liens</h3><ul className="mt-1 flex flex-wrap gap-x-4">{links.map(([key, label]) => <li key={key}><a className="underline" href={profile.socialLinks[key]} target="_blank" rel="noopener noreferrer">{label}</a></li>)}</ul></div>}
      </article>}
    {own && <Link className="card mt-4 flex items-center gap-4 p-5 hover:border-biogy-600" to={teacher ? '/admin?onglet=lab' : '/mes-copies'}>
      <FileText size={23} className="shrink-0 text-biogy-700" aria-hidden="true" />
      <div className="flex-1"><strong>{teacher ? 'Corriger les TP' : 'Mes TP envoyés'}</strong>
        <p className="mt-1 text-sm text-ink-600">{teacher ? 'Consulter les travaux remis par les élèves.' : 'Retrouver mes envois et lire les retours du professeur.'}</p></div>
      <ArrowRight size={17} aria-hidden="true" />
    </Link>}
  </section>;
}

export default function ProfilePage() {
  const { userId } = useParams();
  const { userInfo, loadingAuth, logout } = useAuth();
  if (loadingAuth) return <p className="page py-8" role="status">Chargement du profil…</p>;
  if (!userId && !userInfo) return <Navigate to="/login?redirect=%2Fprofile" replace />;
  const own = !userId || userInfo?._id === userId;
  return <ProfileView key={JSON.stringify([userId, userInfo?._id])} own={own} profileId={userId} userInfo={userInfo} logout={logout} />;
}
