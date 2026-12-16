/* PlayInMo sound — © 2026 Proloy Mitra. All rights reserved.
 * Every sound and music loop is generated in the browser with the Web Audio API.
 * Nothing is downloaded or streamed, so there is no third-party audio to license.
 *
 * PimSound.make(kind) returns an object that behaves like an <audio> element for the
 * things games use (play, pause, loop, volume, muted, currentTime, cloneNode, onended),
 * so a game can swap `new Audio('file.mp3')` for `PimSound.make('pop')` and nothing else changes.
 *
 * Effects: pop click bounce bounce2 coin win lose level punch bell beep wood wrong key move capture place flip shuffle
 * Music (loop): music-arcade music-calm music-puzzle music-cafe music-chill
 */
(function (global) {
    'use strict';
    let ac = null, master = null;
    function ctx() {
        if (!ac) {
            const AC = global.AudioContext || global.webkitAudioContext;
            if (!AC) return null;
            ac = new AC();
            master = ac.createGain(); master.gain.value = 0.6; master.connect(ac.destination);
        }
        if (ac.state === 'suspended') ac.resume();
        return ac;
    }
    // browsers only allow sound after the player touches the page
    ['pointerdown', 'touchstart', 'keydown', 'click'].forEach((e) =>
        global.addEventListener(e, () => { const c = ctx(); if (c && c.state === 'suspended') c.resume(); }, { passive: true }));

    function tone(out, f, t, dur, type, vol, fEnd) {
        const c = ac, o = c.createOscillator(), g = c.createGain();
        o.type = type; o.frequency.setValueAtTime(f, t);
        if (fEnd) o.frequency.exponentialRampToValueAtTime(fEnd, t + dur);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.03);
        return o;
    }
    function noise(out, t, dur, vol, filterType, freq) {
        const c = ac, n = Math.max(1, Math.floor(c.sampleRate * dur)), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
        const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
        f.type = filterType || 'lowpass'; f.frequency.value = freq || 1200; g.gain.value = vol;
        s.buffer = buf; s.connect(f); f.connect(g); g.connect(out); s.start(t);
        return s;
    }

    // one-shot effects: each draws into `out` starting at time t and returns its length in seconds
    const SFX = {
        pop(o, t) { const k = 0.9 + Math.random() * 0.25; tone(o, 1050 * k, t, 0.09, 'sine', 0.35, 320 * k); noise(o, t, 0.03, 0.12, 'highpass', 2200); return 0.12; },
        click(o, t) { tone(o, 1800, t, 0.03, 'square', 0.08, 1200); return 0.05; },
        key(o, t) { tone(o, 900, t, 0.04, 'triangle', 0.15, 700); noise(o, t, 0.02, 0.06, 'highpass', 3000); return 0.06; },
        bounce(o, t) { tone(o, 420, t, 0.08, 'sine', 0.3, 760); return 0.1; },
        bounce2(o, t) { tone(o, 620, t, 0.07, 'triangle', 0.22, 440); return 0.09; },
        coin(o, t) { tone(o, 988, t, 0.07, 'square', 0.12); tone(o, 1319, t + 0.07, 0.18, 'square', 0.12); return 0.27; },
        win(o, t) { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => { tone(o, f, t + i * 0.1, 0.35, 'triangle', 0.22); tone(o, f * 2, t + i * 0.1, 0.2, 'sine', 0.05); }); return 0.75; },
        level(o, t) { [659.25, 783.99, 987.77, 1318.5].forEach((f, i) => tone(o, f, t + i * 0.07, 0.25, 'triangle', 0.2)); return 0.5; },
        lose(o, t) { [392, 330, 262, 196].forEach((f, i) => tone(o, f, t + i * 0.15, 0.32, 'triangle', 0.2)); return 0.8; },
        wrong(o, t) { tone(o, 220, t, 0.14, 'sawtooth', 0.12, 180); tone(o, 196, t + 0.13, 0.22, 'sawtooth', 0.12, 150); return 0.38; },
        punch(o, t) { tone(o, 140, t, 0.12, 'sine', 0.55, 55); noise(o, t, 0.08, 0.4, 'lowpass', 900); return 0.14; },
        bell(o, t) { [880, 1760, 2640].forEach((f, i) => tone(o, f, t, 1.4 - i * 0.3, 'sine', 0.22 / (i + 1))); tone(o, 880, t + 0.35, 1.2, 'sine', 0.15); return 1.6; },
        beep(o, t) { tone(o, 1000, t, 0.12, 'square', 0.09); return 0.14; },
        wood(o, t) { [0, 0.06, 0.11].forEach((d, i) => { tone(o, 300 + i * 60, t + d, 0.05, 'triangle', 0.25, 200); noise(o, t + d, 0.03, 0.15, 'bandpass', 1500); }); return 0.2; },
        move(o, t) { noise(o, t, 0.05, 0.35, 'bandpass', 900); tone(o, 220, t, 0.06, 'sine', 0.2, 160); return 0.08; },
        capture(o, t) { noise(o, t, 0.06, 0.45, 'bandpass', 700); tone(o, 180, t, 0.1, 'sine', 0.3, 110); tone(o, 520, t + 0.05, 0.12, 'triangle', 0.1); return 0.18; },
        place(o, t) { tone(o, 330, t, 0.08, 'sine', 0.3, 260); noise(o, t, 0.03, 0.12, 'lowpass', 1500); return 0.1; },
        flip(o, t) { noise(o, t, 0.06, 0.25, 'highpass', 1800); tone(o, 700, t, 0.05, 'triangle', 0.08, 900); return 0.08; },
        shuffle(o, t) { for (let i = 0; i < 8; i++) noise(o, t + i * 0.035, 0.04, 0.18, 'highpass', 2000); return 0.32; }
    };

    // looping music: chord pads, a soft bass and a short melody, scheduled a little ahead
    const MOODS = {
        arcade: { bpm: 118, wave: 'square', chords: [[261.63, 329.63, 392], [220, 261.63, 329.63], [174.61, 220, 261.63], [196, 246.94, 293.66]], mel: [[0, 4], [1, 2], [2, 3], [3, 1], [4, 4], [5, 2], [6, 0], [7, 3]], pad: 0.025, lead: 0.03 },
        calm:   { bpm: 72,  wave: 'sine', chords: [[220, 261.63, 329.63], [174.61, 220, 261.63], [261.63, 329.63, 392], [196, 246.94, 293.66]], mel: [[0, 2], [3, 4], [6, 3]], pad: 0.05, lead: 0.035 },
        puzzle: { bpm: 96,  wave: 'triangle', chords: [[261.63, 329.63, 392], [220, 261.63, 329.63], [174.61, 220, 261.63], [196, 246.94, 293.66]], mel: [[0, 4], [1, 2], [2, 1], [3, 2], [4, 4], [5, 2], [6, 1], [7, 0]], pad: 0.05, lead: 0.045 },
        cafe:   { bpm: 84,  wave: 'sine', chords: [[293.66, 349.23, 440, 523.25], [196, 246.94, 293.66, 349.23], [261.63, 329.63, 392, 493.88], [220, 261.63, 329.63, 392]], mel: [[1, 3], [3, 2], [5, 4], [6, 1]], pad: 0.035, lead: 0.03 },
        chill:  { bpm: 88,  wave: 'triangle', chords: [[233.08, 293.66, 349.23], [196, 233.08, 293.66], [155.56, 196, 233.08], [174.61, 220, 261.63]], mel: [[0, 2], [2, 3], [4, 4], [6, 2], [7, 1]], pad: 0.045, lead: 0.035 }
    };
    function scheduleBar(m, out, t0, ch) {
        const beat = 60 / m.bpm, len = beat * 4;
        ch.forEach((f) => {
            const o = ac.createOscillator(), g = ac.createGain(); o.type = m.wave === 'square' ? 'triangle' : m.wave; o.frequency.value = f / 2;
            g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(m.pad, t0 + Math.min(0.4, len / 4)); g.gain.linearRampToValueAtTime(0.0001, t0 + len);
            o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + len + 0.05);
        });
        tone(out, ch[0] / 4, t0, beat * 1.8, 'sine', m.pad * 1.6);
        tone(out, ch[0] / 4, t0 + beat * 2, beat * 1.8, 'sine', m.pad * 1.4);
        const notes = [ch[0] * 2, ch[1] * 2, ch[2] * 2, ch[0] * 4, ch[1] * 4];
        m.mel.forEach(([e, i]) => tone(out, notes[i], t0 + e * beat / 2, Math.min(0.45, beat), m.wave, m.lead));
        return len;
    }

    class PimAudio {
        constructor(kind) {
            this.kind = String(kind || 'pop');
            this.loop = this.kind.indexOf('music') === 0;
            this._volume = 1; this.muted = false; this.paused = true;
            this.readyState = 4; this.preload = 'auto'; this.src = ''; this.playbackRate = 1;
            this.onended = null; this._listeners = {}; this._bus = null; this._timer = null; this._endT = null;
        }
        get volume() { return this._volume; }
        set volume(v) { this._volume = Math.max(0, Math.min(1, +v || 0)); if (this._bus && ac) this._bus.gain.setTargetAtTime(this._gain(), ac.currentTime, 0.03); }
        get currentTime() { return 0; }
        set currentTime(v) { if (+v === 0 && !this.loop) this._stop(); }
        get duration() { return this.loop ? Infinity : 1; }
        _gain() { return this.muted ? 0 : this._volume; }
        play() {
            const c = ctx();
            if (!c) return Promise.resolve();
            if (!this.paused && this.loop) return Promise.resolve();
            this._stop();
            this.paused = false;
            const bus = c.createGain(); bus.gain.value = this._gain(); bus.connect(master); this._bus = bus;
            if (this.loop) {
                const m = MOODS[this.kind.replace('music-', '')] || MOODS.puzzle;
                let next = c.currentTime + 0.05, bar = 0;
                const tick = () => { while (next < c.currentTime + 0.8) { next += scheduleBar(m, bus, next, m.chords[bar % m.chords.length]); bar++; } };
                tick(); this._timer = setInterval(tick, 250);
            } else {
                const fn = SFX[this.kind] || SFX.pop;
                const len = fn(bus, c.currentTime);
                this._endT = setTimeout(() => { this.paused = true; this._fire('ended'); this._release(bus); }, len * 1000 + 50);
            }
            return Promise.resolve();
        }
        pause() { this._stop(); }
        load() {}
        _release(bus) { setTimeout(() => { try { bus.disconnect(); } catch (e) { /* already gone */ } }, 400); if (this._bus === bus) this._bus = null; }
        _stop() {
            if (this._timer) { clearInterval(this._timer); this._timer = null; }
            if (this._endT) { clearTimeout(this._endT); this._endT = null; }
            if (this._bus && ac) { const b = this._bus; b.gain.setTargetAtTime(0.0001, ac.currentTime, 0.05); this._release(b); }
            this.paused = true;
        }
        cloneNode() { const a = new PimAudio(this.kind); a.volume = this._volume; a.muted = this.muted; a.loop = this.loop; return a; }
        addEventListener(type, fn) { (this._listeners[type] = this._listeners[type] || []).push(fn); }
        removeEventListener(type, fn) { const l = this._listeners[type]; if (l) this._listeners[type] = l.filter((x) => x !== fn); }
        _fire(type) {
            const ev = { type, target: this };
            if (type === 'ended' && typeof this.onended === 'function') this.onended(ev);
            (this._listeners[type] || []).forEach((fn) => { try { fn(ev); } catch (e) { /* a game handler failed */ } });
        }
        canPlayType() { return 'probably'; }
        remove() { this._stop(); }
    }

    global.PimSound = {
        make(kind) { return new PimAudio(kind); },
        play(kind, volume) { const a = new PimAudio(kind); if (volume !== undefined) a.volume = volume; a.play(); return a; },
        kinds: Object.keys(SFX).concat(Object.keys(MOODS).map((m) => 'music-' + m))
    };
})(window);
