import { renderCardArtSvg } from '../art/svgArt';
import { sfx } from '../audio/sfx';
import { COLLECTIBLE_CARDS, ELEMENT_ORDER, ELEMENTS, getCard, MASTERS } from '../data/cards';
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
import type { CardType, ElementType, MasterDef, SaveData, StageDef } from '../types';
import { BattleController } from './battleView';
import { rarityClass, renderCardDetailModalHtml, renderCardMiniHtml } from './cardHtml';

type ScreenId = 'home' | 'stages' | 'skirmish' | 'deck' | 'shop' | 'collection' | 'guide' | 'battle';

export class AppShell {
  private root: HTMLElement;
  private save: SaveData;
  private screen: ScreenId = 'home';
  private battle: BattleController | null = null;

  // UI filters & transient modals
  private elFilter: ElementType | 'all' = 'all';
  private typeFilter: CardType | 'all' = 'all';
  private modalCardId: string | null = null;
  private packReveal: { cards: string[]; newCards: string[]; refundGold: number; packName: string } | null = null;
  private skirmishStageIdx = 0;
  private skirmishDiff: 'easy' | 'normal' | 'hard' = 'normal';
  private toastMsg = '';

  constructor(root: HTMLElement) {
    this.root = root;
    this.save = loadSave();
    sfx.enabled = this.save.soundOn;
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
    const ownedUnique = Object.values(this.save.collection).filter(n => n > 0).length;

    return `
      <div class="screen">
        <div class="home-hero">
          <div class="home-crest">🔥 ❄️ 🌿 ✦ ☾</div>
          <h1 class="home-title">소울 카드 크로니클</h1>
          <div class="home-sub">2×3 진형 · 제물 소환 · 함정과 랜드의 클래식 카드 배틀</div>
        </div>

        <div class="rpg-panel home-status">
          <div class="home-master-mini">
            <div class="home-master-art">${renderCardArtSvg(m.motif, m.el)}</div>
            <div>
              <div style="font-size:11px;color:var(--gold);">출전 덱 · ${deck.name}</div>
              <div class="retro-font" style="font-size:15px;">${m.name}</div>
              <div style="font-size:11px;color:var(--muted);">전적 ${this.save.wins}승 ${this.save.losses}패 · 도감 ${ownedUnique}/${COLLECTIBLE_CARDS.length}</div>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:5px;">
            <span class="gold-pill">✦ ${this.save.gold} G</span>
            <button class="btn small ghost" data-act="toggleSound">${this.save.soundOn ? '🔊 효과음 ON' : '🔇 효과음 OFF'}</button>
          </div>
        </div>

        <div class="menu-list">
          <button class="btn gold menu-btn" data-nav="stages">
            <span class="m-ic">⚔️</span>
            <span class="m-txt">
              <strong>아레나 투어 (${this.save.clearedStages.length}/${STAGES.length})</strong>
              <small>8명의 속성 라이벌을 꺾고 골드와 카드를 모으세요</small>
            </span>
          </button>

          <button class="btn menu-btn" data-nav="skirmish">
            <span class="m-ic">🎲</span>
            <span class="m-txt">
              <strong>자유 대전</strong>
              <small>원하는 라이벌 덱과 난이도(쉬움/보통/어려움)로 1:1 대결</small>
            </span>
          </button>

          <button class="btn menu-btn" data-nav="deck">
            <span class="m-ic">🃏</span>
            <span class="m-txt">
              <strong>덱 편성 & 마스터 선택</strong>
              <small>Lv.1~3 제물 비율, 함정·랜드 조합 및 3명의 마스터 변경</small>
            </span>
          </button>

          <button class="btn menu-btn" data-nav="shop">
            <span class="m-ic">✨</span>
            <span class="m-txt">
              <strong>카드 상점 · 봉인 팩 개봉</strong>
              <small>모험가/왕실/속성 봉인 팩에서 SR·전설 UR 카드 획득</small>
            </span>
          </button>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <button class="btn ghost" data-nav="collection">📖 카드 도감</button>
            <button class="btn ghost" data-nav="guide">📜 전투 규칙</button>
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
        <div class="stage-card el-${st.el} ${isCleared ? 'cleared' : ''} ${!isUnlocked ? 'locked' : ''}">
          <div class="stage-art">${renderCardArtSvg(m.motif, st.el)}</div>
          <div class="stage-info">
            <div class="stage-title">${st.title} ${isCleared ? '✅ 클리어' : ''}</div>
            <div class="stage-name">${ELEMENTS[st.el].icon} ${st.name}</div>
            <div class="stage-meta">${st.archetype} · HP ${st.hp} · ${diffBadge}</div>
            <div class="stage-meta" style="color:var(--gold-bright);">보상 ${st.rewardGold}G ${!isCleared ? `(+첫 클리어 ${st.firstClearGold}G)` : ''}</div>
          </div>
          <button class="btn small ${isUnlocked ? 'gold' : 'ghost'}" data-stage-id="${st.id}" ${isUnlocked ? '' : 'disabled'}>
            ${isUnlocked ? '도전' : '🔒'}
          </button>
        </div>
      `;
    }).join('');

    return `
      <div class="screen">
        <div class="topbar">
          <button class="btn small ghost" data-nav="home">← 홈</button>
          <h2>아레나 투어</h2>
          <span class="gold-pill">✦ ${this.save.gold} G</span>
        </div>
        ${this.toastMsg ? `<div class="rpg-panel" style="border-color:var(--crimson);font-size:13px;">${this.toastMsg}</div>` : ''}
        <div style="display:flex;flex-direction:column;gap:8px;">${rows}</div>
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
          <span class="gold-pill">✦ ${this.save.gold} G</span>
        </div>
        ${this.toastMsg ? `<div class="rpg-panel" style="border-color:var(--crimson);font-size:13px;">${this.toastMsg}</div>` : ''}

        <div class="rpg-panel">
          <div style="font-size:12px;color:var(--gold);margin-bottom:8px;">1. 상대 AI 덱 아키타입 선택</div>
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;">
            ${STAGES.map(
              (st, idx) => `
              <button class="btn small ${idx === this.skirmishStageIdx ? 'gold' : 'ghost'}" data-pick-rival="${idx}" style="justify-content:flex-start;">
                ${ELEMENTS[st.el].icon} ${st.name}
              </button>`
            ).join('')}
          </div>
          <div style="margin-top:10px;font-size:12px;color:var(--muted);">
            <strong>${chosen.archetype}</strong> — "${chosen.quote}"
          </div>
        </div>

        <div class="rpg-panel">
          <div style="font-size:12px;color:var(--gold);margin-bottom:8px;">2. AI 난이도 선택</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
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

        <button class="btn gold" style="padding:15px;font-size:17px;" data-act="startSkirmish">⚔️ 자유 대전 시작!</button>
      </div>
    `;
  }

  private renderDeck(): string {
    const deck = getActiveDeck(this.save);
    const check = validateDeck(deck.cards, this.save.collection);

    // Count copies in deck
    const inDeck: Record<string, number> = {};
    let lv1 = 0, lv2 = 0, lv3 = 0, spells = 0, traps = 0, lands = 0;
    for (const id of deck.cards) {
      inDeck[id] = (inDeck[id] ?? 0) + 1;
      const c = getCard(id);
      if (c.type === 'creature') {
        if (c.tier === 3) lv3++;
        else if (c.tier === 2) lv2++;
        else lv1++;
      } else if (c.type === 'spell') spells++;
      else if (c.type === 'trap') traps++;
      else lands++;
    }

    const filtered = COLLECTIBLE_CARDS.filter(c => {
      if ((this.save.collection[c.id] ?? 0) === 0) return false;
      if (this.elFilter !== 'all' && c.el !== this.elFilter) return false;
      if (this.typeFilter !== 'all' && c.type !== this.typeFilter) return false;
      return true;
    });

    return `
      <div class="screen">
        <div class="topbar">
          <button class="btn small ghost" data-nav="home">← 홈</button>
          <h2>덱 편성 (${deck.cards.length}/${DECK_SIZE})</h2>
          <button class="btn small gold" data-act="autoDeck">자동 완성</button>
        </div>

        <!-- Deck Slot Tabs -->
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;">
          ${this.save.decks
            .map(
              (d, i) => `
            <button class="btn small ${i === this.save.activeDeckIdx ? 'gold' : 'ghost'}" data-deck-slot="${i}">
              덱 ${i + 1} (${d.cards.length})
            </button>`
            )
            .join('')}
        </div>

        <!-- Master Picker -->
        <div class="rpg-panel" style="padding:10px;">
          <div style="font-size:11.5px;color:var(--gold);margin-bottom:6px;">출전 마스터 선택 (고유 스킬 + 직접 전투)</div>
          <div class="master-pick-grid">
            ${(Object.keys(MASTERS) as MasterDef['id'][])
              .map(mid => {
                const m = MASTERS[mid];
                return `
                  <button class="master-pick ${deck.masterId === mid ? 'on' : ''}" data-pick-master="${mid}">
                    <div class="master-pick-art">${renderCardArtSvg(m.motif, m.el)}</div>
                    <div style="font-size:11.5px;font-weight:800;">${m.name.split(' ').pop()}</div>
                    <div style="font-size:10px;color:var(--muted);">HP${m.hp} · ${m.skillName}</div>
                  </button>
                `;
              })
              .join('')}
          </div>
          <div style="margin-top:6px;font-size:11.5px;color:var(--muted);">
            ★ <strong>${MASTERS[deck.masterId].skillName}</strong> (마나 ${MASTERS[deck.masterId].skillCost}): ${MASTERS[deck.masterId].skillDesc}
          </div>
        </div>

        <!-- Curve & Validation -->
        <div class="curve-bar">
          <span class="curve-pill">Lv.1: <strong>${lv1}</strong></span>
          <span class="curve-pill">Lv.2: <strong>${lv2}</strong></span>
          <span class="curve-pill">Lv.3: <strong>${lv3}</strong></span>
          <span class="curve-pill">마법: <strong>${spells}</strong></span>
          <span class="curve-pill">함정: <strong>${traps}</strong></span>
          <span class="curve-pill">랜드: <strong>${lands}</strong></span>
        </div>
        ${
          !check.ok
            ? `<div style="font-size:12px;color:#ff8f9b;padding:0 4px;">⚠️ ${check.reason}</div>`
            : `<div style="font-size:12px;color:var(--emerald);padding:0 4px;">✅ 출전 가능한 완성 덱입니다!</div>`
        }

        <!-- Filters -->
        <div class="filter-row">
          <button class="chip ${this.elFilter === 'all' ? 'on' : ''}" data-el-filter="all">전체</button>
          ${ELEMENT_ORDER.map(
            el => `<button class="chip ${this.elFilter === el ? 'on' : ''}" data-el-filter="${el}">${ELEMENTS[el].icon}${ELEMENTS[el].name}</button>`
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
        </div>

        <!-- Cards Grid (tap to add, right-click or - button to remove) -->
        <div class="card-grid">
          ${filtered
            .map(c => {
              const owned = this.save.collection[c.id] ?? 0;
              const used = inDeck[c.id] ?? 0;
              return `
                <div style="display:flex;flex-direction:column;align-items:center;gap:4px;">
                  <div data-deck-add="${c.id}">
                    ${renderCardMiniHtml(c.id, { playable: used > 0, badge: `${used}/${owned}` })}
                  </div>
                  <div style="display:flex;gap:4px;">
                    <button class="btn small ghost" style="padding:2px 8px;" data-deck-rem="${c.id}" ${used === 0 ? 'disabled' : ''}>−</button>
                    <button class="btn small ghost" style="padding:2px 7px;" data-inspect-card="${c.id}">?</button>
                    <button class="btn small gold" style="padding:2px 8px;" data-deck-add="${c.id}" ${used >= owned || used >= MAX_COPIES || deck.cards.length >= DECK_SIZE ? 'disabled' : ''}>+</button>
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
          <span class="gold-pill">✦ ${this.save.gold} G</span>
        </div>

        <div style="font-size:12.5px;color:var(--muted);padding:0 4px;">
          팩을 개봉해 60종의 생물·함정·랜드와 전설 UR 에이스를 모으세요! 3장 초과 중복 카드는 자동으로 골드로 환급됩니다.
        </div>

        <div style="display:flex;flex-direction:column;gap:9px;">
          ${SHOP_PACKS.map(
            pk => `
            <div class="rpg-panel pack-card ${pk.element ? `el-${pk.element}` : ''}">
              <div class="pack-icon">${pk.element ? ELEMENTS[pk.element].icon : pk.guaranteedRarity === 'SR' ? '👑' : '✨'}</div>
              <div style="flex:1;">
                <div class="retro-font" style="font-size:16px;color:var(--gold-bright);">${pk.name}</div>
                <div style="font-size:12px;color:var(--muted);margin-top:2px;">${pk.desc}</div>
              </div>
              <button class="btn small gold" data-buy-pack="${pk.id}" ${this.save.gold < pk.price ? 'disabled' : ''}>
                ✦ ${pk.price}G
              </button>
            </div>
          `
          ).join('')}
        </div>
      </div>
      ${
        this.packReveal
          ? `
        <div class="modal-backdrop" data-close-pack="1">
          <div class="rpg-panel" style="width:min(420px,94vw);text-align:center;" onclick="event.stopPropagation()">
            <h2 class="retro-font" style="margin:4px 0;color:var(--gold-bright);">✨ ${this.packReveal.packName} 개봉!</h2>
            <div class="pack-reveal-grid">
              ${this.packReveal.cards
                .map(
                  (id, i) => `
                  <div class="reveal-card-anim" style="animation-delay:${i * 90}ms;" data-inspect-card="${id}">
                    ${renderCardMiniHtml(id, {
                      playable: true,
                      badge: this.packReveal!.newCards.includes(id) ? 'NEW!' : getCard(id).rarity,
                      extraClass: rarityClass(getCard(id).rarity),
                    })}
                  </div>
                `
                )
                .join('')}
            </div>
            ${
              this.packReveal.refundGold > 0
                ? `<div style="font-size:12.5px;color:var(--gold-bright);margin-bottom:10px;">중복 초과 카드 환급: +${this.packReveal.refundGold} G</div>`
                : ''
            }
            <button class="btn gold" data-close-pack="1">확인</button>
          </div>
        </div>
      `
          : ''
      }
    `;
  }

  private renderCollection(): string {
    const ownedTotal = Object.values(this.save.collection).filter(n => n > 0).length;
    const filtered = COLLECTIBLE_CARDS.filter(c => {
      if (this.elFilter !== 'all' && c.el !== this.elFilter) return false;
      if (this.typeFilter !== 'all' && c.type !== this.typeFilter) return false;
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
            el => `<button class="chip ${this.elFilter === el ? 'on' : ''}" data-el-filter="${el}">${ELEMENTS[el].icon}${ELEMENTS[el].name}</button>`
          ).join('')}
        </div>

        <div class="card-grid">
          ${filtered
            .map(c => {
              const owned = this.save.collection[c.id] ?? 0;
              return `
                <div data-inspect-card="${c.id}">
                  ${renderCardMiniHtml(c.id, { playable: owned > 0, badge: owned > 0 ? `×${owned}` : '미보유' })}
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

        <div class="rpg-panel guide-block">
          <h3>1. 2×3 진형과 마스터</h3>
          <ul>
            <li>필드는 <strong>앞열 3칸 + 뒷열 3칸</strong>으로 구성되며, 그중 1칸에 내 <strong>마스터</strong>가 직접 서 있습니다.</li>
            <li><strong>앞열 보호:</strong> 앞열에 생물이 있으면 바로 뒷칸의 생물과 마스터는 근접 공격을 받지 않습니다. (단, <strong>원거리·비행</strong>은 무시!)</li>
            <li><strong>마스터 직접 전투:</strong> 마스터가 앞열에 서거나 앞칸이 비어 있으면 마스터도 직접 공격할 수 있습니다!</li>
          </ul>
        </div>

        <div class="rpg-panel guide-block">
          <h3>2. 제물 소환 (Lv.1 → Lv.2 → Lv.3)</h3>
          <ul>
            <li><strong>Lv.1 생물:</strong> 마나를 내고 빈 칸에 바로 소환합니다.</li>
            <li><strong>Lv.2 상급 생물:</strong> 필드의 아군 생물 <strong>1장을 제물</strong>로 바쳐 그 자리에 강림합니다.</li>
            <li><strong>Lv.3 전설 에이스:</strong> 아군 생물 <strong>2장 (또는 Lv.2 생물 1장)</strong>을 제물로 바쳐 압도적인 에이스를 강림시킵니다!</li>
          </ul>
        </div>

        <div class="rpg-panel guide-block">
          <h3>3. 위치 교체 (바꿔치기)</h3>
          <ul>
            <li>매 턴 <strong>1회 무료</strong>로 내 필드의 두 칸(생물↔생물, 생물↔빈 칸, <strong>마스터 이동 포함</strong>)의 위치를 맞바꿀 수 있습니다.</li>
            <li>체력이 적은 앞열 생물을 뒤로 빼고 탱커나 <strong>기사도</strong> 생물을 앞으로 올려 마스터를 지키세요!</li>
          </ul>
        </div>

        <div class="rpg-panel guide-block">
          <h3>4. 함정(트랩) & 랜드(필드) & 속성 상성</h3>
          <ul>
            <li><strong>함정 카드:</strong> 최대 2장까지 뒷면으로 세트해 두면 적의 공격·소환·마법·아군 파괴 시 자동 발동하여 판을 뒤집습니다.</li>
            <li><strong>랜드 마법:</strong> 전장 전체에 단 1개만 적용됩니다. 새 랜드를 쓰면 기존 랜드를 덮어씁니다!</li>
            <li><strong>속성 상성 (1.5배 피해):</strong> 🔥화염 &gt; 🌿대지 &gt; ❄️냉기 &gt; 🔥화염 / ✦성광 ↔ ☾어둠 (상호 약점!)</li>
          </ul>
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

    this.root.innerHTML = `
      ${html}
      ${this.modalCardId ? renderCardDetailModalHtml(this.modalCardId, this.save.collection[this.modalCardId] ?? 0) : ''}
    `;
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

    this.root.querySelectorAll<HTMLElement>('[data-deck-add]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.deckAdd!;
        const deck = getActiveDeck(this.save);
        const owned = this.save.collection[id] ?? 0;
        const used = deck.cards.filter(c => c === id).length;
        if (deck.cards.length < DECK_SIZE && used < owned && used < MAX_COPIES) {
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
        this.save.gold -= pk.price;
        const cards = openCardPack(pk);
        const { newCards, refundGold } = grantCardsToSave(this.save, cards);
        sfx.play('pack');
        this.packReveal = { cards, newCards, refundGold, packName: pk.name };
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
      el.onclick = () => {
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
          persistSave(this.save);
          if (sfx.enabled) sfx.play('click');
          this.render();
        } else if (act === 'autoDeck') {
          sfx.play('summon');
          const deck = getActiveDeck(this.save);
          deck.cards = buildAutoDeck(this.save.collection, this.elFilter === 'all' ? undefined : this.elFilter);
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
          });
        }
      };
    });
  }
}
