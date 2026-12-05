// Reel « Coiffeurs, barbiers » — vertical 1080 × 1920, 30 i/s, ≈ 27 s, sans son (musique à ajouter dans Instagram).
// Tout le texte important reste dans la bande centrale 4:5 (y 300 → 1500) : lisible dans le fil, la grille et les Reels.
// Vidéos libres de droits = ambiance (jamais présentées comme des réalisations). Le vrai travail montré : l'enregistrement d'écran du site de barbier.
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Sequence, OffthreadVideo, Freeze, staticFile, useCurrentFrame, interpolate, spring, Easing, delayRender, continueRender } from 'remotion';
import studio from '../../../config/studio.json';

const { papier: P, nuit: N, accent: A } = studio.couleurs;
const AMBRE = '#FFB23E', ROSE = '#FF3D7F';
const EASE = Easing.bezier(0.16, 1, 0.3, 1);
const ig = '@' + (studio.contact.instagram || '');
const prixMin = Math.min(...studio.tarifs.formules.map((f) => f.prix));
const eur = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' €';
// Enregistrement du site (clips3/site.mp4) : 1re image utilisée, pose au début (images), dernière image jouée + 1.
// Version complète : l'accueil (bouton « Réserver ») reste figé le temps de la 1re bulle.
// Version discrète : on démarre au simulateur ; l'adresse et les avis du salon (haut du site) ne sont jamais montrés.
const SITE = { complet: { debut: 0, t0: 44, fin: 241 }, discret: { debut: 56, t0: 18, fin: 241 } };
const POSE_TICKET = 47; // pose finale sur le ticket (images)
// [début, durée] de chaque scène, en images (30 par seconde)
const plan = (discret) => {
  const s = SITE[discret ? 'discret' : 'complet'];
  const durees = [['hook', 80], ['fete1', 46], ['fete2', 48], ['tel', 78], ['regarde', 66], ['site', s.t0 + s.fin - s.debut + POSE_TICKET], ['pitch', 72], ['cta', 80]];
  const S = {};
  let t = 0;
  for (const [k, n] of durees) { S[k] = [t, n]; t += n; }
  return { S, total: t };
};
export const DUREE_COIFFEURS = plan(false).total;
export const DUREE_COIFFEURS_DISCRET = plan(true).total;

const ease = (f, a, b, from = 0, to = 1) => interpolate(f, [a, b], [from, to], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE });
const pop = (f, at) => spring({ frame: f - at, fps: 30, config: { damping: 13, mass: 0.6, stiffness: 180 } });
const display = { fontFamily: 'J', fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 0.95 };
const text = { fontFamily: 'I', fontWeight: 500 };
const hand = { fontFamily: 'H', fontWeight: 700 };
const shadow = '0 10px 40px rgba(0,0,0,.55)';

const useFonts = () => {
  const [h] = useState(() => delayRender('polices'));
  useEffect(() => {
    const list = [new FontFace('J', `url(${staticFile('fonts/jakarta-800.woff2')})`, { weight: '800' }),
      new FontFace('I', `url(${staticFile('fonts/inter-500.woff2')})`, { weight: '500' }),
      new FontFace('I', `url(${staticFile('fonts/inter-600.woff2')})`, { weight: '600' }),
      new FontFace('H', `url(${staticFile('fonts/caveat-700.woff2')})`, { weight: '700' })];
    Promise.all(list.map((x) => x.load().then((y) => document.fonts.add(y)))).then(() => continueRender(h));
  }, [h]);
};

// ---------- éléments communs ----------
const Bg = ({ src, f, dur, dark = 0.5, blur = 0, zoom = [1.12, 1] }) => (
  <AbsoluteFill style={{ overflow: 'hidden', background: N }}>
    <OffthreadVideo src={staticFile('clips3/' + src)} muted style={{ width: '100%', height: '100%', objectFit: 'cover', filter: blur ? `blur(${blur}px)` : undefined, transform: `scale(${interpolate(f, [0, dur], zoom)})` }} />
    <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(11,19,36,${dark * 0.8}), rgba(11,19,36,${dark}) 50%, rgba(11,19,36,${Math.min(0.95, dark + 0.25)}))` }} />
  </AbsoluteFill>
);
const Grid = ({ o = 0.5 }) => (
  <AbsoluteFill style={{ opacity: o, backgroundImage: 'linear-gradient(rgba(245,243,238,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(245,243,238,.07) 1px,transparent 1px)', backgroundSize: '90px 90px', maskImage: 'radial-gradient(ellipse 70% 55% at 50% 45%,#000 20%,transparent 75%)', WebkitMaskImage: 'radial-gradient(ellipse 70% 55% at 50% 45%,#000 20%,transparent 75%)' }} />
);
// mots qui montent un par un ; « br » force un retour à la ligne
const Words = ({ f, words, start = 0, step = 4, style, accent = [] }) => (
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0 0.24em', ...style }}>
    {words.map((w, i) => {
      if (w === 'br') return <span key={i} style={{ flexBasis: '100%', height: 0 }} />;
      const p = ease(f, start + i * step, start + i * step + 16);
      return <span key={i} style={{ overflow: 'hidden', display: 'inline-block', paddingBottom: '0.12em' }}><span style={{ display: 'inline-block', transform: `translateY(${(1 - p) * 110}%)`, color: accent.includes(i) ? A : undefined }}>{w}</span></span>;
    })}
  </div>
);
const Wipe = ({ f, at, dir = 1 }) => {
  const p = interpolate(f, [at, at + 7, at + 14], [0, 1, 2], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE });
  if (p <= 0 || p >= 2) return null;
  const x = p <= 1 ? (1 - p) * 100 * dir : -(p - 1) * 100 * dir;
  return <AbsoluteFill style={{ transform: `translateX(${x}%) skewX(-8deg)`, background: `linear-gradient(90deg, ${AMBRE}, ${A} 45%, ${ROSE})`, width: '130%', left: '-15%' }} />;
};
const Kicker = ({ f, at = 0, children, style }) => {
  const p = ease(f, at, at + 14);
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 14, ...text, fontWeight: 600, fontSize: 30, letterSpacing: '0.16em', color: P, background: 'rgba(11,19,36,.55)', border: '2px solid rgba(245,243,238,.25)', borderRadius: 99, padding: '14px 26px', opacity: p, transform: `translateY(${(1 - p) * 20}px)`, ...style }}>
      <span style={{ width: 14, height: 14, borderRadius: 99, background: A }} />{children}
    </div>
  );
};

// Monogramme NY qui se dessine (fin)
const NY = ({ f, size = 240, start = 0 }) => {
  const d = (a, b) => ease(f, start + a, start + b);
  const n = d(0, 24), y1 = d(8, 30), y2 = d(14, 34);
  const beat = interpolate(f, [start + 36, start + 44, start + 54], [1, 1.07, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} style={{ overflow: 'visible', transform: `scale(${beat})` }}>
      <defs><mask id="mc" maskUnits="userSpaceOnUse" x="-40" y="-10" width="200" height="140"><rect x="-40" y="-10" width="200" height="140" fill="#fff" /><path d="M54 22 78 62" stroke="#000" strokeWidth="22" pathLength="1" strokeDasharray="1 1" strokeDashoffset={1 - y2} opacity={y2 > 0 ? 1 : 0} /></mask></defs>
      <g fill="none" strokeWidth="12">
        <g mask="url(#mc)"><path d="M18 98V22l48 76V40" stroke={P} pathLength="1" strokeDasharray="1 1" strokeDashoffset={1 - n} opacity={n > 0 ? 1 : 0} /></g>
        <path d="M102 22 78 62v36" stroke={A} pathLength="1" strokeDasharray="1 1" strokeDashoffset={1 - y1} opacity={y1 > 0 ? 1 : 0} />
        <path d="M54 22 78 62" stroke={A} pathLength="1" strokeDasharray="1 1" strokeDashoffset={1 - y2} opacity={y2 > 0 ? 1 : 0} />
      </g>
    </svg>
  );
};

// ---------- scènes ----------
// 1. Accroche : « Décembre, c'est ton mois. » sur un dégradé à la tondeuse
const SceneHook = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Bg src="tondeuse.mp4" f={f} dur={78} dark={0.42} zoom={[1.22, 1.04]} />
      <AbsoluteFill style={{ padding: '330px 80px 0' }}>
        <Kicker f={f} at={0} style={{ alignSelf: 'flex-start' }}>COIFFEURS · BARBIERS</Kicker>
        <Words f={f} start={6} step={5} words={['Décembre,', 'br', 'c’est', 'ton', 'mois.']} accent={[3, 4]} style={{ ...display, fontSize: 168, color: P, marginTop: 44, textShadow: shadow }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
// 2. Les fêtes (ambiance) : deux plans courts
const SceneFete = ({ src, words, accent = [] }) => {
  const f = useCurrentFrame();
  const punch = interpolate(f, [0, 6], [1.18, 1.06], { extrapolateRight: 'clamp', easing: EASE });
  return (
    <AbsoluteFill>
      <Bg src={src} f={f} dur={48} dark={0.5} zoom={[punch, punch - 0.04]} />
      <AbsoluteFill style={{ justifyContent: 'center', padding: '0 80px' }}>
        <Words f={f} start={0} step={3} words={words} accent={accent} style={{ ...display, fontSize: 132, color: P, textShadow: shadow }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
// 3. « Et tes clients réservent depuis leur téléphone. »
const SceneTel = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Bg src="shampoing.mp4" f={f} dur={78} dark={0.5} zoom={[1.15, 1.02]} />
      <AbsoluteFill style={{ justifyContent: 'center', padding: '0 80px' }}>
        <Words f={f} start={2} step={4} words={['Et', 'tes', 'clients', 'br', 'réservent', 'br', 'depuis', 'leur', 'br', 'téléphone.']} accent={[9]} style={{ ...display, fontSize: 128, color: P, textShadow: shadow }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
// 4. Transition vers le vrai travail
const SceneRegarde = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: N, justifyContent: 'center', padding: '0 80px' }}>
      <Grid />
      <Words f={f} start={2} step={4} words={['Regarde', 'br', 'ce', 'qu’on', 'a', 'créé', 'br', 'pour', 'un', 'barbier.']} accent={[5]} style={{ ...display, fontSize: 120, color: P }} />
      <div style={{ ...hand, fontSize: 64, color: AMBRE, marginTop: 36, transform: 'rotate(-3deg)', opacity: ease(f, 30, 44) }}>regarde le simulateur de coupe ↓</div>
    </AbsoluteFill>
  );
};
// 5. Le site dans un téléphone + bulles qui expliquent
// side : côté d'où arrive la bulle ('g' gauche, 'd' droite) ; left / right : position imposée (sinon collée au bord)
const Bulle = ({ f, from, to, side, y, left, right, children }) => {
  const p = ease(f, from, from + 12) * (1 - ease(f, to, to + 10));
  if (p <= 0) return null;
  const pos = left != null ? { left } : right != null ? { right } : side === 'g' ? { left: 34 } : { right: 34 };
  return (
    <div style={{ position: 'absolute', top: y, ...pos, display: 'flex', alignItems: 'center', gap: 16, background: P, color: N, ...display, fontSize: 42, letterSpacing: '-0.025em', lineHeight: 1.05, padding: '18px 26px', borderRadius: 22, whiteSpace: 'nowrap', boxShadow: '0 30px 60px -20px rgba(0,0,0,.75)', opacity: p, transform: `translateX(${(1 - p) * (side === 'g' ? -60 : 60)}px) scale(${0.92 + 0.08 * p})` }}>
      <span style={{ flex: 'none', width: 18, height: 18, borderRadius: 99, background: A }} />
      <span>{children}</span>
    </div>
  );
};
// Repères mesurés dans clips3/site.mp4 (720 × 1282, image par image) :
// bouton « Réserver » de y 582 à 687 (centre ≈ 635) tant que la page ne défile pas (images 0 → 12) ;
// avis et horaires du salon encore visibles jusqu'à l'image ≈ 52 ; titre « Essaie avant de t'asseoir » en haut à l'image 56 ;
// tête du simulateur collée en haut dès l'image ≈ 64 (hexagone y 30 → 594) ;
// ticket entièrement visible des images 236 à 240 (haut du ticket y ≈ 1014), puis l'option « Oui » se coche sans changer le prix : on s'arrête avant.
const SceneSite = ({ discret }) => {
  const f = useCurrentFrame();
  const p = pop(f, 2);
  // T0 : pose sur la 1re image (le téléphone arrive) ; FIN : on joue jusqu'à l'image FIN - 1 puis on la fige (ticket lisible)
  const { debut, t0: T0, fin: FIN } = SITE[discret ? 'discret' : 'complet'];
  const t = (img) => T0 + img - debut; // image de la scène qui correspond à une image de l'enregistrement
  const W = 620, pad = 12, inner = W - pad * 2, H = inner / (720 / 1282) + pad * 2;
  const yEcran = (y) => 420 + pad + y * (inner / 720); // position dans la vidéo finale d'un point de l'enregistrement
  const video = <OffthreadVideo src={staticFile('clips3/site.mp4')} startFrom={debut} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />;
  return (
    <AbsoluteFill style={{ background: N }}>
      <Grid o={0.6} />
      <div style={{ position: 'absolute', left: '50%', top: '52%', width: 1100, height: 1100, transform: 'translate(-50%,-50%)', borderRadius: '50%', background: `radial-gradient(closest-side, ${A}, transparent)`, opacity: 0.22, filter: 'blur(70px)' }} />
      <div style={{ position: 'absolute', top: 300, width: '100%', textAlign: 'center' }}>
        <div style={{ ...text, fontWeight: 600, fontSize: 30, letterSpacing: '0.16em', color: A, opacity: ease(f, 4, 16) }}>SITE POUR UN BARBER SHOP</div>
        <div style={{ ...text, fontWeight: 500, fontSize: 30, color: 'rgba(245,243,238,.7)', marginTop: 12, opacity: ease(f, 8, 20) }}>conçu par Nayas Visuals</div>
      </div>
      <div style={{ position: 'absolute', left: '50%', top: 420, width: W, height: H, borderRadius: 76, padding: pad, background: '#0d0f14', boxShadow: '0 60px 120px -40px rgba(0,0,0,.85), 0 0 0 3px #2a2e38 inset', transform: `translateX(-50%) translateY(${(1 - p) * 1100}px) rotate(${(1 - p) * 6}deg)` }}>
        <div style={{ width: '100%', height: '100%', borderRadius: 62, overflow: 'hidden', background: '#000' }}>
          {f < T0 && <Freeze frame={0}>{video}</Freeze>}
          <Sequence from={T0} durationInFrames={FIN - debut} layout="none">{video}</Sequence>
          {f >= t(FIN) && <Freeze frame={FIN - debut - 1}>{video}</Freeze>}
        </div>
      </div>
      {!discret && <Bulle f={f} from={12} to={T0 + 4} side="d" left={626} y={yEcran(635) - 62}>Réservation<br />en 1 clic</Bulle>}
      <Bulle f={f} from={Math.max(t(58), 20)} to={t(104)} side="d" y={440}>Le client<br />essaie sa coupe</Bulle>
      <Bulle f={f} from={t(108)} to={t(200)} side="g" y={yEcran(312) - 62}>La tête change<br />en direct</Bulle>
      <Bulle f={f} from={t(236)} to={9999} side="d" y={yEcran(1014) - 148}>Il voit le prix<br />avant de venir</Bulle>
    </AbsoluteFill>
  );
};
// 6. Le message + le prix
const ScenePitch = () => {
  const f = useCurrentFrame();
  const chip = pop(f, 30);
  return (
    <AbsoluteFill>
      <Bg src="tondeuse-2.mp4" f={f} dur={72} dark={0.72} blur={10} zoom={[1.1, 1.02]} />
      <AbsoluteFill style={{ justifyContent: 'center', padding: '0 80px' }}>
        <Words f={f} start={2} step={4} words={['Un', 'site', 'à', 'la', 'br', 'hauteur', 'br', 'de', 'tes', 'coupes.']} accent={[9]} style={{ ...display, fontSize: 130, color: P, textShadow: shadow }} />
        <div style={{ alignSelf: 'flex-start', marginTop: 50, transform: `scale(${chip})`, transformOrigin: 'left center', background: A, color: N, ...display, fontSize: 52, letterSpacing: '-0.02em', padding: '20px 32px', borderRadius: 20 }}>Sites à partir de {eur(prixMin)}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
// 7. Appel à l'action
const SceneCTA = () => {
  const f = useCurrentFrame();
  const kw = pop(f, 34);
  return (
    <AbsoluteFill style={{ background: N, alignItems: 'center', justifyContent: 'center' }}>
      <Grid />
      <div style={{ position: 'absolute', left: '50%', top: '40%', width: 1000, height: 1000, transform: 'translate(-50%,-50%)', borderRadius: '50%', background: `radial-gradient(closest-side, ${A}, transparent)`, opacity: 0.32, filter: 'blur(60px)' }} />
      <div style={{ display: 'grid', justifyItems: 'center', gap: 26, textAlign: 'center', marginTop: -60 }}>
        <NY f={f} size={210} />
        <Words f={f} start={18} step={4} words={['Ton', 'salon', 'est', 'le', 'prochain', '?']} accent={[1]} style={{ ...display, fontSize: 104, color: P, justifyContent: 'center', maxWidth: 940 }} />
        <div style={{ ...text, fontWeight: 600, fontSize: 40, color: 'rgba(245,243,238,.85)', marginTop: 18, opacity: ease(f, 30, 42) }}>Écris-moi en message :</div>
        <div style={{ transform: `scale(${kw}) rotate(${(1 - kw) * -4}deg)`, background: A, color: N, ...display, fontSize: 92, letterSpacing: '-0.02em', padding: '18px 46px', borderRadius: 26 }}>« SALON »</div>
        <div style={{ ...display, fontSize: 64, letterSpacing: '-0.03em', color: P, marginTop: 16, opacity: ease(f, 46, 58) }}>{ig}</div>
      </div>
    </AbsoluteFill>
  );
};

// discret : version sans l'accueil du site (ni adresse ni avis du salon), à publier tant que le salon n'a pas donné son accord
export const ReelCoiffeurs = ({ discret = false }) => {
  useFonts();
  const f = useCurrentFrame();
  const { S } = plan(discret);
  const fin = (k) => S[k][0] + S[k][1];
  const seq = (k, el) => <Sequence from={S[k][0]} durationInFrames={S[k][1]}>{el}</Sequence>;
  return (
    <AbsoluteFill style={{ background: N }}>
      {seq('hook', <SceneHook />)}
      {seq('fete1', <SceneFete src="fete-1.mp4" words={['Avant', 'les', 'fêtes,']} accent={[2]} />)}
      {seq('fete2', <SceneFete src="fete-2.mp4" words={['tout', 'le', 'monde', 'br', 'veut', 'être', 'br', 'frais.']} accent={[7]} />)}
      {seq('tel', <SceneTel />)}{seq('regarde', <SceneRegarde />)}{seq('site', <SceneSite discret={discret} />)}{seq('pitch', <ScenePitch />)}{seq('cta', <SceneCTA />)}
      {/* volet couleur : il couvre l'écran pile au changement de scène */}
      <Wipe f={f} at={fin('tel') - 7} /><Wipe f={f} at={fin('regarde') - 7} dir={-1} /><Wipe f={f} at={fin('site') - 7} /><Wipe f={f} at={fin('pitch') - 7} dir={-1} />
    </AbsoluteFill>
  );
};

// Couverture du Reel (image fixe) : titre + téléphone figé sur le simulateur. Tout tient dans le recadrage 3:4 de la grille (y 240 → 1680).
export const CouvertureCoiffeurs = () => {
  useFonts();
  const W = 540, pad = 12, inner = W - pad * 2, H = inner / (720 / 1282) + pad * 2;
  return (
    <AbsoluteFill style={{ background: N }}>
      <Grid o={0.6} />
      <div style={{ position: 'absolute', left: '50%', top: '62%', width: 1100, height: 1100, transform: 'translate(-50%,-50%)', borderRadius: '50%', background: `radial-gradient(closest-side, ${A}, transparent)`, opacity: 0.28, filter: 'blur(70px)' }} />
      <div style={{ position: 'absolute', top: 290, left: 80, right: 80 }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 14, ...text, fontWeight: 600, fontSize: 30, letterSpacing: '0.16em', color: P, border: '2px solid rgba(245,243,238,.25)', borderRadius: 99, padding: '14px 26px' }}><span style={{ width: 14, height: 14, borderRadius: 99, background: A }} />COIFFEURS · BARBIERS</div>
        <div style={{ ...display, fontSize: 118, color: P, marginTop: 34 }}>Un site qui fait<br />essayer <span style={{ color: A }}>la coupe.</span></div>
      </div>
      <div style={{ position: 'absolute', left: '50%', top: 750, width: W, height: H, borderRadius: 70, padding: pad, background: '#0d0f14', boxShadow: '0 60px 120px -40px rgba(0,0,0,.85), 0 0 0 3px #2a2e38 inset', transform: 'translateX(-50%) rotate(-4deg)' }}>
        <div style={{ width: '100%', height: '100%', borderRadius: 58, overflow: 'hidden', background: '#000' }}>
          <OffthreadVideo src={staticFile('clips3/site.mp4')} startFrom={185} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
