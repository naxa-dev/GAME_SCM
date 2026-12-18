import 'pretendard/dist/web/variable/pretendardvariable.css';
import '@fontsource-variable/noto-serif-kr/wght.css';
import '@fontsource/cinzel/latin-700.css';
import '@fontsource/cinzel/latin-900.css';
import './styles/tokens.css';
import './styles/main.css';
import './styles/battle.css';
import './native';
import { loadHeroAtlases } from './art/heroLook';
import { AppShell } from './ui/screens';

const root = document.getElementById('app');
const boss = import.meta.env.DEV ? new URLSearchParams(location.search).get('boss') : null;
if (root && boss) {
  void import('./dev/showcase').then(m => m.openShowcase(root, boss));
} else if (root) {
  void loadHeroAtlases().then(() => new AppShell(root));
}
