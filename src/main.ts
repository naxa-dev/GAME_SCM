import './styles/fontsSubset.css';
import './styles/tokens.css';
import './styles/titleFonts.css';
import './styles/main.css';
import './styles/battle.css';
import './native';
import { initCrashlytics } from './state/crashlytics';
import { loadHeroAtlases } from './art/heroLook';
import { installCardTilt } from './ui/cardTilt';
import { AppShell } from './ui/screens';

void initCrashlytics();

const root = document.getElementById('app');
if (root) installCardTilt(root);
const query = new URLSearchParams(location.search);
const boss = import.meta.env.DEV ? query.get('boss') : null;
const gate = import.meta.env.DEV ? query.get('stage') : null;
const gallery = import.meta.env.DEV ? query.get('gallery') : null;
if (root && gallery) {
  void loadHeroAtlases().then(() => import('./dev/showcase')).then(m => m.openGallery(root, gallery));
} else if (root && gate) {
  void loadHeroAtlases().then(() => import('./dev/showcase')).then(m => m.openStage(root, gate, query.get('hero') ?? 'kain', query.has('hard')));
} else if (root && boss) {
  void import('./dev/showcase').then(m => m.openShowcase(root, boss));
} else if (root) {
  void loadHeroAtlases().then(() => new AppShell(root));
}
