// Original little swing loop. Schedule on the audio clock so game speed and
// dropped frames can't change the pitch, the tempo or the bell's ring.
const chords = [
  [48, 55, 64, 67, 71], [45, 52, 60, 64, 67], [50, 57, 62, 65, 69], [43, 50, 59, 64, 65],
  [48, 55, 64, 67, 69], [45, 52, 61, 64, 67], [50, 57, 60, 65, 69], [43, 50, 59, 62, 65],
];
const tune = [
  [76,0,79,81,0,79,76,0], [72,0,0,76,79,0,76,0],
  [74,0,77,0,81,0,77,74], [71,0,74,0,0,0,72,74],
  [76,79,0,81,79,0,76,0], [73,0,76,79,81,0,0,0],
  [77,0,74,0,72,0,69,0], [67,0,0,71,72,0,0,0],
];
const cues = {
  click: [66], place: [65,72], upgrade: [65,69,72,77], sell: [72,65],
  start: [60,67,72], clear: [67,72,76,79], lose: [67,65,63,62,55],
  win: [60,64,67,72,0,67,72,76,79,84], perk: [72,76,79,84], leak: [49,43],
  boss: [48,48,0,43], combo: [79,83], wrong: [47,46],
};
const hz = n => 440 * 2 ** ((n-69)/12);

export class Sound {
  constructor(settings) {
    this.settings = settings;
    this.beat = 0;
    this.lastPop = this.lastClap = this.lastWarning = -1;
  }

  unlock() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio || (!this.settings.music && !this.settings.sound)) return;
    try {
      if (!this.ctx) {
        this.ctx = new Audio();
        const limiter = this.ctx.createDynamicsCompressor();
        limiter.connect(this.ctx.destination);
        this.fx = this.ctx.createGain();
        this.song = this.ctx.createGain();
        this.fx.connect(limiter);
        this.song.connect(limiter);
        this.sync();
      }
      if (!document.hidden && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    } catch { /* Some embedded browsers block Web Audio. */ }
  }

  sync() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.fx.gain.setTargetAtTime(this.settings.sound ? 0.48 : 0,t,0.028);
    this.song.gain.setTargetAtTime(this.settings.music ? 0.33 : 0,t,0.05);
    if (!this.settings.music) {
      clearInterval(this.timer);
      this.timer = null;
    } else if (!this.timer) {
      this.next = t+0.08;
      this.timer = setInterval(() => this.schedule(),80);
    }
  }

  visibility() {
    if (!this.ctx) return;
    if (document.hidden) this.ctx.suspend().catch(() => {});
    else this.unlock();
  }

  note(bus, start, freq, duration, volume, type = 'sine', end) {
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq,start);
    if (end) osc.frequency.exponentialRampToValueAtTime(end,start+duration);
    env.gain.setValueAtTime(0.0001,start);
    env.gain.linearRampToValueAtTime(volume,start+0.009);
    env.gain.exponentialRampToValueAtTime(0.0001,start+duration);
    osc.connect(env).connect(bus);
    osc.start(start);
    osc.stop(start+duration+0.01);
  }

  schedule() {
    const now = this.ctx.currentTime;
    if (this.next < now) this.next = now+0.02;
    while (this.next < now+0.28) {
      const i = this.beat % 8, bar = Math.floor(this.beat/8) % 8;
      const chord = chords[bar], melody = tune[bar][i];
      if (i%2 === 0) this.note(this.song,this.next,hz(chord[i === 4 ? 1:0]-12),0.44,0.22,'triangle');
      if (i === 2 || i === 6 || (i === 5 && bar%2===1)) {
        chord.slice(2).forEach((n,j) => this.note(this.song,this.next+j*0.012,hz(n),0.33,0.068,'triangle'));
      }
      if (melody && this.beat % 256 < 192) {
        this.note(this.song,this.next,hz(melody),0.52,0.1);
        this.note(this.song,this.next,hz(melody)*2,0.16,0.024);
      }
      if (i===2 || i===6) this.note(this.song,this.next,1350,0.08,0.035,'triangle',310);
      this.next += i%2 === 0 ? 0.326 : 0.226;
      this.beat++;
    }
  }

  cue(kind) {
    if (!this.ctx || !this.settings.sound) return;
    const now = this.ctx.currentTime;
    if (kind === 'bell') {
      for (const dt of [0,0.24]) {
        for (const [mult,volume] of [[1,0.38],[2.01,0.12],[3.11,0.055],[4.18,0.03]]) {
          this.note(this.fx, now+dt, 587*mult,1.8,volume);
        }
      }
    } else if (kind === 'pop') {
      if (now - this.lastPop < 0.1) return;
      this.lastPop = now;
      this.note(this.fx,now,420,0.115,0.17,'sine',1050);
    } else if (kind === 'hand' || kind === 'splash') {
      if (now - this.lastClap < 0.15) return;
      this.lastClap = now;
      this.note(this.fx,now,kind==='hand'?440:200,0.09,0.12,'triangle',93);
    } else if (cues[kind]) {
      if (kind === 'leak') {
        if (now-this.lastWarning < 0.4) return;
        this.lastWarning = now;
      }
      const fast = ['click','place','wrong','sell'].includes(kind);
      cues[kind].forEach((n,i) => {
        if (n) this.note(this.fx,now+i*(fast?0.052:0.095),hz(n),fast?0.14:0.45,fast?0.14:0.23,'triangle');
      });
    }
  }
}
