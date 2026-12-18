import { heroFace, isHero } from '../art/heroLook';
import { sfx } from '../audio/sfx';
import type { VnActor, VnEmotion, VnScript } from '../data/vnScripts';

const EMOTION_BADGES: Record<VnEmotion, { icon: string; cls: string }> = {
  normal: { icon: '', cls: 'emo-normal' },
  angry: { icon: '💢', cls: 'emo-angry' },
  shock: { icon: '⚡', cls: 'emo-shock' },
  smile: { icon: '✨', cls: 'emo-smile' },
  dark: { icon: '🌑', cls: 'emo-dark' },
};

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
      const textEl = this.overlay.querySelector<HTMLElement>('.vn-text-content');
      const nextInd = this.overlay.querySelector<HTMLElement>('.vn-next-arrow');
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
    const textEl = this.overlay.querySelector<HTMLElement>('.vn-text-content');
    const nextInd = this.overlay.querySelector<HTMLElement>('.vn-next-arrow');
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
    const logModal = this.overlay.querySelector<HTMLElement>('.vn-log-modal');
    const logList = this.overlay.querySelector<HTMLElement>('.vn-log-list');
    if (logModal) logModal.scrollTop = logModal.scrollHeight;
    if (logList) logList.scrollTop = logList.scrollHeight;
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

    const renderSlot = (pos: 'left' | 'center' | 'right') => {
      const a = actorsByPos[pos];
      if (!a) return `<div class="vn-actor-slot slot-${pos} is-empty"></div>`;
      const isSpeaking = line.speakerSlot === 'all' || line.speakerSlot === pos;
      const isDimmed = line.speakerSlot !== 'narrator' && line.speakerSlot !== 'all' && !isSpeaking;
      const emo = EMOTION_BADGES[a.emotion ?? 'normal'];
      return `
        <div class="vn-actor-slot slot-${pos} ${isSpeaking ? 'is-speaking' : ''} ${isDimmed ? 'is-dimmed' : ''} ${a.isBoss || a.sprite === 'stag' ? 'is-boss-actor' : ''} ${emo.cls}">
          ${emo.icon && isSpeaking ? `<span class="vn-emo-badge" aria-hidden="true">${emo.icon}</span>` : ''}
          <div class="vn-actor-aura" aria-hidden="true"></div>
          <img
            class="vn-standing-img ${a.flip ? 'is-flipped' : ''}"
            src="${actorSpriteSrc(a)}"
            alt="${a.name}"
            draggable="false"
          />
        </div>
      `;
    };

    const logModalHtml = this.logOpen
      ? `
        <div class="vn-log-backdrop" data-vn-close-log="1">
          <div class="rpg-panel vn-log-modal" data-vn-log-body="1">
            <div class="dc-header">
              <div class="dc-title">
                <div class="dc-badges"><span class="dc-pill rar-tag">DIALOGUE LOG</span></div>
                <div class="dc-name">${this.script.title}</div>
              </div>
              <button class="btn-icon" data-vn-close-log="1" aria-label="로그 닫기">✕</button>
            </div>
            <div class="vn-log-list">
              ${this.script.lines
                .slice(0, this.lineIdx + 1)
                .map(
                  (l, idx) => `
                  <div class="vn-log-item ${idx === this.lineIdx ? 'cur' : ''}">
                    <strong>${l.speakerName}${l.speakerTitle ? ` <small>· ${l.speakerTitle}</small>` : ''}</strong>
                    <p>${l.text}</p>
                  </div>`
                )
                .join('')}
            </div>
          </div>
        </div>
      `
      : '';

    this.overlay.innerHTML = `
      <div class="vn-stage ${line.fx ? `fx-${line.fx}` : ''}" style="background-image:url('./assets/scenes/${line.bg}_wide.png')">
        <div class="vn-backdrop-shade"></div>

        <!-- Top VN Controls -->
        <header class="vn-topbar">
          <div class="vn-chapter-chip">
            <small>${this.script.chapterLabel}</small>
            <strong>${this.script.title}</strong>
          </div>
          <div class="vn-controls">
            <button class="vn-ctrl-btn ${this.autoMode ? 'on' : ''}" data-vn-act="toggleAuto">
              ${this.autoMode ? '▶ 자동 ON' : '자동'}
            </button>
            <button class="vn-ctrl-btn" data-vn-act="openLog">로그</button>
            <button class="vn-ctrl-btn skip" data-vn-act="skip">스킵 ▸</button>
          </div>
        </header>

        <!-- Standing Pixel Characters (Left / Center / Right) -->
        <div class="vn-actors-row" data-vn-tap="1">
          ${renderSlot('left')}
          ${renderSlot('center')}
          ${renderSlot('right')}
        </div>

        <!-- Obsidian Glass Dialogue Box -->
        <section class="vn-dialogue-wrap" data-vn-tap="1">
          <div class="vn-dialogue-box ${line.speakerSlot === 'narrator' ? 'is-narrator' : ''}">
            <div class="vn-speaker-plate">
              <strong>${line.speakerName}</strong>
              ${line.speakerTitle ? `<small>${line.speakerTitle}</small>` : ''}
              <span class="vn-line-step">${this.lineIdx + 1} / ${this.script.lines.length}</span>
            </div>
            <p class="vn-text-content">${line.text.slice(0, this.shownChars)}</p>
            <span class="vn-next-arrow ${this.shownChars >= line.text.length ? 'ready' : ''}">▼ 탭하여 계속</span>
          </div>
        </section>

        ${logModalHtml}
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
        if (el.classList.contains('vn-log-backdrop') && (e.target as HTMLElement).closest('[data-vn-log-body]')) return;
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
