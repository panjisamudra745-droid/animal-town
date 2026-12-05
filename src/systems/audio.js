// Original synthesized audio: no external files or autoplay dependency.
export class AudioSystem {
  constructor() {
    this.ctx = null;
    this.musicVolume = Number(localStorage.getItem('animal-town-music') ?? .18);
    this.sfxVolume = Number(localStorage.getItem('animal-town-sfx') ?? .35);
    this.muted = localStorage.getItem('animal-town-muted') === '1';
    this.musicOsc = null;
    this.musicGain = null;
    this.stepAt = 0;
    const unlock = () => this.unlock();
    addEventListener('pointerdown', unlock, { once: true });
    addEventListener('keydown', unlock, { once: true });
  }
  unlock() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      this.ctx = new Ctx();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    this.startMusic();
  }
  startMusic() {
    if (!this.ctx || this.musicOsc) return;
    this.musicGain=this.ctx.createGain();
    this.musicGain.gain.value=this.muted?0:this.musicVolume*.045;
    this.musicGain.connect(this.ctx.destination);
    this.musicOsc=[196,246.94,293.66].map((freq,i)=>{
      const o=this.ctx.createOscillator();o.type='sine';o.frequency.value=freq;o.detune.value=i===1?3:-3;o.connect(this.musicGain);o.start();return o;
    });
  }
  tone(freq, duration=.09, type='sine', volume=.2, delay=0) {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const t=this.ctx.currentTime+delay, o=this.ctx.createOscillator(), g=this.ctx.createGain();
    o.type=type; o.frequency.setValueAtTime(freq,t);
    g.gain.setValueAtTime(Math.max(.0001,volume*this.sfxVolume),t);
    g.gain.exponentialRampToValueAtTime(.0001,t+duration);
    o.connect(g);g.connect(this.ctx.destination);o.start(t);o.stop(t+duration+.02);
  }
  play(kind) {
    const notes={ui:[520],plant:[330,440],harvest:[440,660,880],coin:[660,880],talk:[390,520],step:[120]};
    const a=notes[kind]||notes.ui;
    if(kind==='step' && performance.now()-this.stepAt<260)return;
    if(kind==='step')this.stepAt=performance.now();
    a.forEach((n,i)=>this.tone(n,.08,'sine',kind==='step'?.035:.16,i*.065));
  }
  setMusic(v){this.musicVolume=Math.max(0,Math.min(1,Number(v)));localStorage.setItem('animal-town-music',this.musicVolume);if(this.musicGain)this.musicGain.gain.setTargetAtTime(this.muted?0:this.musicVolume*.045,this.ctx.currentTime,.15)}
  setSfx(v){this.sfxVolume=Math.max(0,Math.min(1,Number(v)));localStorage.setItem('animal-town-sfx',this.sfxVolume)}
  toggleMute(v){this.muted=!!v;localStorage.setItem('animal-town-muted',this.muted?'1':'0');if(this.musicGain)this.musicGain.gain.setTargetAtTime(this.muted?0:this.musicVolume*.045,this.ctx.currentTime,.1)}
}
