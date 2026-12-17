import { pxElementIcon, pxIcon } from '../art/pixelIcons';
import { cardImage, renderCharacterSpriteHtml, renderFaceHtml } from '../art/svgArt';
import { bgm } from '../audio/bgm';
import { sfx } from '../audio/sfx';
import { COLLECTIBLE_CARDS, ELEMENT_ORDER, ELEMENTS, getCard, MASTERS, TRIBES } from '../data/cards';
import { baseId, GRADE_NAMES, gradeOf, GRADES, withGrade } from '../data/grades';
import { DECK_SIZE, MAX_COPIES, SHOP_PACKS, STAGES } from '../data/stages';
import {
  buildAutoDeck,
  getActiveDeck,
  grantCardsToSave,
  loadSave,
  openCardPack,
  persistSave,
  validateDeck,
} from '../state/storage';
import type { CardType, ElementType, MasterDef, SaveData, StageDef, Tribe } from '../types';
import { BattleController } from './battleView';
import { renderCardDetailModalHtml, renderCardMiniHtml } from './cardHtml';

/** Card shown on the front of each pack. */
const PACK_COVER: Record<string, string> = {
  basic: 'f_knight', royal: 'l_valkyrie', fire: 'f_dragon', water: 'w_leviathan', forest: 'g_treant', light: 'l_seraph', dark: 'd_demon', neutral: 'n_captain',
};

/** The last stage belongs to the undead king, whatever element his deck uses. */
const stageMark = (st: StageDef, size: number) =>
  st.guardian ? `<img src="./assets/ui/fac_undead.png" width="${size + 5}" height="${size + 5}" alt="" style="image-rendering:pixelated;vertical-align:-3px" />` : pxElementIcon(st.el, size);

type ScreenId = 'home' | 'stages' | 'skirmish' | 'deck' | 'shop' | 'collection' | 'guide' | 'battle';

export class AppShell {
  private root: HTMLElement;
  private save: SaveData;
  private screen: ScreenId = 'home';
  private battle: BattleController | null = null;

  private elFilter: ElementType | 'all' = 'all';
  private typeFilter: CardType | 'all' = 'all';
  private tribeFilter: Tribe | 'all' = 'all';
  private modalCardId: string | null = null;
  private shownScreen: ScreenId | null = null;
  /** The pack whose price button was pressed once: the second press buys it. */
  private confirmPack: string | null = null;
  /** Index of the card flipped last, so only that one plays its flip. */
  private lastFlip = -1;
  private packReveal: { cards: string[]; newCards: string[]; refundGold: number; packName: string; opened: Set<number> } | null = null;
  private skirmishStageIdx = 0;
  private skirmishDiff: 'easy' | 'normal' | 'hard' = 'normal';
  private toastMsg = '';

  constructor(root: HTMLElement) {
    this.root = root;
    this.save = loadSave();
    sfx.enabled = this.save.soundOn;
    bgm.enabled = this.save.soundOn;
    this.render();
  }

  private navigate(next: ScreenId) {
    if (this.battle) {
      this.battle.destroy();
      this.battle = null;
    }
    this.root.classList.toggle('in-battle', next === 'battle');
    this.screen = next;
    this.modalCardId = null;
    this.toastMsg = '';
    this.elFilter = 'all';
    this.typeFilter = 'all';
    this.tribeFilter = 'all';
    this.render();
  }

  private startBattle(opts: {
    enemyName: string;
    enemyMaster: MasterDef['id'];
    enemyDeck: string[];
    enemyHp?: number;
    enemyManaBonus?: number;
    difficulty: 'easy' | 'normal' | 'hard';
    stage?: StageDef;
    guardian?: StageDef['guardian'];
    enemySprite?: string;
  }) {
    const deck = getActiveDeck(this.save);
    const check = validateDeck(deck.cards, this.save.collection);
    if (!check.ok) {
      this.toastMsg = `덱 오류: ${check.reason}`;
      this.render();
      return;
    }

    const stageIdx = opts.stage ? STAGES.findIndex(s => s.id === opts.stage!.id) : -1;
    const nextStage = stageIdx >= 0 && stageIdx + 1 < STAGES.length ? STAGES[stageIdx + 1] : undefined;

    this.screen = 'battle';
    this.root.classList.add('in-battle');
    this.battle = new BattleController(this.root, {
      playerName: MASTERS[deck.masterId].name.split(' ').pop() ?? '플레이어',
      playerMaster: deck.masterId,
      playerDeck: deck.cards,
      enemyName: opts.enemyName,
      enemyMaster: opts.enemyMaster,
      enemyDeck: opts.enemyDeck,
      enemyHp: opts.enemyHp,
      enemyManaBonus: opts.enemyManaBonus,
      difficulty: opts.difficulty,
      stage: opts.stage,
      guardian: opts.guardian ?? opts.stage?.guardian,
      enemySprite: opts.enemySprite ?? opts.stage?.sprite,
      hasNextStage: Boolean(nextStage),
      onFinish: ({ won, draw, stage }) => {
        let rewardGold = 0;
        let firstClearBonus = 0;
        if (won) {
          this.save.wins++;
          if (stage) {
            const firstClear = !this.save.clearedStages.includes(stage.id);
            firstClearBonus = firstClear ? stage.firstClearGold : 0;
            rewardGold = stage.rewardGold + firstClearBonus;
            this.save.gold += rewardGold;
            if (firstClear) this.save.clearedStages.push(stage.id);
          } else {
            rewardGold = opts.difficulty === 'hard' ? 140 : opts.difficulty === 'normal' ? 95 : 65;
            this.save.gold += rewardGold;
          }
        } else if (!draw) {
          this.save.losses++;
          rewardGold = 25;
          this.save.gold += rewardGold;
        }
        persistSave(this.save);
        return { rewardGold, firstClearBonus };
      },
      onNextStage: nextStage
        ? () => {
            this.startBattle({
              enemyName: nextStage.name,
              enemyMaster: nextStage.masterId,
              enemyDeck: nextStage.deck,
              enemyHp: nextStage.hp,
              enemyManaBonus: nextStage.manaBonus,
              difficulty: nextStage.difficulty,
              stage: nextStage,
            });
          }
        : undefined,
      onGoShop: () => this.navigate('shop'),
      onExit: () => {
        this.navigate(opts.stage ? 'stages' : 'home');
      },
    });
  }

  private renderHome(): string {
    const deck = getActiveDeck(this.save);
    const m = MASTERS[deck.masterId];
    const ownedUnique = new Set(Object.keys(this.save.collection).filter(id => this.save.collection[id] > 0).map(baseId)).size;

    // The two strongest creatures of the active deck stand beside the master
    const showcaseUnits = Array.from(
      new Set(
        deck.cards
          .map(id => getCard(id))
          .filter(c => c.type === 'creature')
          .sort((a, b) => (b.tier ?? 1) - (a.tier ?? 1))
          .map(c => c.id)
      )
    ).slice(0, 2);
    const leftCard = showcaseUnits[0] ? getCard(showcaseUnits[0]) : getCard('f_dragon');
    const rightCard = showcaseUnits[1] ? getCard(showcaseUnits[1]) : getCard('f_knight');

    return `
      <div class="screen home-screen">
        <div class="home-layout">
          <div class="home-left-col">
            <div class="home-diorama" style="background-image:url('./assets/scenes/${m.el === 'light' ? 'light' : m.el === 'dark' ? 'dark' : 'neutral'}_wide.png')">
              <div class="diorama-vignette"></div>
              <div class="diorama-top">
                <h1 class="home-title">카드 로드</h1>
                <div class="home-title-sub">CARD ROAD</div>
              </div>

              <div class="diorama-actors">
                <div class="dio-actor side-l el-${leftCard.el}">
                  <div class="dio-pad"></div>
                  ${renderCharacterSpriteHtml(leftCard.motif)}
                </div>
                <div class="dio-actor center-m el-${m.el}">
                  <div class="dio-pad master"></div>
                  ${renderCharacterSpriteHtml(m.motif)}
                </div>
                <div class="dio-actor side-r el-${rightCard.el}">
                  <div class="dio-pad"></div>
                  ${renderCharacterSpriteHtml(rightCard.motif, true)}
                </div>
              </div>
            </div>

            <div class="rpg-panel home-status">
              <div class="home-master-mini">
                ${renderFaceHtml(m.motif, m.el)}
                <div>
                  <div class="hm-deck-tag">${pxIcon('crown', 11)} ${deck.name}</div>
                  <div class="retro-font hm-master-name">${m.name}</div>
                  <div class="hm-record">${this.save.wins}승 ${this.save.losses}패 · 도감 ${ownedUnique}/${COLLECTIBLE_CARDS.length}</div>
                </div>
              </div>
              <div class="hm-right">
                <span class="gold-pill">${pxIcon('gold', 13)} ${this.save.gold} G</span>
                <button class="btn small ghost" data-act="toggleSound">${this.save.soundOn ? '소리 ON' : '소리 OFF'}</button>
              </div>
            </div>
          </div>

          <div class="home-right-col">
            <div class="menu-list">
              <button class="btn gold menu-btn" data-nav="stages">
                <span class="m-ic">${pxIcon('sword', 20)}</span>
                <span class="m-txt">
                  <strong>아레나 투어 (${this.save.clearedStages.length}/${STAGES.length})</strong>
                  <small>8명의 라이벌 · 골드와 카드팩</small>
                </span>
              </button>

              <button class="btn menu-btn" data-nav="skirmish">
                <span class="m-ic">${pxIcon('skull', 20)}</span>
                <span class="m-txt">
                  <strong>자유 대전</strong>
                  <small>원하는 라이벌 덱 & 난이도 선택 1:1 대결</small>
                </span>
              </button>

              <button class="btn menu-btn" data-nav="deck">
                <span class="m-ic">${pxIcon('card', 20)}</span>
                <span class="m-txt">
                  <strong>덱 편성 & 마스터</strong>
                  <small>Lv.1~3 제물 비율 · 함정 · 랜드 조합</small>
                </span>
              </button>

              <button class="btn menu-btn" data-nav="shop">
                <span class="m-ic">${pxIcon('star', 20)}</span>
                <span class="m-txt">
                  <strong>카드 상점 · 봉인 팩</strong>
                  <small>다섯 등급 카드 획득</small>
                </span>
              </button>

              <div class="menu-sub-row">
                <button class="btn ghost" data-nav="collection">${pxIcon('card', 14)} 카드 도감</button>
                <button class="btn ghost" data-nav="guide">${pxIcon('scroll', 14)} 전투 규칙</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  private renderStages(): string {
    const cleared = this.save.clearedStages;
    const rows = STAGES.map((st, idx) => {
      const isCleared = cleared.includes(st.id);
      const isUnlocked = idx === 0 || cleared.includes(STAGES[idx - 1].id);
      const m = MASTERS[st.masterId];
      const diffBadge = st.difficulty === 'hard' ? '어려움' : st.difficulty === 'normal' ? '보통' : '쉬움';

      return `
        <div class="stage-card el-${st.el} ${isCleared ? 'cleared' : ''} ${!isUnlocked ? 'locked' : ''} ${st.guardian ? 'boss' : ''}">
          ${renderFaceHtml(m.motif, st.el, st.guardian ?? st.sprite)}
          <div class="stage-info">
            <div class="stage-title">${st.title} ${isCleared ? '· CLEAR' : ''}</div>
            <div class="stage-name">${stageMark(st, 14)} ${st.name}</div>
            <div class="stage-meta">${st.archetype} · HP ${st.hp} · ${diffBadge}</div>
            <div class="stage-meta stage-reward">${pxIcon('gold', 11)} ${st.rewardGold}G ${!isCleared ? `(+첫 클리어 ${st.firstClearGold}G)` : ''}</div>
          </div>
          <button class="btn small ${isUnlocked ? 'gold' : 'ghost'}" data-stage-id="${st.id}" ${isUnlocked ? '' : 'disabled'}>
            ${isUnlocked ? '도전' : pxIcon('lock', 13)}
          </button>
        </div>
      `;
    }).join('');

    return `
      <div class="screen">
        <div class="topbar">
          <button class="btn small ghost" data-nav="home">← 홈</button>
          <h2>아레나 투어</h2>
          <span class="gold-pill">${pxIcon('gold', 13)} ${this.save.gold} G</span>
        </div>
        ${this.toastMsg ? `<div class="rpg-panel deck-bad">${this.toastMsg}</div>` : ''}
        <div class="landscape-2col">${rows}</div>
      </div>
    `;
  }

  private renderSkirmish(): string {
    const chosen = STAGES[this.skirmishStageIdx];
    return `
      <div class="screen">
        <div class="topbar">
          <button class="btn small ghost" data-nav="home">← 홈</button>
          <h2>자유 대전</h2>
          <span class="gold-pill">${pxIcon('gold', 13)} ${this.save.gold} G</span>
        </div>
        ${this.toastMsg ? `<div class="rpg-panel deck-bad">${this.toastMsg}</div>` : ''}

        <div class="landscape-2col">
          <div class="rpg-panel">
            <div class="sec-label">1. 상대 라이벌 아키타입</div>
            <div class="rival-grid">
              ${STAGES.map(
                (st, idx) => `
                <button class="btn small ${idx === this.skirmishStageIdx ? 'gold' : 'ghost'}" data-pick-rival="${idx}">
                  ${renderFaceHtml(MASTERS[st.masterId].motif, st.el, st.guardian ?? st.sprite)}
                  <span>${stageMark(st, 12)} ${st.name}</span>
                </button>`
              ).join('')}
            </div>
            <div class="rival-quote">
              ${chosen.archetype} — "${chosen.quote}"
            </div>
          </div>

          <div class="start-col">
            <div class="rpg-panel">
              <div class="sec-label">2. AI 난이도 선택</div>
              <div class="diff-grid">
                ${(['easy', 'normal', 'hard'] as const)
                  .map(
                    d => `
                    <button class="btn ${this.skirmishDiff === d ? 'gold' : 'ghost'}" data-pick-diff="${d}">
                      ${d === 'easy' ? '쉬움' : d === 'normal' ? '보통' : '어려움'}
                    </button>`
                  )
                  .join('')}
              </div>
            </div>
            <button class="btn gold big" data-act="startSkirmish">${pxIcon('sword', 18)} 자유 대전 시작!</button>
          </div>
        </div>
      </div>
    `;
  }

  private renderDeck(): string {
    const deck = getActiveDeck(this.save);
    const check = validateDeck(deck.cards, this.save.collection);

    const inDeck: Record<string, number> = {};
    const tribeCounts: Record<string, number> = {};
    let lv1 = 0, lv2 = 0, lv3 = 0, spells = 0, traps = 0, lands = 0;
    for (const id of deck.cards) {
      inDeck[id] = (inDeck[id] ?? 0) + 1;
      const c = getCard(id);
      if (c.type === 'creature') {
        if (c.tier === 3) lv3++;
        else if (c.tier === 2) lv2++;
        else lv1++;
        if (c.tribe) tribeCounts[c.tribe] = (tribeCounts[c.tribe] ?? 0) + 1;
      } else if (c.type === 'spell') spells++;
      else if (c.type === 'trap') traps++;
      else lands++;
    }
    const tribeSummaryHtml = Object.entries(tribeCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([t, n]) => {
        const tr = TRIBES[t as keyof typeof TRIBES];
        return `<span class="curve-pill" style="border-color:${tr.color}">${tr.name} ${n}</span>`;
      })
      .join('');

    // Each owned grade is its own entry, strongest first
    const ownedCards = COLLECTIBLE_CARDS.flatMap(c => [...GRADES].reverse().map(g => getCard(withGrade(c.id, g))));
    const perCard: Record<string, number> = {};
    for (const id of deck.cards) perCard[baseId(id)] = (perCard[baseId(id)] ?? 0) + 1;
    const filtered = ownedCards.filter(c => {
      if ((this.save.collection[c.id] ?? 0) === 0) return false;
      if (this.elFilter !== 'all' && c.el !== this.elFilter) return false;
      if (this.typeFilter !== 'all' && c.type !== this.typeFilter) return false;
      if (this.tribeFilter !== 'all' && c.tribe !== this.tribeFilter) return false;
      return true;
    });

    return `
      <div class="screen">
        <div class="topbar">
          <button class="btn small ghost" data-nav="home">← 홈</button>
          <h2>덱 편성 (${deck.cards.length}/${DECK_SIZE})</h2>
          <button class="btn small gold" data-act="autoDeck">자동 완성</button>
        </div>

        <div class="diff-grid">
          ${this.save.decks
            .map(
              (d, i) => `
            <button class="btn small ${i === this.save.activeDeckIdx ? 'gold' : 'ghost'}" data-deck-slot="${i}">
              ${d.name} (${d.cards.length})
            </button>`
            )
            .join('')}
        </div>

        <div class="rpg-panel">
          <div class="sec-label">출전 마스터 선택</div>
          <div class="master-pick-grid">
            ${(Object.keys(MASTERS) as MasterDef['id'][])
              .map(mid => {
                const m = MASTERS[mid];
                return `
                  <button class="master-pick ${deck.masterId === mid ? 'on' : ''}" data-pick-master="${mid}">
                    ${renderFaceHtml(m.motif, m.el)}
                    <div>${m.name.split(' ').pop()}</div>
                    <small>HP ${m.hp} · ${m.skillName}</small>
                  </button>
                `;
              })
              .join('')}
          </div>
          <div class="rival-quote">
            ${pxIcon('star', 12)} <strong>${MASTERS[deck.masterId].skillName}</strong> (소울 ${MASTERS[deck.masterId].skillCost}): ${MASTERS[deck.masterId].skillDesc}
          </div>
        </div>

        <div class="curve-bar">
          <span class="curve-pill">Lv.1 <strong>${lv1}</strong></span>
          <span class="curve-pill">Lv.2 <strong>${lv2}</strong></span>
          <span class="curve-pill">Lv.3 <strong>${lv3}</strong></span>
          <span class="curve-pill">마법 <strong>${spells}</strong></span>
          <span class="curve-pill">함정 <strong>${traps}</strong></span>
          <span class="curve-pill">랜드 <strong>${lands}</strong></span>
          ${tribeSummaryHtml}
        </div>
        ${
          !check.ok
            ? `<div class="deck-bad">${check.reason}</div>`
            : `<div class="deck-ok">출전 가능한 완성 덱입니다!</div>`
        }

        <div class="filter-row">
          <button class="chip ${this.elFilter === 'all' ? 'on' : ''}" data-el-filter="all">전체</button>
          ${ELEMENT_ORDER.map(
            el => `<button class="chip ${this.elFilter === el ? 'on' : ''}" data-el-filter="${el}">${pxElementIcon(el, 11)} ${ELEMENTS[el].name}</button>`
          ).join('')}
        </div>
        <div class="filter-row">
          ${(['all', 'creature', 'spell', 'trap', 'land'] as const)
            .map(
              tp => `<button class="chip ${this.typeFilter === tp ? 'on' : ''}" data-type-filter="${tp}">
                ${tp === 'all' ? '모든 종류' : tp === 'creature' ? '생물' : tp === 'spell' ? '마법' : tp === 'trap' ? '함정' : '랜드'}
              </button>`
            )
            .join('')}
          <i class="chip-gap"></i>
          <button class="chip ${this.tribeFilter === 'all' ? 'on' : ''}" data-tribe-filter="all">모든 종족</button>
          ${(Object.keys(TRIBES) as Tribe[])
            .map(
              tr => `<button class="chip ${this.tribeFilter === tr ? 'on' : ''}" data-tribe-filter="${tr}" >${TRIBES[tr].name}</button>`
            )
            .join('')}
        </div>

        <div class="card-grid">
          ${filtered
            .map(c => {
              const owned = this.save.collection[c.id] ?? 0;
              const used = inDeck[c.id] ?? 0;
              return `
                <div class="deck-cell">
                  <div data-deck-add="${c.id}">
                    ${renderCardMiniHtml(c.id, { playable: used > 0, badge: `${used}/${owned}` })}
                  </div>
                  <div class="deck-btns">
                    <button class="btn small ghost" data-deck-rem="${c.id}" ${used === 0 ? 'disabled' : ''}>−</button>
                    <button class="btn small ghost" data-inspect-card="${c.id}">?</button>
                    <button class="btn small gold" data-deck-add="${c.id}" ${used >= owned || (perCard[baseId(c.id)] ?? 0) >= MAX_COPIES || deck.cards.length >= DECK_SIZE ? 'disabled' : ''}>+</button>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>
    `;
  }

  private renderShop(): string {
    return `
      <div class="screen">
        <div class="topbar">
          <button class="btn small ghost" data-nav="home">← 홈</button>
          <h2>카드 상점</h2>
          <span class="gold-pill">${pxIcon('gold', 13)} ${this.save.gold - (this.packReveal && this.packReveal.opened.size < this.packReveal.cards.length ? this.packReveal.refundGold : 0)} G</span>
        </div>

        <div class="note">
          팩을 열면 카드가 일반·고급·희귀·영웅·전설 중 한 등급으로 나옵니다. 등급이 높을수록 조금 더 강합니다. 같은 등급이 3장을 넘으면 골드로 돌려받습니다.
        </div>

        <div class="landscape-2col">
          ${SHOP_PACKS.map(
            pk => `
            <div class="rpg-panel pack-card ${pk.element ? `el-${pk.element}` : ''}">
              <img class="pack-art" src="${cardImage({ id: PACK_COVER[pk.element ?? (pk.guaranteedRarity === 'SR' ? 'royal' : 'basic')] })}" alt="" draggable="false" />
              <div style="flex:1;min-width:0;">
                <div class="pack-name">${pk.name}</div>
                <div class="pack-desc">${pk.desc}</div>
              </div>
              <button class="btn small ${this.confirmPack === pk.id ? 'red' : 'gold'}" data-buy-pack="${pk.id}" ${this.save.gold < pk.price ? 'disabled' : ''}>
                ${this.confirmPack === pk.id ? `${pk.price}G 사기` : `${pxIcon('gold', 11)} ${pk.price}G`}
              </button>
            </div>
          `
          ).join('')}
        </div>
      </div>
      ${
        this.packReveal
          ? `
        <div class="modal-backdrop">
          <div class="rpg-panel pack-modal" onclick="event.stopPropagation()">
            <h2>${this.packReveal.packName}</h2>
            <div class="note">${this.packReveal.opened.size < this.packReveal.cards.length ? '카드를 눌러 한 장씩 뒤집으세요' : '카드를 누르면 자세히 볼 수 있습니다'}</div>
            <div class="pack-reveal-grid">
              ${this.packReveal.cards
                .map(
                  (id, i) =>
                    this.packReveal!.opened.has(i)
                      ? `<div class="reveal-slot" data-inspect-card="${id}">
                          <div class="reveal-card reveal-g${gradeOf(id)} ${i === this.lastFlip ? 'fresh' : ''}">${renderCardMiniHtml(id)}</div>
                          <div class="reveal-tag g${gradeOf(id)}">${GRADE_NAMES[gradeOf(id)]}${this.packReveal!.newCards.includes(id) ? (GRADES.some(g => withGrade(id, g) !== id && (this.save.collection[withGrade(id, g)] ?? 0) > 0) ? ' · 새 등급' : ' · 새 카드') : ''}</div>
                        </div>`
                      : `<button class="reveal-slot back" data-flip="${i}" aria-label="카드 뒤집기"><img src="./assets/cards/back.png" alt="" draggable="false" /></button>`
                )
                .join('')}
            </div>
            ${
              this.packReveal.refundGold > 0 && this.packReveal.opened.size === this.packReveal.cards.length
                ? `<div class="dc-owned" style="text-align:center;margin-bottom:10px;">중복 초과 환급: +${this.packReveal.refundGold} G</div>`
                : ''
            }
            ${
              this.packReveal.opened.size < this.packReveal.cards.length
                ? '<button class="btn" data-flip="all">모두 뒤집기</button>'
                : '<button class="btn gold" data-close-pack="1">확인</button>'
            }
          </div>
        </div>
      `
          : ''
      }
    `;
  }

  private renderCollection(): string {
    const ownedTotal = new Set(Object.keys(this.save.collection).filter(id => this.save.collection[id] > 0).map(baseId)).size;
    const filtered = COLLECTIBLE_CARDS.filter(c => {
      if (this.elFilter !== 'all' && c.el !== this.elFilter) return false;
      if (this.typeFilter !== 'all' && c.type !== this.typeFilter) return false;
      if (this.tribeFilter !== 'all' && c.tribe !== this.tribeFilter) return false;
      return true;
    });

    return `
      <div class="screen">
        <div class="topbar">
          <button class="btn small ghost" data-nav="home">← 홈</button>
          <h2>카드 도감 (${ownedTotal}/${COLLECTIBLE_CARDS.length})</h2>
        </div>

        <div class="filter-row">
          <button class="chip ${this.elFilter === 'all' ? 'on' : ''}" data-el-filter="all">전체</button>
          ${ELEMENT_ORDER.map(
            el => `<button class="chip ${this.elFilter === el ? 'on' : ''}" data-el-filter="${el}">${pxElementIcon(el, 11)} ${ELEMENTS[el].name}</button>`
          ).join('')}
        </div>
        <div class="filter-row">
          <button class="chip ${this.tribeFilter === 'all' ? 'on' : ''}" data-tribe-filter="all">모든 종족</button>
          ${(Object.keys(TRIBES) as Tribe[])
            .map(
              tr => `<button class="chip ${this.tribeFilter === tr ? 'on' : ''}" data-tribe-filter="${tr}">${TRIBES[tr].name}</button>`
            )
            .join('')}
        </div>

        <div class="card-grid">
          ${filtered
            .map(c => {
              // Shows the best grade you own; the detail view lists all five
              const best = [...GRADES].reverse().map(g => withGrade(c.id, g)).find(id => (this.save.collection[id] ?? 0) > 0);
              const total = GRADES.reduce((n, g) => n + (this.save.collection[withGrade(c.id, g)] ?? 0), 0);
              return `
                <div data-inspect-card="${best ?? c.id}">
                  ${renderCardMiniHtml(best ?? c.id, { playable: total > 0, badge: total > 0 ? `${total}장` : '미보유' })}
                </div>
              `;
            })
            .join('')}
        </div>
      </div>
    `;
  }

  private renderGuide(): string {
    return `
      <div class="screen">
        <div class="topbar">
          <button class="btn small ghost" data-nav="home">← 홈</button>
          <h2>전투 규칙 가이드</h2>
        </div>

        <div class="landscape-2col">
          <div class="rpg-panel guide-block">
            <h3>1. 2×3 진형과 마스터</h3>
            <ul>
              <li>앞열 3칸 + 뒷열 3칸 중 1칸에 내 <strong>마스터</strong>가 직접 서 있습니다.</li>
              <li><strong>앞열 보호:</strong> 앞열에 캐릭터가 있으면 바로 뒷칸은 근접 공격을 받지 않습니다. (원거리·비행 무시)</li>
              <li><strong>마스터 직접 전투:</strong> 마스터 앞칸이 비어 있거나 앞열에 서면 직접 공격이 가능합니다.</li>
            </ul>
          </div>

          <div class="rpg-panel guide-block">
            <h3>2. 제물 소환과 카드 등급</h3>
            <ul>
              <li><strong>Lv.1:</strong> 소울로 빈 칸에 소환 / <strong>Lv.2:</strong> 아군 1체 제물 / <strong>Lv.3:</strong> 아군 2체(또는 Lv.2 1체) 제물!</li>
              <li><strong>다섯 등급:</strong> 같은 카드가 일반 → 고급 → 희귀 → 영웅 → 전설로 있고, 위로 갈수록 조금씩 강해집니다. 덱에는 등급을 합쳐 3장까지 넣습니다.</li>
              <li><strong>보스:</strong> Lv.3 생물이 나타나면 전용 배경으로 바뀝니다.</li>
            </ul>
          </div>

          <div class="rpg-panel guide-block">
            <h3>3. 위치 교체 & 패 교체</h3>
            <ul>
              <li><strong>위치 교체(턴당 1회 무료):</strong> 캐릭터 선택 후 ✥ 버튼이나 빈 칸 터치로 이동·바꿔치기.</li>
              <li><strong>패 교체(턴당 1회 무료):</strong> 손패 카드 선택 후 교체 버튼으로 패 말림 방지.</li>
            </ul>
          </div>

          <div class="rpg-panel guide-block">
            <h3>4. 함정 · 랜드 · 상성</h3>
            <ul>
              <li><strong>함정(최대 2장):</strong> 공격 반사, 마법 무효화, 빙결 덫 등 조건 충족 시 자동 발동!</li>
              <li><strong>랜드(전장 1개):</strong> 속성 강화 + 날씨 효과. 새 랜드로 덮어쓰기 가능.</li>
              <li><strong>상성(1.5배):</strong> 화염 &gt; 대지 &gt; 냉기 &gt; 화염 / 성광 ↔ 어둠</li>
            </ul>
          </div>

          <div class="rpg-panel guide-block">
            <h3>5. 종족 시너지 (같은 종족 2체+)</h3>
            <ul>
              ${(Object.keys(TRIBES) as Tribe[])
                .map(
                  tr => `<li><strong>${TRIBES[tr].name}:</strong> ${TRIBES[tr].synergyDesc}</li>`
                )
                .join('')}
            </ul>
          </div>
        </div>
      </div>
    `;
  }

  public render() {
    if (this.screen === 'battle') return;

    let html = '';
    switch (this.screen) {
      case 'home': html = this.renderHome(); break;
      case 'stages': html = this.renderStages(); break;
      case 'skirmish': html = this.renderSkirmish(); break;
      case 'deck': html = this.renderDeck(); break;
      case 'shop': html = this.renderShop(); break;
      case 'collection': html = this.renderCollection(); break;
      case 'guide': html = this.renderGuide(); break;
    }

    // The same screen keeps its place when a card is opened, closed or added
    const old = this.root.querySelector<HTMLElement>('.screen');
    const kept = this.shownScreen === this.screen ? [old?.scrollTop ?? 0, old?.parentElement?.scrollTop ?? 0, window.scrollY, ...Array.from(this.root.querySelectorAll('.filter-row'), el => el.scrollLeft)] : null;
    this.shownScreen = this.screen;
    bgm.play('home');
    this.root.innerHTML = `
      ${html}
      ${this.modalCardId ? renderCardDetailModalHtml(this.modalCardId, this.save.collection) : ''}
    `;
    if (kept) {
      const now = this.root.querySelector<HTMLElement>('.screen');
      if (now) now.scrollTop = kept[0];
      if (now?.parentElement) now.parentElement.scrollTop = kept[1];
      window.scrollTo(0, kept[2]);
      this.root.querySelectorAll('.filter-row').forEach((el, n) => (el.scrollLeft = kept[3 + n] ?? 0));
    }
    this.bindEvents();
  }

  private bindEvents() {
    this.root.querySelectorAll<HTMLElement>('[data-nav]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.navigate(btn.dataset.nav as ScreenId);
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-stage-id]').forEach(btn => {
      btn.onclick = () => {
        const st = STAGES.find(s => s.id === btn.dataset.stageId);
        if (!st) return;
        sfx.play('click');
        this.startBattle({
          enemyName: st.name,
          enemyMaster: st.masterId,
          enemyDeck: st.deck,
          enemyHp: st.hp,
          enemyManaBonus: st.manaBonus,
          difficulty: st.difficulty,
          stage: st,
        });
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-pick-rival]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.skirmishStageIdx = Number(btn.dataset.pickRival);
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-pick-diff]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.skirmishDiff = btn.dataset.pickDiff as 'easy' | 'normal' | 'hard';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-deck-slot]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.save.activeDeckIdx = Number(btn.dataset.deckSlot);
        persistSave(this.save);
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-pick-master]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        const deck = getActiveDeck(this.save);
        deck.masterId = btn.dataset.pickMaster as MasterDef['id'];
        persistSave(this.save);
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-el-filter]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.elFilter = btn.dataset.elFilter as ElementType | 'all';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-type-filter]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.typeFilter = btn.dataset.typeFilter as CardType | 'all';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-tribe-filter]').forEach(btn => {
      btn.onclick = () => {
        sfx.play('click');
        this.tribeFilter = btn.dataset.tribeFilter as Tribe | 'all';
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-deck-add]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.deckAdd!;
        const deck = getActiveDeck(this.save);
        const owned = this.save.collection[id] ?? 0;
        const used = deck.cards.filter(c => c === id).length;
        const copies = deck.cards.filter(c => baseId(c) === baseId(id)).length;
        if (deck.cards.length < DECK_SIZE && used < owned && copies < MAX_COPIES) {
          sfx.play('click');
          deck.cards.push(id);
          persistSave(this.save);
          this.render();
        }
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-deck-rem]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.deckRem!;
        const deck = getActiveDeck(this.save);
        const idx = deck.cards.indexOf(id);
        if (idx >= 0) {
          sfx.play('click');
          deck.cards.splice(idx, 1);
          persistSave(this.save);
          this.render();
        }
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-buy-pack]').forEach(btn => {
      btn.onclick = () => {
        const pk = SHOP_PACKS.find(p => p.id === btn.dataset.buyPack);
        if (!pk || this.save.gold < pk.price) return;
        if (this.confirmPack !== pk.id) {
          sfx.play('click');
          this.confirmPack = pk.id;
          this.render();
          return;
        }
        this.confirmPack = null;
        this.save.gold -= pk.price;
        const cards = openCardPack(pk);
        const { newCards, refundGold } = grantCardsToSave(this.save, cards);
        sfx.play('pack');
        this.packReveal = { cards, newCards, refundGold, packName: pk.name, opened: new Set() };
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-flip]').forEach(el => {
      el.onclick = () => {
        const pr = this.packReveal;
        if (!pr) return;
        const which = el.dataset.flip === 'all' ? pr.cards.map((_, i) => i).filter(i => !pr.opened.has(i)) : [Number(el.dataset.flip)];
        which.forEach(i => pr.opened.add(i));
        this.lastFlip = which.length === 1 ? which[0] : -1;
        const best = Math.max(...which.map(i => gradeOf(pr.cards[i])));
        sfx.play(best === 5 ? 'summonUR' : best >= 4 ? 'summonSR' : best === 3 ? 'summonRare' : 'click');
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-close-pack]').forEach(el => {
      el.onclick = () => {
        this.packReveal = null;
        this.render();
      };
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
      el.onclick = e => {
        if (el.classList.contains('modal-backdrop') && (e.target as HTMLElement).closest('[data-modal-body]')) return;
        this.modalCardId = null;
        this.render();
      };
    });

    this.root.querySelectorAll<HTMLElement>('[data-act]').forEach(btn => {
      btn.onclick = () => {
        const act = btn.dataset.act;
        if (act === 'toggleSound') {
          this.save.soundOn = !this.save.soundOn;
          sfx.enabled = this.save.soundOn;
          bgm.enabled = this.save.soundOn;
          persistSave(this.save);
          if (sfx.enabled) sfx.play('click');
          this.render();
        } else if (act === 'autoDeck') {
          sfx.play('summonRare');
          const deck = getActiveDeck(this.save);
          deck.cards = buildAutoDeck(
            this.save.collection,
            this.elFilter === 'all' ? undefined : this.elFilter,
            this.tribeFilter === 'all' ? undefined : this.tribeFilter
          );
          persistSave(this.save);
          this.render();
        } else if (act === 'startSkirmish') {
          sfx.play('click');
          const st = STAGES[this.skirmishStageIdx];
          this.startBattle({
            enemyName: st.name,
            enemyMaster: st.masterId,
            enemyDeck: st.deck,
            enemyHp: this.skirmishDiff === 'hard' ? 32 : this.skirmishDiff === 'normal' ? 28 : 24,
            enemyManaBonus: this.skirmishDiff === 'hard' ? 1 : 0,
            difficulty: this.skirmishDiff,
            guardian: st.guardian,
            enemySprite: st.sprite,
          });
        }
      };
    });
  }
}
