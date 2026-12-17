import './styles/main.css';
import { AppShell } from './ui/screens';

const root = document.getElementById('app');
if (root) {
  new AppShell(root);
}
