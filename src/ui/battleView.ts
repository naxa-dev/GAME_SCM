import { chooseAiAction } from '../ai/aiPlayer';
import { renderCardArtSvg, renderCharacterSpriteHtml } from '../art/svgArt';
import { sfx } from '../audio/sfx';
import { ELEMENTS, getCard, MASTERS, SKILLS } from '../data/cards';
import {
  applyAction,
  canSlotAttack,
  getAttackTargets,
  getCreaturePlayOptions,
  getEffectiveAtk,
  getMasterSkillTargets,
  getSpellTargets,
  getValidMoves,
  hasSkill,
  isOccupied,
  newGame,
  predictAttack,
} from '../engine/gameEngine';
import type { Action, GameEvent, GameState, MasterDef, StageDef } from '../types';
import { cardTypeLabel, renderCardDetailModalHtml } from './cardHtml';

export interface BattleConfig {
  playerName: string;
  playerMaster: MasterDef['id'];
  playerDeck: string[];
  enemyName: string;
  enemyMaster: MasterDef['id'];
  enemyDeck: string[];
  enemyHp?: number;
  enemyManaBonus?: number;
  difficulty: 'easy' | 'normal' | 'hard';
  stage?: StageDef;
  onFinish: (result: { won: boolean; draw: boolean; turns: number; stage?: StageDef }) => void;
  onExit: () => void;
}

type UiSelection =
  | { kind: 'none' }
  | { kind: 'hand'; handIdx: number; sacPicked: number[] }
  | { kind: 'unit'; slot: number } // Selected friendly unit or master: can attack enemy OR click move/info!
  | { kind: 'move'; from: number | null }
  | { kind: 'skill' };

// Isometric coordinates (left%, top%) on the 16:9 diagonal cathedral corridor!
// Enemy (side 1): Back [3,4,5] top-left, Front [0,1,2] facing bottom-right
// Player (side 0): Front [0,1,2] facing top-left, Back [3,4,5] bottom-right
function isoPos(side: 0 | 1, slot: number): { x: number; y: number } {
  const col = slot % 3; // 0 = bottom-left lane, 1 = center lane, 2 = top-right lane
  const isFront = slot < 3;
  let depth: number;
  if (side === 1) {
    depth = isFront ? 1.0 : 0.0;
  } else {
    depth = isFront ? 2.45 : 3.45;
  }
  const x = 15.5 + depth * 12.2 + col * 11.4;
  const y = 44.0 + depth * 8.6 - col * 9.2;
  return { x, y };
}

export class BattleController {
  private root: HTMLElement;
  private cfg: BattleConfig;
  private state: GameState;
  private sel: UiSelection = { kind: 'none' };
  private busy = false;
  private destroyed = false;
  private fastMode = false;
  private modalCardId: string | null = null;
  private message = '';
  private finishReported = false;

  constructor(root: HTMLElement, cfg: BattleConfig) {
    this.root = root;
    this.cfg = cfg;
    const { state } = newGame({
      players: [
        { name: cfg.playerName, masterId: cfg.playerMaster, deck: cfg.playerDeck },
        {
          name: cfg.enemyName,
          masterId: cfg.enemyMaster,
          deck: cfg.enemyDeck,
          hp: cfg.enemyHp,
          manaBonus: cfg.enemyManaBonus ?? 0,
        },
      ],
      first: Math.random() < 0.5 ? 0 : 1,
    });
    this.state = state;
    this.message = state.cur === 0 ? '소환할 카드를 선택하거나 캐릭터를 터치해주세요' : `${cfg.enemyName}의 턴 진행 중...`;
    this.render();
    if (this.state.cur === 1) {
      this.runAiTurn();
    }
  }

  public destroy() {
    this.destroyed = true;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, this.fastMode ? Math.round(ms * 0.45) : ms));
  }

  private getCellEl(side: 0 | 1, slot: number): HTMLElement | null {
    return this.root.querySelector(`.iso-cell[data-side="${side}"][data-slot="${slot}"]`);
  }

  private showCutin(text: string, variant: 'normal' | 'trap' | 'sac' = 'normal') {
    const el = document.createElement('div');
    el.className = `cutin-banner ${variant}`;
    el.textContent = text;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), this.fastMode ? 700 : 1250);
  }

  private showFloat(side: 0 | 1, slot: number, text: string, cls: 'dmg' | 'super' | 'heal' | 'info') {
    const cell = this.getCellEl(side, slot);
    if (!cell) return;
    const pop = document.createElement('div');
    pop.className = `float-pop ${cls}`;
    pop.textContent = text;
    cell.appendChild(pop);
    setTimeout(() => pop.remove(), 950);
  }

  private playSummonFx(side: 0 | 1, slot: number, isSacrifice: boolean, elType: string) {
    const cell = this.getCellEl(side, slot);
    if (!cell) return;
    const beam = document.createElement('div');
    beam.className = `summon-beam el-${elType} ${isSacrifice ? 'sac-beam' : ''}`;
    cell.appendChild(beam);
    setTimeout(() => beam.remove(), isSacrifice ? 850 : 620);

    const fig = cell.querySelector('.sd-body');
    if (fig) {
      fig.classList.remove('anim-summon', 'anim-sac-summon');
      void (fig as HTMLElement).offsetWidth;
      fig.classList.add(isSacrifice ? 'anim-sac-summon' : 'anim-summon');
    }
  }

  private playAttackFx(side: 0 | 1, from: number, to: number) {
    const atkCell = this.getCellEl(side, from);
    const defCell = this.getCellEl(side === 0 ? 1 : 0, to);

    if (atkCell) {
      const fig = atkCell.querySelector('.sd-body');
      if (fig) {
        fig.classList.remove('anim-lunge-tl', 'anim-lunge-br');
        void (fig as HTMLElement).offsetWidth;
        fig.classList.add(side === 0 ? 'anim-lunge-tl' : 'anim-lunge-br');
      }
    }
    if (defCell) {
      const slash = document.createElement('div');
      slash.className = 'slash-vfx';
      defCell.appendChild(slash);
      setTimeout(() => slash.remove(), 420);

      const defFig = defCell.querySelector('.sd-body');
      if (defFig) {
        defFig.classList.remove('anim-hit');
        void (defFig as HTMLElement).offsetWidth;
        defFig.classList.add('anim-hit');
      }
    }
  }

  private playWarpFx(side: 0 | 1, slot: number) {
    const cell = this.getCellEl(side, slot);
    if (!cell) return;
    const fig = cell.querySelector('.sd-body');
    if (fig) {
      fig.classList.remove('anim-warp');
      void (fig as HTMLElement).offsetWidth;
      fig.classList.add('anim-warp');
    }
  }

  private triggerShake() {
    const wrap = this.root.querySelector('.scm-battle');
    if (!wrap) return;
    wrap.classList.remove('shake');
    void (wrap as HTMLElement).offsetWidth;
    wrap.classList.add('shake');
  }

  private async handleEvents(events: GameEvent[]) {
    for (const ev of events) {
      if (this.destroyed) return;
      switch (ev.kind) {
        case 'summon': {
          const def = getCard(ev.cardId);
          const isSac = ev.sacrificed.length > 0;
          this.playSummonFx(ev.side, ev.slot, isSac, def.el);
          if (isSac) {
            sfx.play('sacrifice');
            this.triggerShake();
            this.message = `${def.name} 제물 강림!`;
            this.showCutin(`✦ 제물 강림! ${def.name} (Lv.${def.tier})`, 'sac');
          } else {
            sfx.play('summon');
            this.message = ev.side === 0 ? `${def.name} 소환!` : `상대가 ${def.name} 소환!`;
          }
          break;
        }
        case 'castSpell': {
          const def = getCard(ev.cardId);
          sfx.play('spell');
          if (!ev.countered) this.showCutin(`✨ 마법 발동! ${def.name}`, 'normal');
          break;
        }
        case 'setTrap':
          sfx.play('click');
          this.message = ev.side === 0 ? '함정 카드를 세트했습니다' : '상대가 함정 카드를 세트했습니다!';
          break;
        case 'triggerTrap':
          sfx.play('trap');
          this.triggerShake();
          this.showCutin(`⚡ 함정 발동! ${ev.text}`, 'trap');
          this.render();
          await this.delay(700);
          break;
        case 'landChange': {
          const def = getCard(ev.cardId);
          sfx.play('land');
          this.showCutin(`🌍 랜드 지배! ${def.name}`, 'normal');
          break;
        }
        case 'move':
          sfx.play('move');
          this.playWarpFx(ev.side, ev.from);
          this.playWarpFx(ev.side, ev.to);
          this.message = ev.side === 0 ? '진형 위치를 이동했습니다' : '상대가 위치를 이동했습니다!';
          break;
        case 'attack':
          this.playAttackFx(ev.side, ev.from, ev.to);
          break;
        case 'masterSkill': {
          const m = MASTERS[ev.masterId];
          sfx.play('spell');
          this.showCutin(`★ 마스터 스킬! ${m.skillName}`, 'sac');
          break;
        }
        case 'dmg':
          sfx.play(ev.superEff ? 'superHit' : 'hit');
          if (ev.amount >= 5 || ev.slot === this.state.p[ev.side].masterSlot) this.triggerShake();
          this.showFloat(ev.side, ev.slot, ev.superEff ? `약점 -${ev.amount}!` : `-${ev.amount}`, ev.superEff ? 'super' : 'dmg');
          break;
        case 'heal':
          sfx.play('heal');
          this.showFloat(ev.side, ev.slot, `+${ev.amount}`, 'heal');
          break;
        case 'shieldBlock':
          sfx.play('shield');
          this.showFloat(ev.side, ev.slot, '보호막!', 'info');
          break;
        case 'freeze':
          this.showFloat(ev.side, ev.slot, '❄️빙결', 'info');
          break;
        case 'buff':
          sfx.play('heal');
          this.showFloat(ev.side, ev.slot, ev.text ?? '강화!', 'info');
          break;
        case 'revive': {
          sfx.play('revive');
          const def = getCard(ev.cardId);
          this.playSummonFx(ev.side, ev.slot, false, def.el);
          this.showCutin(`✨ 부활! ${def.name} 복귀!`, 'normal');
          this.showFloat(ev.side, ev.slot, '부활!', 'heal');
          break;
        }
        case 'win':
          sfx.play(ev.winner === 0 ? 'victory' : 'defeat');
          if (!this.finishReported) {
            this.finishReported = true;
            this.cfg.onFinish({
              won: ev.winner === 0,
              draw: ev.winner === -1,
              turns: this.state.turnNo,
              stage: this.cfg.stage,
            });
          }
          break;
      }
    }
  }

  private async executePlayerAction(action: Action) {
    if (this.busy || this.state.cur !== 0 || this.state.winner !== null) return;
    this.sel = { kind: 'none' };
    const events = applyAction(this.state, action, true);
    this.render();
    await this.handleEvents(events);

    if (this.state.winner !== null) {
      this.render();
      return;
    }

    if ((this.state.cur as 0 | 1) === 1) {
      await this.runAiTurn();
    }
  }

  private async runAiTurn() {
    this.busy = true;
    this.sel = { kind: 'none' };
    this.message = `${this.cfg.enemyName}의 턴...`;
    this.render();
    await this.delay(460);

    let guard = 0;
    while (!this.destroyed && this.state.winner === null && this.state.cur === 1 && guard++ < 25) {
      const action = chooseAiAction(this.state, this.cfg.difficulty);
      const events = applyAction(this.state, action, true);
      this.render();
      await this.handleEvents(events);
      if (action.type === 'endTurn') break;
      await this.delay(500);
    }

    this.busy = false;
    if (!this.destroyed && this.state.winner === null) {
      this.message = '소환할 카드를 선택하거나 공격할 생물을 터치해주세요';
      this.render();
    } else if (!this.destroyed) {
      this.render();
    }
  }

  private isCardPlayableNow(handIdx: number): boolean {
    if (this.busy || this.state.cur !== 0 || this.state.winner !== null) return false;
    const P = this.state.p[0];
    const id = P.hand[handIdx];
    const def = getCard(id);
    if (def.cost > P.mana) return false;
    if (def.type === 'creature') return getCreaturePlayOptions(this.state, 0, id).length > 0;
    if (def.type === 'spell') return getSpellTargets(this.state, 0, id).length > 0;
    if (def.type === 'trap') return P.traps.length < 2;
    if (def.type === 'land') return true;
    return false;
  }

  private handleHandClick(handIdx: number) {
    if (this.busy || this.state.cur !== 0 || this.state.winner !== null) return;
    const id = this.state.p[0].hand[handIdx];
    const def = getCard(id);
    sfx.play('click');

    if (this.sel.kind === 'hand' && this.sel.handIdx === handIdx) {
      if (this.isCardPlayableNow(handIdx)) {
        if (def.type === 'trap') {
          this.executePlayerAction({ type: 'setTrap', handIdx });
          return;
        }
        if (def.type === 'land') {
          this.executePlayerAction({ type: 'playLand', handIdx });
          return;
        }
        if (def.type === 'spell' && getSpellTargets(this.state, 0, id)[0] === null) {
          this.executePlayerAction({ type: 'playSpell', handIdx, target: null });
          return;
        }
      }
      this.sel = { kind: 'none' };
      this.render();
      return;
    }

    this.sel = { kind: 'hand', handIdx, sacPicked: [] };
    if (!this.isCardPlayableNow(handIdx)) {
      if (def.cost > this.state.p[0].mana) {
        this.message = `소울 부족! (필요 ${def.cost} / 보유 ${this.state.p[0].mana})`;
      } else if (def.type === 'creature' && (def.tier ?? 1) >= 2) {
        this.message = def.tier === 2
          ? 'Lv.2 제물 소환: 필드의 아군 1체를 제물로 바쳐야 합니다'
          : 'Lv.3 제물 소환: 아군 2체(또는 Lv.2 1체)가 필요합니다';
      } else if (def.type === 'trap') {
        this.message = '함정은 최대 2장까지 세트할 수 있습니다';
      } else {
        this.message = '지금 사용할 수 있는 대상이 없습니다';
      }
    } else if (def.type === 'creature') {
      if (def.tier === 2) this.message = `[${def.name}] 제물로 바칠 아군 캐릭터를 터치하세요`;
      else if (def.tier === 3) this.message = `[${def.name}] Lv.2 1체 또는 아군 2체를 제물로 터치하세요`;
      else this.message = `[${def.name}] 소환할 빈 마름모 칸을 터치해주세요`;
    } else if (def.type === 'trap') {
      this.message = `[${def.name}] 카드를 한 번 더 터치하면 함정이 세트됩니다`;
    } else if (def.type === 'land') {
      this.message = `[${def.name}] 카드를 한 번 더 터치하면 랜드가 발동됩니다`;
    } else {
      const tgts = getSpellTargets(this.state, 0, id);
      this.message = tgts[0] === null
        ? `[${def.name}] 카드를 한 번 더 터치하면 즉시 발동됩니다`
        : `[${def.name}] 마법 대상을 터치해주세요`;
    }
    this.render();
  }

  private handleCellClick(side: 0 | 1, slot: number) {
    if (this.busy || this.state.winner !== null) return;
    const P = this.state.p[side];
    const unit = P.board[slot];
    const isMaster = slot === P.masterSlot;

    // 1. Hand card targeting
    if (this.sel.kind === 'hand' && this.state.cur === 0) {
      const handIdx = this.sel.handIdx;
      const id = this.state.p[0].hand[handIdx];
      const def = getCard(id);

      if (this.isCardPlayableNow(handIdx)) {
        if (def.type === 'creature' && side === 0) {
          const tier = def.tier ?? 1;
          if (tier === 1 && !isOccupied(this.state.p[0], slot)) {
            this.executePlayerAction({ type: 'playCreature', handIdx, slot, sacrifices: [] });
            return;
          }
          if (tier === 2 && unit) {
            this.executePlayerAction({ type: 'playCreature', handIdx, slot, sacrifices: [slot] });
            return;
          }
          if (tier === 3 && unit) {
            if (this.sel.sacPicked.length === 0 && unit.tier >= 2) {
              this.executePlayerAction({ type: 'playCreature', handIdx, slot, sacrifices: [slot] });
              return;
            }
            if (this.sel.sacPicked.includes(slot)) {
              this.sel.sacPicked = this.sel.sacPicked.filter(s => s !== slot);
              this.render();
              return;
            }
            const nextPicked = [...this.sel.sacPicked, slot];
            if (nextPicked.length === 2) {
              this.executePlayerAction({ type: 'playCreature', handIdx, slot, sacrifices: nextPicked });
              return;
            }
            sfx.play('click');
            this.sel.sacPicked = nextPicked;
            this.message = `[${def.name}] 제물 1/2 선택! 두 번째 제물을 터치하세요`;
            this.render();
            return;
          }
        }
        if (def.type === 'spell') {
          const tgts = getSpellTargets(this.state, 0, id);
          if (tgts.some(t => t && t.side === side && t.slot === slot)) {
            this.executePlayerAction({ type: 'playSpell', handIdx, target: { side, slot } });
            return;
          }
        }
      }
    }

    // 2. Unit selected -> Attack enemy OR Move to own tile (like Soul Card Master 4!)
    if (this.sel.kind === 'unit' && this.state.cur === 0) {
      const selSlot = this.sel.slot;
      if (side === 1 && canSlotAttack(this.state, 0, selSlot)) {
        const targets = getAttackTargets(this.state, 0, selSlot);
        if (targets.includes(slot)) {
          this.executePlayerAction({ type: 'attack', from: selSlot, to: slot });
          return;
        }
      }
      if (side === 0 && slot === selSlot) {
        this.sel = { kind: 'none' };
        this.render();
        return;
      }
      // If tapping an empty own tile while unit is selected and move not used -> direct move!
      if (side === 0 && !isOccupied(this.state.p[0], slot) && !this.state.p[0].moveUsed) {
        const validMoves = getValidMoves(this.state, 0);
        if (validMoves.some(m => (m.from === selSlot && m.to === slot) || (m.to === selSlot && m.from === slot))) {
          this.executePlayerAction({ type: 'move', from: selSlot, to: slot });
          return;
        }
      }
    }

    // 3. Explicit Move (Position Swap) mode
    if (this.sel.kind === 'move' && this.state.cur === 0 && side === 0) {
      const validMoves = getValidMoves(this.state, 0);
      if (this.sel.from === null) {
        if (validMoves.some(m => m.from === slot || m.to === slot)) {
          sfx.play('click');
          this.sel = { kind: 'move', from: slot };
          this.message = '이동하거나 위치를 바꿀 칸을 터치해주세요';
          this.render();
        }
        return;
      }
      if (slot === this.sel.from) {
        this.sel = { kind: 'none' };
        this.render();
        return;
      }
      const fromSlot = this.sel.from;
      const ok = validMoves.some(
        m => (m.from === fromSlot && m.to === slot) || (m.to === fromSlot && m.from === slot)
      );
      if (ok) {
        this.executePlayerAction({ type: 'move', from: fromSlot, to: slot });
        return;
      }
    }

    // 4. Master Skill targeting
    if (this.sel.kind === 'skill' && this.state.cur === 0) {
      const tgts = getMasterSkillTargets(this.state, 0);
      if (tgts.some(t => t && t.side === side && t.slot === slot)) {
        this.executePlayerAction({ type: 'masterSkill', target: { side, slot } });
        return;
      }
    }

    // 5. Select own unit or Master (shows cyan diamond + floating ? / move / skill pill!)
    if (side === 0 && this.state.cur === 0 && (unit || isMaster)) {
      sfx.play('click');
      this.sel = { kind: 'unit', slot };
      const canAtk = canSlotAttack(this.state, 0, slot);
      const canMv = !this.state.p[0].moveUsed && (!unit || !unit.stunned);
      if (canAtk && canMv) this.message = '공격할 생물 또는 이동할 칸을 터치해주세요';
      else if (canAtk) this.message = '공격할 적 생물(주황 타일)을 터치해주세요';
      else if (canMv) this.message = '이동할 빈 칸이나 ✥ 버튼으로 위치를 교체할 수 있습니다';
      else this.message = '이 캐릭터는 이번 턴 행동을 마쳤습니다 (? 버튼으로 상세 확인)';
      this.render();
      return;
    }

    // Inspect enemy unit on tap
    if (side === 1 && unit) {
      sfx.play('click');
      this.modalCardId = unit.cardId;
      this.render();
      return;
    }

    if (this.sel.kind !== 'none') {
      this.sel = { kind: 'none' };
      this.render();
    }
  }

  private renderIsoCell(side: 0 | 1, slot: number): string {
    const P = this.state.p[side];
    const unit = P.board[slot];
    const isMaster = slot === P.masterSlot;
    const { x, y } = isoPos(side, slot);
    const zIndex = Math.round(y);

    const classes = ['iso-cell', side === 1 ? 'opp-cell' : 'me-cell'];
    if (unit || isMaster) classes.push('occupied');

    let diamondCls = 'iso-diamond';
    let overlayHtml = '';
    let contextBubbles = '';

    const canActNow = !this.busy && this.state.cur === 0 && this.state.winner === null;

    if (canActNow) {
      if (side === 0 && canSlotAttack(this.state, 0, slot) && this.sel.kind === 'none') {
        classes.push('ready');
      }

      if (this.sel.kind === 'unit') {
        const selSlot = this.sel.slot;
        if (side === 0 && selSlot === slot) {
          classes.push('sel');
          diamondCls += ' dia-cyan';
          // Soul Card Master 4 style floating ?, ✥ move, and Skill P pill!
          const canMv = !this.state.p[0].moveUsed && (!unit || !unit.stunned);
          const firstSkill = unit && unit.skills.length > 0 ? SKILLS[unit.skills[0]].name : null;
          contextBubbles = `
            <div class="scm-ctx-group">
              ${unit ? `<button class="scm-bubble info-b" data-inspect-card="${unit.cardId}" title="카드 상세">?</button>` : ''}
              ${canMv ? `<button class="scm-bubble move-b" data-start-move="${slot}" title="위치 교체">✥</button>` : ''}
              ${firstSkill ? `<div class="scm-skill-pill"><span>${firstSkill}</span><em class="p-dot">P</em></div>` : ''}
            </div>
          `;
        } else if (side === 1 && canSlotAttack(this.state, 0, selSlot) && getAttackTargets(this.state, 0, selSlot).includes(slot)) {
          classes.push('tgt-hit');
          diamondCls += ' dia-orange';
          const pred = predictAttack(this.state, 0, selSlot, slot);
          const superTxt = pred.superEff ? '🔥' : '';
          overlayHtml = `<div class="iso-tag hit-tag">${superTxt}⚔️${pred.dmg}${pred.counter > 0 ? ` / 반격${pred.counter}` : ''}</div>`;
        } else if (side === 0 && !isOccupied(this.state.p[0], slot) && !this.state.p[0].moveUsed) {
          const valid = getValidMoves(this.state, 0);
          if (valid.some(m => (m.from === selSlot && m.to === slot) || (m.to === selSlot && m.from === slot))) {
            diamondCls += ' dia-move';
          }
        }
      } else if (this.sel.kind === 'hand') {
        const id = this.state.p[0].hand[this.sel.handIdx];
        const def = getCard(id);
        if (this.isCardPlayableNow(this.sel.handIdx)) {
          if (def.type === 'creature' && side === 0) {
            const tier = def.tier ?? 1;
            if (tier === 1 && !isOccupied(this.state.p[0], slot)) {
              diamondCls += ' dia-summon';
              overlayHtml = `<div class="iso-tag sum-tag">소환</div>`;
            } else if (tier === 2 && unit) {
              diamondCls += ' dia-sac';
              overlayHtml = `<div class="iso-tag sac-tag-iso">제물(1)</div>`;
            } else if (tier === 3 && unit) {
              if (this.sel.sacPicked.includes(slot)) {
                diamondCls += ' dia-sac-picked';
                overlayHtml = `<div class="iso-tag sac-tag-iso">제물 1/2✓</div>`;
              } else {
                diamondCls += ' dia-sac';
                overlayHtml = `<div class="iso-tag sac-tag-iso">${this.sel.sacPicked.length === 0 && unit.tier >= 2 ? '대제물' : '제물'}</div>`;
              }
            }
          } else if (def.type === 'spell') {
            const tgts = getSpellTargets(this.state, 0, id);
            if (tgts.some(t => t && t.side === side && t.slot === slot)) {
              diamondCls += side === 1 ? ' dia-orange' : ' dia-summon';
            }
          }
        }
      } else if (this.sel.kind === 'move' && side === 0) {
        const valid = getValidMoves(this.state, 0);
        if (this.sel.from === slot) {
          classes.push('sel');
          diamondCls += ' dia-cyan';
        } else if (this.sel.from === null) {
          if (valid.some(m => m.from === slot || m.to === slot)) diamondCls += ' dia-move';
        } else {
          const fromSlot = this.sel.from;
          if (valid.some(m => (m.from === fromSlot && m.to === slot) || (m.to === fromSlot && m.from === slot))) {
            diamondCls += ' dia-move';
            overlayHtml = `<div class="iso-tag move-tag">교체</div>`;
          }
        }
      } else if (this.sel.kind === 'skill') {
        const tgts = getMasterSkillTargets(this.state, 0);
        if (tgts.some(t => t && t.side === side && t.slot === slot)) {
          diamondCls += side === 1 ? ' dia-orange' : ' dia-summon';
        }
      }
    }

    let charHtml = '';
    if (isMaster) {
      const m = MASTERS[P.masterId];
      charHtml = `
        <div class="sd-unit is-master el-${m.el}">
          <div class="sd-shadow"></div>
          <div class="sd-body idle-ground">
            ${renderCharacterSpriteHtml(m.motif, m.el, { facingDown: side === 1, tier: 2 })}
          </div>
          <div class="scm-overhead master-oh">
            <span class="oh-atk">🗡️${P.masterAtk}</span>
            <span class="oh-hp ${P.hp < P.maxHp ? 'hurt' : ''}">❤️${P.hp}</span>
          </div>
        </div>
      `;
    } else if (unit) {
      const def = getCard(unit.cardId);
      const effAtk = getEffectiveAtk(this.state, side, slot);
      const isFloating = hasSkill(unit, 'flying') || def.motif === 'wisp' || def.motif === 'token';
      const uCls = [
        'sd-unit',
        `el-${unit.el}`,
        `tier-${unit.tier}`,
        unit.shield ? 'has-shield' : '',
        unit.frozen || unit.stunned ? 'is-frozen' : '',
        unit.poison > 0 ? 'is-poisoned' : '',
        unit.sick ? 'is-sick' : '',
      ].filter(Boolean).join(' ');

      const fxIcons: string[] = [];
      if (unit.tier >= 2) fxIcons.push(`★${unit.tier}`);
      if (unit.shield) fxIcons.push('🔰');
      if (unit.poison > 0) fxIcons.push(`☠️`);
      if (unit.frozen || unit.stunned) fxIcons.push('❄️');

      charHtml = `
        <div class="${uCls}">
          <div class="sd-shadow"></div>
          <div class="sd-body ${isFloating ? 'idle-float' : 'idle-ground'}">
            ${renderCharacterSpriteHtml(def.motif, unit.el, { facingDown: side === 1, tier: unit.tier })}
            ${unit.shield ? `<div class="shield-dome"></div>` : ''}
          </div>
          <div class="scm-overhead">
            <span class="oh-atk ${effAtk > def.atk! ? 'boost' : ''}">🗡️${effAtk}</span>
            <span class="oh-hp ${unit.hp < unit.maxHp ? 'hurt' : ''}">❤️${unit.hp}</span>
            ${fxIcons.length ? `<span class="oh-fx">${fxIcons.join('')}</span>` : ''}
          </div>
        </div>
      `;
    }

    return `
      <div class="${classes.join(' ')}" data-side="${side}" data-slot="${slot}" style="left:${x}%;top:${y}%;z-index:${zIndex};">
        <div class="${diamondCls}"></div>
        ${charHtml}
        ${overlayHtml}
        ${contextBubbles}
      </div>
    `;
  }

  private renderPeekHandCard(cardId: string, idx: number): string {
    const c = getCard(cardId);
    const playable = this.isCardPlayableNow(idx);
    const selected = this.sel.kind === 'hand' && this.sel.handIdx === idx;
    const headerStats =
      c.type === 'creature'
        ? `<span class="ph-atk">🗡️${c.atk}</span><span class="ph-hp">❤️${c.hp}</span><span class="ph-cost">💎${c.cost}</span>`
        : `<span class="ph-type">${cardTypeLabel(c)}</span><span class="ph-cost">💎${c.cost}</span>`;

    return `
      <div class="peek-card el-${c.el} ${playable ? 'playable' : ''} ${selected ? 'selected' : ''}" data-hand-idx="${idx}">
        <div class="ph-stats">${headerStats}</div>
        <div class="ph-name">${c.name}</div>
        <div class="ph-art">${renderCardArtSvg(c.motif, c.el)}</div>
        ${c.tier && c.tier >= 2 ? `<div class="ph-tier">제물${c.tier === 3 ? '2' : '1'}</div>` : ''}
      </div>
    `;
  }

  private renderResultModal(): string {
    if (this.state.winner === null) return '';
    const won = this.state.winner === 0;
    const draw = this.state.winner === -1;
    const title = draw ? '무승부!' : won ? '🏆 승 리!' : '💀 패 배...';
    const sub = draw
      ? '치열한 공방 끝에 승부가 나지 않았습니다.'
      : won
      ? `${this.cfg.enemyName}을(를) 제압했습니다! (총 ${this.state.turnNo}턴)`
      : '진형과 제물·함정 타이밍을 가다듬어 다시 도전해 보세요!';

    return `
      <div class="modal-backdrop">
        <div class="rpg-panel" style="width:min(340px,90vw);text-align:center;">
          <h2 class="retro-font" style="margin:6px 0;font-size:28px;color:${won ? 'var(--gold-bright)' : 'var(--crimson)'};">${title}</h2>
          <p style="font-size:13.5px;color:var(--muted);margin:8px 0 16px;">${sub}</p>
          <div style="display:flex;gap:8px;justify-content:center;">
            <button class="btn gold" data-act="rematch">다시 대전</button>
            <button class="btn ghost" data-act="exit">나가기</button>
          </div>
        </div>
      </div>
    `;
  }

  public render() {
    if (this.destroyed) return;
    const P0 = this.state.p[0];
    const P1 = this.state.p[1];
    const m0 = MASTERS[P0.masterId];
    const m1 = MASTERS[P1.masterId];
    const landCard = this.state.land ? getCard(this.state.land.cardId) : null;
    const landCls = landCard ? `land-${landCard.el}` : '';

    const p0HpPct = Math.max(0, Math.min(100, (P0.hp / P0.maxHp) * 100));
    const p1HpPct = Math.max(0, Math.min(100, (P1.hp / P1.maxHp) * 100));

    let quickConfirmHtml = '';
    if (this.sel.kind === 'hand') {
      const hIdx = this.sel.handIdx;
      const c = getCard(P0.hand[hIdx]);
      const playable = this.isCardPlayableNow(hIdx);
      quickConfirmHtml += `<button class="btn small ghost" data-inspect-card="${c.id}">? 상세</button>`;
      if (playable && (c.type === 'trap' || c.type === 'land' || (c.type === 'spell' && getSpellTargets(this.state, 0, c.id)[0] === null))) {
        const label = c.type === 'trap' ? '함정 세트' : c.type === 'land' ? '랜드 발동' : '마법 시전';
        quickConfirmHtml += `<button class="btn small gold" data-act="confirmHand">${label}</button>`;
      }
    }

    const canSkill = !this.busy && this.state.cur === 0 && getMasterSkillTargets(this.state, 0).length > 0;
    const canEnd = !this.busy && this.state.cur === 0 && this.state.winner === null;

    // Render all 12 isometric tiles
    const cellsHtml: string[] = [];
    for (let s = 0; s < 6; s++) cellsHtml.push(this.renderIsoCell(1, s));
    for (let s = 0; s < 6; s++) cellsHtml.push(this.renderIsoCell(0, s));

    this.root.innerHTML = `
      <div class="scm-battle ${landCls}" style="background-image:url('./assets/iso_arena_bg.jpg');">
        <div class="arena-overlay"></div>

        <!-- TOP VS MASTER HEADER (Exact Soul Card Master 4 style!) -->
        <div class="scm-topbar">
          <!-- Enemy Master Left -->
          <div class="vs-side vs-left">
            <div class="vs-portrait el-${m1.el}">${renderCharacterSpriteHtml(m1.motif, m1.el, { facingDown: true })}</div>
            <div class="vs-info">
              <div class="vs-meta">
                <span class="vs-mana">💎${P1.mana}</span>
                <span class="vs-cards">🃏${P1.hand.length}</span>
                ${P1.traps.length ? `<span class="vs-trap-cnt">🔒${P1.traps.length}</span>` : ''}
              </div>
              <div class="vs-hpbar"><div class="vs-hpfill opp" style="width:${p1HpPct}%"></div><span>${P1.hp}/${P1.maxHp}</span></div>
              <div class="vs-name">${P1.name}</div>
            </div>
          </div>

          <!-- Center Turn Counter -->
          <div class="vs-center">
            <div class="vs-turn">T${this.state.turnNo}</div>
            <div class="vs-sys-btns">
              <button class="sys-mini" data-act="speed" title="배속">${this.fastMode ? '2x' : '1x'}</button>
              <button class="sys-mini" data-act="exit" title="나가기">✕</button>
            </div>
          </div>

          <!-- Player Master Right -->
          <div class="vs-side vs-right">
            <div class="vs-info right">
              <div class="vs-meta right">
                <span class="vs-cards">🃏${P0.hand.length}</span>
                <span class="vs-mana">💎${P0.mana}/${P0.maxMana}</span>
              </div>
              <div class="vs-hpbar"><div class="vs-hpfill me" style="width:${p0HpPct}%"></div><span>${P0.hp}/${P0.maxHp}</span></div>
              <div class="vs-name">${P0.name}</div>
            </div>
            <div class="vs-portrait el-${m0.el}">${renderCharacterSpriteHtml(m0.motif, m0.el, { facingDown: false })}</div>
          </div>
        </div>

        <!-- Yellow Retro Instruction Text + Land Pill -->
        <div class="scm-prompt-bar">
          <div class="scm-yellow-msg">${this.message}</div>
          <div class="scm-prompt-extras">
            ${landCard ? `<button class="scm-land-chip el-${landCard.el}" data-inspect-card="${landCard.id}">${ELEMENTS[landCard.el].icon} ${landCard.name}</button>` : ''}
            ${quickConfirmHtml}
          </div>
        </div>

        <!-- ISOMETRIC QUARTER-VIEW DUEL FIELD -->
        <div class="iso-stage">
          ${cellsHtml.join('')}
        </div>

        <!-- Left Edge: Set Trap Cards Peeking (Soul Card Master 4 style!) -->
        <div class="scm-left-traps">
          ${P0.traps
            .map(
              (t, i) => `
              <button class="peek-trap-card" style="top:${i * 22}px;" data-inspect-card="${t.cardId}" title="${getCard(t.cardId).name}">
                <span>✦</span>
              </button>`
            )
            .join('')}
          ${P0.traps.length === 0 ? `<div class="trap-empty-hint">함정 0/2</div>` : ''}
        </div>

        <!-- Right Edge: Master Skill + MY TURN END Twin-Arrow Button! -->
        <div class="scm-right-controls">
          <button class="scm-skill-btn ${this.sel.kind === 'skill' ? 'on' : ''}" data-act="toggleSkill" ${canSkill ? '' : 'disabled'} title="${m0.skillName}: ${m0.skillDesc}">
            ★ ${m0.skillName}<small>💎${m0.skillCost}</small>
          </button>
          <button class="scm-turn-end" data-act="endTurn" ${canEnd ? '' : 'disabled'}>
            <span class="turn-arrows">⟲</span>
            <span class="turn-txt">MY TURN<br/>END</span>
          </button>
        </div>

        <!-- BOTTOM PEEK HAND STRIP (Exact Soul Card Master 4 style!) -->
        <div class="scm-hand">
          ${P0.hand.map((id, idx) => this.renderPeekHandCard(id, idx)).join('')}
        </div>
      </div>

      ${this.modalCardId ? renderCardDetailModalHtml(this.modalCardId) : ''}
      ${this.renderResultModal()}
    `;

    this.bindEvents();
  }

  private bindEvents() {
    this.root.querySelectorAll<HTMLElement>('.iso-cell').forEach(el => {
      el.onclick = () => {
        const side = Number(el.dataset.side) as 0 | 1;
        const slot = Number(el.dataset.slot);
        this.handleCellClick(side, slot);
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-start-move]').forEach(btn => {
      btn.onclick = e => {
        e.stopPropagation();
        sfx.play('click');
        const fromSlot = Number(btn.dataset.startMove);
        this.sel = { kind: 'move', from: fromSlot };
        this.message = '이동하거나 위치를 맞바꿀 아군 칸을 터치해주세요';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-hand-idx]').forEach(el => {
      el.onclick = () => this.handleHandClick(Number(el.dataset.handIdx));
    });

    this.root.querySelectorAll<HTMLElement>('[data-inspect-card]').forEach(el => {
      el.onclick = e => {
        e.stopPropagation();
        sfx.play('click');
        this.modalCardId = el.dataset.inspectCard!;
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-close-modal]').forEach(el => {
      el.onclick = () => {
        this.modalCardId = null;
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-act]').forEach(btn => {
      btn.onclick = () => {
        const act = btn.dataset.act;
        if (act === 'endTurn') {
          sfx.play('click');
          this.executePlayerAction({ type: 'endTurn' });
        } else if (act === 'toggleSkill') {
          sfx.play('click');
          const m = MASTERS[this.state.p[0].masterId];
          if (this.sel.kind === 'skill') {
            this.sel = { kind: 'none' };
            this.message = '마스터 스킬을 취소했습니다';
          } else {
            this.sel = { kind: 'skill' };
            this.message = `[${m.skillName}] ${m.skillDesc}`;
          }
          this.render();
        } else if (act === 'confirmHand' && this.sel.kind === 'hand') {
          const hIdx = this.sel.handIdx;
          const c = getCard(this.state.p[0].hand[hIdx]);
          if (c.type === 'trap') this.executePlayerAction({ type: 'setTrap', handIdx: hIdx });
          else if (c.type === 'land') this.executePlayerAction({ type: 'playLand', handIdx: hIdx });
          else if (c.type === 'spell') this.executePlayerAction({ type: 'playSpell', handIdx: hIdx, target: null });
        } else if (act === 'speed') {
          sfx.play('click');
          this.fastMode = !this.fastMode;
          this.render();
        } else if (act === 'exit') {
          sfx.play('click');
          this.destroy();
          this.cfg.onExit();
        } else if (act === 'rematch') {
          sfx.play('click');
          this.destroy();
          new BattleController(this.root, this.cfg);
        }
      };
    });
  }
}

export function formatCardQuickLine(cardId: string): string {
  const c = getCard(cardId);
  return `${c.name} (${cardTypeLabel(c)} · 비용 ${c.cost}) — ${c.desc}`;
}
