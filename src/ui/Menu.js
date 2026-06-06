import { CONFIG } from '../logic/config.js';
import { computeScore } from '../logic/scoring.js';

export class Menu {
  constructor(game, onRestart) {
    this.game = game;
    this.onRestart = onRestart || (() => {});
    this.onNext = () => {}; // assigned by main.js for story mode (advance to the next stage)
    this.pauseEl = document.getElementById('pause');
    this.resultEl = document.getElementById('result');
    this.resultTitle = document.getElementById('result-title');
    this.resultDetail = document.getElementById('result-detail');
    this.resultNext = document.getElementById('result-next');
    this.paused = false;

    document.getElementById('resume-btn').addEventListener('click', () => this.togglePause(false));
    document.getElementById('restart-btn').addEventListener('click', () => this._restart());
    document.getElementById('result-restart').addEventListener('click', () => this._restart());
    if (this.resultNext) this.resultNext.addEventListener('click', () => this._next());

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && this.game.status === 'playing') this.togglePause(!this.paused);
      if (e.code === 'KeyR' && (this.game.status === 'win' || this.game.status === 'defeat')) this._restart();
    });
  }

  _restart() {
    this.pauseEl.classList.add('hidden');
    this.resultEl.classList.add('hidden');
    this.paused = false;
    this.onRestart();
  }

  _next() {
    this.resultEl.classList.add('hidden');
    this.onNext();
  }

  togglePause(on) {
    this.paused = on;
    this.pauseEl.classList.toggle('hidden', !on);
    if (on) {
      this.game.stop();
      if (this.game.input) this.game.input.clearTactics();
      if (this.game.hireMenu) this.game.hireMenu.setOpen(false);
    } else {
      this.game.start();
    }
  }

  // DOM only — does NOT stop the loop. extra.result is a frozen snapshot (story); arcade reads live state.
  renderResult(status, extra = {}) {
    const g = this.game;
    const r = extra.result || {
      floorsBuilt: g.build.floorsBuilt, targetFloors: CONFIG.targetFloors, incidents: g.incidents,
      score: computeScore({ elapsed: g.elapsed, shiftSeconds: CONFIG.shiftSeconds, floorsBuilt: g.build.floorsBuilt, targetFloors: CONFIG.targetFloors, combo: g.combo, incidents: g.incidents }),
    };
    this.resultTitle.textContent = status === 'win' ? '🏆 완공!' : '💥 현장 붕괴';
    this.resultDetail.textContent = `${r.floorsBuilt}/${r.targetFloors}층 · 사고 ${r.incidents}회 · 점수 ${r.score}`;
    if (this.resultNext) this.resultNext.classList.toggle('hidden', !(extra.mode === 'story' && status === 'win' && extra.hasNext));
    this.resultEl.classList.remove('hidden');
  }

  // Arcade entry point: render + stop the loop (unchanged behavior).
  showResult(status, extra = {}) {
    this.renderResult(status, extra);
    this.game.stop();
  }
}
