import 'pretendard/dist/web/variable/pretendardvariable.css';
import '@fontsource-variable/noto-serif-kr/wght.css';
import '@fontsource/cinzel/latin-700.css';
import '@fontsource/cinzel/latin-900.css';
import './styles/tokens.css';
import './styles/titleFonts.css';
import './styles/main.css';
import './styles/battle.css';
import './native';
import { loadHeroAtlases } from './art/heroLook';
import { AppShell } from './ui/screens';

const root = document.getElementById('app');
const query = new URLSearchParams(location.search);
const boss = import.meta.env.DEV ? query.get('boss') : null;
const gate = import.meta.env.DEV ? query.get('stage') : null;
const gallery = import.meta.env.DEV ? query.get('gallery') : null;
if (root && gallery) {
  void loadHeroAtlases().then(() => import('./dev/showcase')).then(m => m.openGallery(root, gallery));
} else if (root && gate) {
  void loadHeroAtlases().then(() => import('./dev/showcase')).then(m => m.openStage(root, gate, query.get('hero') ?? 'kain'));
} else if (root && boss) {
  void import('./dev/showcase').then(m => m.openShowcase(root, boss));
} else if (root) {
  void loadHeroAtlases().then(() => new AppShell(root));
}
