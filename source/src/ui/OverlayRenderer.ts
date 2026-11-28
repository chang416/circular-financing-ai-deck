import gsap from 'gsap';
import {
  AI_DEAL_CASES,
  META_REVEAL_STATS,
  PERMISSION_LEVELS,
  PRACTICE_CASES,
  SAFETY_RULES,
  SCENES_META,
  TIMELINE_2026,
  WORK_RECIPES,
} from '../data/deckData';
import { SceneManager } from '../scenes/SceneManager';
import { AudioEngine } from '../engine/AudioEngine';

/**
 * 電影級極簡排版與互動層（v4：頂部左右分列 × 徹底解放下方 80% 銀幕！）
 * - 頂部左：一句話編輯部大標；頂部右：極簡單行互動控制（絕不在畫面底部疊三層 UI 攔腰切斷主角與倒影！）
 * - 底部僅留一條輕盈的口語講解字幕（按 C 可隨時隱藏）與極細頁碼進度列
 */
export class OverlayRenderer {
  private readonly root: HTMLElement;
  private readonly sceneManager: SceneManager;
  private readonly audio: AudioEngine;
  private activeTimeline: gsap.core.Timeline | null = null;
  private counterTweens: gsap.core.Tween[] = [];
  private onSpokenOverride: ((text: string) => void) | null = null;

  constructor(root: HTMLElement, sceneManager: SceneManager, audio: AudioEngine) {
    this.root = root;
    this.sceneManager = sceneManager;
    this.audio = audio;
  }

  public setSpokenOverrideHandler(cb: (text: string) => void): void {
    this.onSpokenOverride = cb;
  }

  public renderScene(index: number, beatIndex = 0): void {
    this.cleanup();
    this.root.innerHTML = this.buildSceneHtml(index, beatIndex);
    this.bindInteractions(index);
    this.animateEntrance();
  }

  public updateHeadline(text: string): void {
    const titleEl = this.root.querySelector<HTMLElement>('.cinema-title');
    if (!titleEl || titleEl.textContent === text) return;
    gsap.fromTo(
      titleEl,
      { opacity: 0.15, y: 6 },
      {
        opacity: 1,
        y: 0,
        duration: 0.42,
        ease: 'power2.out',
        onStart: () => {
          titleEl.textContent = text;
        },
      }
    );
  }

  public syncControlForBeat(sceneIdx: number, beatIdx: number): void {
    const meta = SCENES_META[sceneIdx];
    const beat = meta?.beats[beatIdx];
    if (!beat) return;
    this.updateHeadline(beat.headline);

    if (sceneIdx === 1 && typeof beat.payload === 'string') {
      this.highlightSelector(`[data-scale="${beat.payload}"]`, '[data-scale]');
    } else if (sceneIdx === 2 && (beat.payload === 'A' || beat.payload === 'B')) {
      this.highlightSelector(beat.payload === 'A' ? '#btn-scenario-a' : '#btn-scenario-b', '.dock-btn');
    } else if (sceneIdx === 3) {
      if (beat.action === 'focusDeal' && typeof beat.payload === 'number') {
        this.highlightSelector(`[data-case-idx="${beat.payload}"]`, '[data-case-idx]');
        this.root.querySelector('#btn-xray')?.classList.remove('is-active');
      } else if (beat.action === 'toggleXray') {
        this.root.querySelector('#btn-xray')?.classList.add('is-active');
      }
    } else if (sceneIdx === 4 && typeof beat.payload === 'string') {
      this.highlightSelector(beat.payload === 'calm' ? '#btn-bal-calm' : '#btn-bal-alert', '.dock-btn');
    } else if (sceneIdx === 6 && typeof beat.payload === 'number') {
      this.highlightSelector(`[data-ev-idx="${beat.payload}"]`, '[data-ev-idx]');
    } else if (sceneIdx === 7 && (beat.payload === 'p1' || beat.payload === 'p2')) {
      this.highlightSelector(beat.payload === 'p1' ? '#btn-prac-1' : '#btn-prac-2', '#btn-prac-1, #btn-prac-2');
      this.renderPracticeGates(beat.payload);
    } else if (sceneIdx === 8 && typeof beat.payload === 'number') {
      this.highlightSelector(`[data-phase="${beat.payload}"]`, '[data-phase]');
    } else if (sceneIdx === 9 && typeof beat.payload === 'number') {
      this.highlightSelector(`[data-perm-idx="${beat.payload}"]`, '[data-perm-idx]');
    } else if (sceneIdx === 10 && typeof beat.payload === 'number') {
      this.highlightSelector(`[data-recipe-idx="${beat.payload}"]`, '[data-recipe-idx]');
    } else if (sceneIdx === 11 && typeof beat.payload === 'string') {
      this.highlightSelector(beat.payload === 'rings' ? '#btn-finale-rings' : '#btn-finale-grid', '.dock-btn');
    }
  }

  private highlightSelector(activeSel: string, groupSel: string): void {
    this.root.querySelectorAll(groupSel).forEach((el) => el.classList.remove('is-active'));
    this.root.querySelector(activeSel)?.classList.add('is-active');
  }

  public replayAnimations(): void {
    this.animateEntrance();
  }

  private cleanup(): void {
    this.activeTimeline?.kill();
    this.counterTweens.forEach((t) => t.kill());
    this.counterTweens = [];
  }

  private animateEntrance(): void {
    this.cleanup();
    const targets = this.root.querySelectorAll('[data-anim]');
    if (targets.length === 0) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      targets.forEach((el) => {
        (el as HTMLElement).style.opacity = '1';
      });
      this.animateCounters(true);
      return;
    }

    this.activeTimeline = gsap.timeline();
    this.activeTimeline.fromTo(
      targets,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, ease: 'power3.out', clearProps: 'transform' }
    );
    this.animateCounters(false);
  }

  private animateCounters(immediate: boolean): void {
    const counters = this.root.querySelectorAll<HTMLElement>('[data-count-to]');
    if (counters.length === 0) return;
    counters.forEach((el) => {
      const to = Number(el.dataset.countTo ?? '0');
      const prefix = el.dataset.prefix ?? '';
      const suffix = el.dataset.suffix ?? '';
      const fmt = (v: number) => `${prefix}${Math.round(v).toLocaleString('en-US')}${suffix}`;
      if (immediate) {
        el.textContent = fmt(to);
        return;
      }
      const st = { v: 0 };
      const tw = gsap.to(st, {
        v: to,
        duration: 1.1,
        delay: 0.15,
        ease: 'power2.out',
        onUpdate: () => {
          el.textContent = fmt(st.v);
        },
      });
      this.counterTweens.push(tw);
    });
  }

  private buildTopBand(headline: string, controlsHtml: string, sublineHtml = ''): string {
    return `
      <div class="cinema-top-band">
        <header class="cinema-header">
          <h2 class="cinema-title" data-anim>${headline}</h2>
          ${sublineHtml}
        </header>
        <div class="cinema-dock" data-anim>${controlsHtml}</div>
      </div>`;
  }

  private buildSceneHtml(idx: number, beatIdx: number): string {
    const meta = SCENES_META[idx];
    const beat = meta.beats[beatIdx] ?? meta.beats[0];

    switch (idx) {
      case 0:
        // 第 01 幕：100% 純淨鹽湖巨牆與雕塑人物，零多餘標題遮擋紙牆
        return ``;

      case 1:
        return this.buildTopBand(
          beat.headline,
          `
            <button class="dock-btn is-active" data-scale="low" type="button">早餐店 3 萬</button>
            <button class="dock-btn" data-scale="high" type="button">Meta 四兆巨塔</button>
          `
        );

      case 2:
        return this.buildTopBand(
          beat.headline,
          `
            <button class="dock-btn is-active" id="btn-scenario-a" type="button">情境 A：客滿雙贏</button>
            <button class="dock-btn dock-btn--danger" id="btn-scenario-b" type="button">情境 B：沒人斷流</button>
          `
        );

      case 3: {
        // 完整清楚的六筆交易對手名稱（徹底杜絕三顆都叫「輝達」的 Bug！）
        const shortPairs = [
          '01 輝達↔OpenAI',
          '02 AMD↔OpenAI',
          '03 甲骨文↔OpenAI',
          '04 輝達↔CoreWeave',
          '05 微軟↔Anthropic',
          '06 輝達↔聯發科',
        ];
        const btns = shortPairs
          .map(
            (lbl, i) =>
              `<button class="dock-btn ${i === 0 ? 'is-active' : ''}" data-case-idx="${i}" type="button">${lbl}</button>`
          )
          .join('');
        return this.buildTopBand(
          beat.headline,
          `${btns}<button class="dock-btn dock-btn--accent" id="btn-xray" type="button" aria-pressed="false">X 光透視</button>`
        );
      }

      case 4:
        return this.buildTopBand(
          beat.headline,
          `
            <button class="dock-btn is-active" id="btn-bal-calm" type="button">海面上：估值預期</button>
            <button class="dock-btn dock-btn--danger" id="btn-bal-alert" type="button">潛入水底：109 億虧損</button>
          `
        );

      case 5:
        return this.buildTopBand(
          beat.headline,
          `
            <label for="demand-health-slider" class="dock-slider-label">
              需求 <strong id="demand-health-val" class="tabular">78%</strong>
            </label>
            <input
              id="demand-health-slider"
              class="custom-range"
              type="range"
              min="0"
              max="100"
              step="1"
              value="78"
              aria-valuetext="終端付費需求健康度 78%"
            />
            <button id="btn-domino-fall" class="dock-btn dock-btn--danger" type="button">推倒</button>
            <button id="btn-domino-reset" class="dock-btn" type="button">復原</button>
          `
        );

      case 6: {
        // 初始選中 11/20（索引 6，與 Beat 0 100% 同步！）
        const items = TIMELINE_2026.map(
          (ev, i) =>
            `<button class="dock-btn ${i === 6 ? 'is-active' : ''} ${ev.severity === 'shock' ? 'dock-btn--danger' : ''}" data-ev-idx="${i}" type="button">${ev.date}</button>`
        ).join('');
        return this.buildTopBand(beat.headline, items);
      }

      case 7:
        return this.buildTopBand(
          beat.headline,
          `
            <button class="dock-btn is-active" id="btn-prac-1" type="button">練習 1：A 投 B</button>
            <button class="dock-btn dock-btn--safe" id="btn-prac-2" type="button">練習 2：台積電預付</button>
            <span class="dock-sep" aria-hidden="true"></span>
            <span class="gate-chips" id="prac-gates"></span>
          `
        );

      case 8:
        return this.buildTopBand(
          beat.headline,
          `
            <button class="dock-btn is-active" data-phase="0" type="button">01 想</button>
            <button class="dock-btn" data-phase="1" type="button">02 做</button>
            <button class="dock-btn" data-phase="2" type="button">03 看結果</button>
            <button class="dock-btn" data-phase="3" type="button">04 調整</button>
          `
        );

      case 9: {
        const permBtns = PERMISSION_LEVELS.map(
          (p, i) =>
            `<button class="dock-btn ${i === 1 ? 'is-active' : ''} ${p.warning ? 'dock-btn--danger' : ''}" data-perm-idx="${i}" type="button">${p.name}</button>`
        ).join('');
        return this.buildTopBand(beat.headline, permBtns);
      }

      case 10: {
        const rBtns = WORK_RECIPES.map(
          (r, i) =>
            `<button class="dock-btn ${i === 0 ? 'is-active' : ''}" data-recipe-idx="${i}" type="button">${r.num} ${r.title}</button>`
        ).join('');
        return this.buildTopBand(
          beat.headline,
          `${rBtns}<button class="dock-btn dock-btn--safe" id="btn-safety-toggle" type="button">五守則</button>`
        );
      }

      case 11: {
        // 五組幕後數據改以無邊框純文字眉線優雅置於頂部大標下方，100% 解放底部雕塑人物與雙環！
        const statsInline = META_REVEAL_STATS.map(
          (s) =>
            `<span class="finale-stat"><strong class="tabular" data-count-to="${s.value}" data-prefix="${s.prefix ?? ''}" data-suffix="${s.suffix}">0</strong> ${s.label}</span>`
        ).join('<span class="finale-dot" aria-hidden="true">·</span>');
        return this.buildTopBand(
          beat.headline,
          `
            <button class="dock-btn is-active" id="btn-finale-grid" type="button">126 頁原稿展牆</button>
            <button class="dock-btn dock-btn--accent" id="btn-finale-rings" type="button">重組雙環聖殿</button>
          `,
          `<div class="finale-subline" data-anim>${statsInline}</div>`
        );
      }

      default:
        return '';
    }
  }

  private renderPracticeGates(key: 'p1' | 'p2'): void {
    const host = this.root.querySelector('#prac-gates');
    if (!host) return;
    const pc = PRACTICE_CASES[key];
    host.innerHTML = pc.answers
      .map(
        (a, i) =>
          `<button class="gate-chip gate-chip--${a.highlight}" data-q-idx="${i}" type="button" title="${a.a}">${a.q}</button>`
      )
      .join('');
    host.querySelectorAll<HTMLButtonElement>('[data-q-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qi = Number(btn.dataset.qIdx ?? '0');
        this.sceneManager.dispatchAction('focusQuestion', qi);
        this.onSpokenOverride?.(`${pc.answers[qi].q}：${pc.answers[qi].a}`);
      });
    });
  }

  private bindInteractions(idx: number): void {
    if (idx === 1) {
      this.root.querySelectorAll<HTMLButtonElement>('[data-scale]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const mode = btn.dataset.scale as 'high' | 'low';
          this.highlightSelector(`[data-scale="${mode}"]`, '[data-scale]');
          this.sceneManager.dispatchAction('focusScale', mode);
          this.updateHeadline(mode === 'low' ? '營收創新高，不代表有賺錢。' : '一座超過四兆台幣的算力巨塔。');
          this.onSpokenOverride?.(
            mode === 'low'
              ? '早餐店一天收進 3 萬元叫營收，扣掉 2 萬 5 千元成本，留下來的 5 千元才是獲利。'
              : 'Meta 單一家公司 2026 年資本支出預估 1,350 至 1,450 億美元（超過新台幣 4 兆元），搭配 1 GW 核電等級電力。'
          );
        });
      });
    }

    if (idx === 2) {
      this.root.querySelector('#btn-scenario-a')?.addEventListener('click', () => {
        this.highlightSelector('#btn-scenario-a', '.dock-btn');
        this.sceneManager.dispatchAction('setScenario', 'A');
        this.updateHeadline('賣方出錢給買方，買方再回頭買貨。');
        this.onSpokenOverride?.('情境 A：分店客滿，街上真客人持續帶進新現金，早餐店賺錢付貨款，麵粉廠也拿回真實營收。');
      });
      this.root.querySelector('#btn-scenario-b')?.addEventListener('click', () => {
        this.highlightSelector('#btn-scenario-b', '.dock-btn');
        this.sceneManager.dispatchAction('setScenario', 'B');
        this.updateHeadline('關鍵只有一個：最後誰真的付錢？');
        this.onSpokenOverride?.('情境 B：分店沒人上門，外部現金瞬間斷裂——早餐店付不出貨款，麵粉廠的營收與投資同步蒸發。');
      });
    }

    if (idx === 3) {
      const xrayBtn = this.root.querySelector<HTMLButtonElement>('#btn-xray');
      this.root.querySelectorAll<HTMLButtonElement>('[data-case-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.caseIdx ?? '0');
          this.highlightSelector(`[data-case-idx="${i}"]`, '[data-case-idx]');
          xrayBtn?.classList.remove('is-active');
          xrayBtn?.setAttribute('aria-pressed', 'false');
          this.sceneManager.dispatchAction('focusDeal', i);
          const c = AI_DEAL_CASES[i];
          this.updateHeadline(`${c.title}：把線連成一個圓。`);
          this.onSpokenOverride?.(`${c.title}：${c.moneyFlow}，換取${c.returnFlow}。${c.detail}`);
        });
      });
      xrayBtn?.addEventListener('click', () => {
        const next = !xrayBtn.classList.contains('is-active');
        xrayBtn.classList.toggle('is-active', next);
        xrayBtn.setAttribute('aria-pressed', String(next));
        this.sceneManager.dispatchAction('toggleXray', next);
        if (next) {
          this.updateHeadline('透視核心：輝達同時扮演三種角色。');
          this.onSpokenOverride?.('X 光透視：輝達同時是賣晶片的供應商、入股客戶的股東，以及 CoreWeave 未租算力的保底買家。');
        }
      });
    }

    if (idx === 4) {
      this.root.querySelector('#btn-bal-calm')?.addEventListener('click', () => {
        this.highlightSelector('#btn-bal-calm', '.dock-btn');
        this.sceneManager.dispatchAction('setBalanceMode', 'calm');
        this.updateHeadline('海面之上，市場在交易遙遠的未來。');
        this.onSpokenOverride?.('海面之上：OpenAI 估值 8,520 億美元、Anthropic 上市區間達 1.26 至 1.4 兆美元，市場在為未來預期定價。');
      });
      this.root.querySelector('#btn-bal-alert')?.addEventListener('click', () => {
        this.highlightSelector('#btn-bal-alert', '.dock-btn');
        this.sceneManager.dispatchAction('setBalanceMode', 'alert');
        this.updateHeadline('潛入海面下，虧損比營收更龐大。');
        this.onSpokenOverride?.('潛入海面下：OpenAI 2026 年第三季營收約 100 億美元，但同一季營運虧損高達 109 億美元，虧損大於營收。');
      });
    }

    if (idx === 5) {
      const slider = this.root.querySelector<HTMLInputElement>('#demand-health-slider');
      const valEl = this.root.querySelector<HTMLElement>('#demand-health-val');
      slider?.addEventListener('input', () => {
        const pct = Number(slider.value);
        if (valEl) valEl.textContent = `${pct}%`;
        slider.setAttribute('aria-valuetext', `終端付費需求健康度 ${pct}%`);
        this.sceneManager.dispatchAction('setDemandHealth', pct);
      });
      this.root.querySelector('#btn-domino-fall')?.addEventListener('click', () => {
        this.sceneManager.dispatchAction('triggerDominoFall');
        this.updateHeadline('只要第一張倒下，就會一路連動台灣。');
        this.onSpokenOverride?.('五連骨牌連動：AI 募不到錢 → 付不出機房租金 → 雲端還不出債 → 晶片砍單 → 台灣供應鏈出貨減少。');
      });
      this.root.querySelector('#btn-domino-reset')?.addEventListener('click', () => {
        this.sceneManager.dispatchAction('triggerDominoReset');
        this.updateHeadline('四重風險：從表外舉債到倒債保險。');
        if (slider) slider.value = '78';
        if (valEl) valEl.textContent = '78%';
      });
    }

    if (idx === 6) {
      this.root.querySelectorAll<HTMLButtonElement>('[data-ev-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.evIdx ?? '6');
          this.highlightSelector(`[data-ev-idx="${i}"]`, '[data-ev-idx]');
          this.sceneManager.dispatchAction('focusEvent', i);
          const ev = TIMELINE_2026[i];
          this.updateHeadline(i === 5 ? '台積電的防火牆：2,342 億元客戶預付款。' : `2026/${ev.date}｜${ev.headline}`);
          this.onSpokenOverride?.(`2026 年 ${ev.date}｜${ev.headline}：${ev.detail}`);
        });
      });
    }

    if (idx === 7) {
      this.renderPracticeGates('p1');
      this.root.querySelector('#btn-prac-1')?.addEventListener('click', () => {
        this.highlightSelector('#btn-prac-1', '#btn-prac-1, #btn-prac-2');
        this.sceneManager.dispatchAction('setPractice', 'p1');
        this.renderPracticeGates('p1');
        this.updateHeadline('讀新聞不用算財報，先畫錢的方向。');
        this.onSpokenOverride?.(PRACTICE_CASES.p1.verdict);
      });
      this.root.querySelector('#btn-prac-2')?.addEventListener('click', () => {
        this.highlightSelector('#btn-prac-2', '#btn-prac-1, #btn-prac-2');
        this.sceneManager.dispatchAction('setPractice', 'p2');
        this.renderPracticeGates('p2');
        this.updateHeadline('方向完全相反，就不是循環融資。');
        this.onSpokenOverride?.(PRACTICE_CASES.p2.verdict);
      });
    }

    if (idx === 8) {
      const phaseSpoken = [
        '01 想：收到任務後，先依「目標、範圍、成品格式、邊界」四要素拆解執行計畫。',
        '02 做：主動操作搜尋引擎、打開網頁或讀取本機檔案，不再只靠嘴巴回答。',
        '03 看結果：實測 Gemini 任務查 5 則新聞——3 則原文相符、1 則擋自動瀏覽、1 則遇付費牆。',
        '04 調整：檢查缺漏後自己重試修正，但最後「信不信」的查證仍然是人的責任。',
      ];
      this.root.querySelectorAll<HTMLButtonElement>('[data-phase]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const p = Number(btn.dataset.phase ?? '0');
          this.highlightSelector(`[data-phase="${p}"]`, '[data-phase]');
          this.sceneManager.dispatchAction('focusPhase', p);
          this.onSpokenOverride?.(phaseSpoken[p]);
        });
      });
    }

    if (idx === 9) {
      this.root.querySelectorAll<HTMLButtonElement>('[data-perm-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const p = Number(btn.dataset.permIdx ?? '1');
          this.highlightSelector(`[data-perm-idx="${p}"]`, '[data-perm-idx]');
          this.sceneManager.dispatchAction('setPermission', p);
          const lv = PERMISSION_LEVELS[p];
          this.updateHeadline(lv.warning ? 'Turbo 模式：三道保護結界已全部撤除！' : '寫一次說明書反覆用，權限決定它能動多少。');
          this.onSpokenOverride?.(`${lv.name}（${lv.shieldLayers} 層結界）：${lv.zhSummary}。${lv.advice}。`);
        });
      });
    }

    if (idx === 10) {
      this.root.querySelectorAll<HTMLButtonElement>('[data-recipe-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const i = Number(btn.dataset.recipeIdx ?? '0');
          this.highlightSelector(`[data-recipe-idx="${i}"]`, '[data-recipe-idx]');
          this.sceneManager.dispatchAction('focusRecipe', i);
          const r = WORK_RECIPES[i];
          this.onSpokenOverride?.(`${r.num} ${r.title}：由「${r.who}」搭配「${r.skill}」接上「${r.services}」——${r.keyStep}。`);
        });
      });
      this.root.querySelector('#btn-safety-toggle')?.addEventListener('click', () => {
        this.audio.playTick(620);
        this.onSpokenOverride?.(`五條安全守則：${SAFETY_RULES.join(' ｜ ')}`);
      });
    }

    if (idx === 11) {
      this.root.querySelector('#btn-finale-grid')?.addEventListener('click', () => {
        this.highlightSelector('#btn-finale-grid', '.dock-btn');
        this.sceneManager.dispatchAction('setFinaleMode', 'grid');
        this.updateHeadline(SCENES_META[11].beats[0].headline);
        this.onSpokenOverride?.(SCENES_META[11].beats[0].spoken);
      });
      this.root.querySelector('#btn-finale-rings')?.addEventListener('click', () => {
        this.highlightSelector('#btn-finale-rings', '.dock-btn');
        this.sceneManager.dispatchAction('setFinaleMode', 'rings');
        this.updateHeadline(SCENES_META[11].beats[1].headline);
        this.onSpokenOverride?.(SCENES_META[11].beats[1].spoken);
      });
    }
  }
}
