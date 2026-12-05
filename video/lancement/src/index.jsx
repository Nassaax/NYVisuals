import { registerRoot, Composition } from 'remotion';
import { Lancement, DUREE } from './Lancement.jsx';
import { ReelMarque, DUREE_REEL } from './ReelMarque.jsx';
import { ReelCoiffeurs, DUREE_COIFFEURS, DUREE_COIFFEURS_DISCRET, CouvertureCoiffeurs } from './ReelCoiffeurs.jsx';

const Root = () => (
  <>
    <Composition id="Lancement" component={Lancement} durationInFrames={DUREE} fps={30} width={1080} height={1920} />
    <Composition id="ReelMarque" component={ReelMarque} durationInFrames={DUREE_REEL} fps={30} width={1080} height={1920} />
    <Composition id="ReelCoiffeurs" component={ReelCoiffeurs} durationInFrames={DUREE_COIFFEURS} fps={30} width={1080} height={1920} defaultProps={{ discret: false }} />
    <Composition id="ReelCoiffeursDiscret" component={ReelCoiffeurs} durationInFrames={DUREE_COIFFEURS_DISCRET} fps={30} width={1080} height={1920} defaultProps={{ discret: true }} />
    <Composition id="CouvertureCoiffeurs" component={CouvertureCoiffeurs} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
registerRoot(Root);
