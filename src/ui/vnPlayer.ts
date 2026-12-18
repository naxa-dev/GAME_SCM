import { heroFace, isHero } from '../art/heroLook';
import { sfx } from '../audio/sfx';
import { SPRITE_HEIGHT } from '../art/spriteSizes';
import type { VnActor, VnScript } from '../data/vnScripts';

function actorSpriteSrc(actor: VnActor): string {
  if (actor.isBoss) return `./assets/boss/${actor.sprite}.png`;
  const hero = isHero(actor.sprite) ? heroFace(actor.sprite) : null;
  return hero?.url ?? `./assets/sprites/${actor.sprite}.png`;
}

export class VnPlayer {
  private host: HTMLElement;
  private script: VnScript;
  private onComplete: () => void;

  private overlay: HTMLDivElement;
  private lineIdx = 0;
  private shownChars = 0;
  private typingTimer: number | null = null;
  private autoTimer: number | null = null;
  private autoMode = false;
  private logOpen = false;
  private destroyed = false;
  private keyHandler: (e: KeyboardEvent) => void;

  constructor(host: HTMLElement, script: VnScript, onComplete: () => void) {
    this.host = host;
    this.script = script;
    this.onComplete = onComplete;

    this.overlay = document.createElement('div');
    this.overlay.className = 'vn-overlay';
    this.host.appendChild(this.overlay);

    this.keyHandler = (e: KeyboardEvent) => {
      if (this.destroyed) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        if (this.logOpen) {
          this.closeLog();
        } else {
          this.finish();
        }
      } else if ((e.key === ' ' || e.key === 'Enter') && !this.logOpen) {
        e.preventDefault();
        this.handleAdvanceTap();
      }
    };
    window.addEventListener('keydown', this.keyHandler);

    this.startLine(0);
  }

  private clearTimers() {
    if (this.typingTimer !== null) {
      window.clearInterval(this.typingTimer);
      this.typingTimer = null;
    }
    if (this.autoTimer !== null) {
      window.clearTimeout(this.autoTimer);
      this.autoTimer = null;
    }
  }

  private startLine(idx: number) {
    if (this.destroyed) return;
    this.clearTimers();
    if (idx >= this.script.lines.length) {
      this.finish();
      return;
    }
    this.lineIdx = idx;
    this.shownChars = 0;
    const line = this.script.lines[idx];
    if (line.fx === 'bossEntrance') sfx.play('summonUR');
    else if (line.fx === 'shake' || line.fx === 'flash') sfx.play('summonSR');
    else sfx.play('click');

    this.renderFrame();

    const fullLen = line.text.length;
    this.typingTimer = window.setInterval(() => {
      if (this.destroyed) return;
      this.shownChars = Math.min(fullLen, this.shownChars + 2);
      const textEl = this.overlay.querySelector<HTMLElement>('.vn-text');
      const nextInd = this.overlay.querySelector<HTMLElement>('.vn-next');
      if (textEl) textEl.textContent = line.text.slice(0, this.shownChars);
      if (this.shownChars >= fullLen) {
        if (this.typingTimer !== null) {
          window.clearInterval(this.typingTimer);
          this.typingTimer = null;
        }
        if (nextInd) nextInd.classList.add('ready');
        this.scheduleAutoIfNeeded();
      }
    }, 24);
  }

  private scheduleAutoIfNeeded() {
    if (!this.autoMode || this.logOpen || this.destroyed) return;
    if (this.autoTimer !== null) window.clearTimeout(this.autoTimer);
    this.autoTimer = window.setTimeout(() => {
      if (this.autoMode && !this.logOpen && !this.destroyed) {
        this.startLine(this.lineIdx + 1);
      }
    }, 1350);
  }

  private completeCurrentTyping() {
    const line = this.script.lines[this.lineIdx];
    if (!line) return;
    if (this.typingTimer !== null) {
      window.clearInterval(this.typingTimer);
      this.typingTimer = null;
    }
    this.shownChars = line.text.length;
    const textEl = this.overlay.querySelector<HTMLElement>('.vn-text');
    const nextInd = this.overlay.querySelector<HTMLElement>('.vn-next');
    if (textEl) textEl.textContent = line.text;
    if (nextInd) nextInd.classList.add('ready');
    this.scheduleAutoIfNeeded();
  }

  private handleAdvanceTap() {
    const line = this.script.lines[this.lineIdx];
    if (!line) {
      this.finish();
      return;
    }
    if (this.shownChars < line.text.length) {
      this.completeCurrentTyping();
    } else {
      this.startLine(this.lineIdx + 1);
    }
  }

  private openLog() {
    if (this.destroyed || this.logOpen) return;
    this.logOpen = true;
    this.clearTimers();
    const curLine = this.script.lines[this.lineIdx];
    if (curLine) {
      this.shownChars = curLine.text.length;
    }
    sfx.play('click');
    this.renderFrame();
  }

  private closeLog() {
    if (this.destroyed || !this.logOpen) return;
    this.logOpen = false;
    this.renderFrame();
    const curLine = this.script.lines[this.lineIdx];
    if (curLine && this.shownChars >= curLine.text.length) {
      this.scheduleAutoIfNeeded();
    }
  }

  private scrollLogToCurrent() {
    if (this.destroyed || !this.logOpen) return;
    const list = this.overlay.querySelector<HTMLElement>('.vn-log');
    if (list) list.scrollTop = list.scrollHeight;
  }

  private finish() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.clearTimers();
    window.removeEventListener('keydown', this.keyHandler);
    this.overlay.remove();
    this.onComplete();
  }

  public destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.clearTimers();
    window.removeEventListener('keydown', this.keyHandler);
    this.overlay.remove();
  }

  private renderFrame() {
    const line = this.script.lines[this.lineIdx];
    if (!line) return;

    const actorsByPos: Partial<Record<'left' | 'center' | 'right', VnActor>> = {};
    for (const a of line.actors) actorsByPos[a.pos] = a;

    const present = (['left', 'center', 'right'] as const).filter(pos => actorsByPos[pos]);
    const renderActor = (pos: 'left' | 'center' | 'right') => {
      const a = actorsByPos[pos]!;
      const speaking = line.speakerSlot === 'all' || line.speakerSlot === pos;
      const dim = line.speakerSlot !== 'narrator' && !speaking;
      const giant = a.isBoss || (SPRITE_HEIGHT[a.sprite] ?? 54) > 70;
      return `
        <div class="vn-actor at-${present.length === 1 ? 'center' : pos} ${speaking ? 'is-speaking' : ''} ${dim ? 'is-dim' : ''} ${giant ? 'is-giant' : ''} emo-${a.emotion ?? 'normal'}">
          <img class="${a.flip ? 'is-flipped' : ''}" src="${actorSpriteSrc(a)}" alt="${a.name}" draggable="false" style="--nh:${SPRITE_HEIGHT[a.sprite] ?? 64}" />
        </div>`;
    };

    const total = this.script.lines.length;
    const narrator = line.speakerSlot === 'narrator';
    this.overlay.innerHTML = `
      <div class="vn-stage ${line.fx ? `fx-${line.fx}` : ''} ${this.logOpen ? 'is-log' : ''}" style="--tall:url('./assets/scenes/${line.bg}_tall.png');--wide:url('./assets/scenes/${line.bg}_wide.png')">
        <header class="hp-top">
          <span>
            <button class="hp-link" data-vn-act="openLog">지난 대사</button>
            <button class="hp-link ${this.autoMode ? 'on' : ''}" data-vn-act="toggleAuto" aria-pressed="${this.autoMode}">${this.autoMode ? '자동 켜짐' : '자동'}</button>
          </span>
          <button class="hp-link" data-vn-act="skip">건너뛰기</button>
        </header>

        <div class="vn-actors" data-vn-tap="1">${present.map(renderActor).join('')}</div>

        <section class="vn-say" data-vn-tap="1">
          <p class="vn-where">${this.script.chapterLabel}, ${this.script.title}</p>
          ${narrator ? '' : `<h2>${line.speakerName}${line.speakerTitle ? `<small>${line.speakerTitle}</small>` : ''}</h2>`}
          <p class="vn-text">${line.text.slice(0, this.shownChars)}</p>
          <i class="vn-bar" style="--v:${((this.lineIdx + 1) / total) * 100}%"></i>
          <span class="vn-next ${this.shownChars >= line.text.length ? 'ready' : ''}">${this.lineIdx + 1 < total ? '눌러서 계속' : '눌러서 끝내기'}</span>
        </section>

        ${
          this.logOpen
            ? `<div class="vn-log">
                <button class="hp-link" data-vn-close-log="1">닫기</button>
                ${this.script.lines
                  .slice(0, this.lineIdx + 1)
                  .map(l => `<div>${l.speakerSlot === 'narrator' ? '' : `<b>${l.speakerName}</b>`}<p>${l.text}</p></div>`)
                  .join('')}
              </div>`
            : ''
        }
      </div>
    `;

    this.overlay.querySelectorAll<HTMLElement>('[data-vn-tap]').forEach(el => {
      el.onclick = () => {
        if (this.logOpen) return;
        this.handleAdvanceTap();
      };
    });

    this.overlay.querySelectorAll<HTMLElement>('[data-vn-act]').forEach(btn => {
      btn.onclick = e => {
        e.stopPropagation();
        const act = btn.dataset.vnAct;
        if (act === 'toggleAuto') {
          this.autoMode = !this.autoMode;
          if (!this.autoMode && this.autoTimer !== null) {
            window.clearTimeout(this.autoTimer);
            this.autoTimer = null;
          }
          sfx.play('click');
          this.renderFrame();
          if (this.autoMode) {
            const curLine = this.script.lines[this.lineIdx];
            if (curLine && this.shownChars >= curLine.text.length) {
              this.scheduleAutoIfNeeded();
            }
          }
        } else if (act === 'openLog') {
          this.openLog();
        } else if (act === 'skip') {
          sfx.play('click');
          this.finish();
        }
      };
    });

    this.overlay.querySelectorAll<HTMLElement>('[data-vn-close-log]').forEach(el => {
      el.onclick = e => {
        e.stopPropagation();
        sfx.play('click');
        this.closeLog();
      };
    });

    if (this.logOpen) {
      this.scrollLogToCurrent();
      window.requestAnimationFrame(() => this.scrollLogToCurrent());
    }
  }
}
