// stack-audio.js (Ultimate Edition - Enhanced Audio)
// 10連タップでも音が破綻せず、迫力のある金属音を合成する独立モジュール

class UltimateAudioEngine {
    constructor() {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioCtx();
        this.unlocked = false;
        this.noiseBuffer = this.createNoiseBuffer();
        
        // 連続再生時の音量増幅を防ぐためのマスターコンプレッサー
        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.setValueAtTime(-15, this.ctx.currentTime);
        this.compressor.knee.setValueAtTime(10, this.ctx.currentTime);
        this.compressor.ratio.setValueAtTime(12, this.ctx.currentTime);
        this.compressor.attack.setValueAtTime(0, this.ctx.currentTime);
        this.compressor.release.setValueAtTime(0.25, this.ctx.currentTime);
        this.compressor.connect(this.ctx.destination);
    }

    createNoiseBuffer() {
        const bufferSize = this.ctx.sampleRate * 0.2;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        return buffer;
    }

    unlock() {
        if (!this.unlocked && this.ctx.state === 'suspended') {
            this.ctx.resume().then(() => {
                this.unlocked = true;
                console.log("[AudioEngine] Unlocked.");
            });
        }
    }

    play() {
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
        if (window.Snd && typeof window.Snd.flip === 'function') {
            window.Snd.flip();
        }

        const now = this.ctx.currentTime;
        const pitchScale = 0.90 + Math.random() * 0.20; // ピッチのブレ幅を広げて連続音をより自然に

        // 1. 金属の打撃音（「ガキン！」という鋭い響き）
        const ratios = [1.0, 1.48, 2.13, 2.89, 3.74, 4.2]; // 倍音を増やしてリッチに
        const baseFreq = 540 * pitchScale;

        ratios.forEach((ratio, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
            osc.frequency.setValueAtTime(baseFreq * ratio, now);
            // 打撃後の余韻のピッチダウンを滑らかに
            osc.frequency.exponentialRampToValueAtTime(baseFreq * ratio * 0.85, now + 0.15);

            const peakGain = (0.4 / (idx + 1));
            gain.gain.setValueAtTime(0.001, now);
            gain.gain.linearRampToValueAtTime(peakGain, now + 0.005);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2 + (idx * 0.02));

            osc.connect(gain);
            gain.connect(this.compressor);

            osc.start(now);
            osc.stop(now + 0.4);
        });

        // 2. 打撃の瞬間のアタックノイズ（「カッ！」という鋭いエッジ）
        const noise = this.ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(3000 * pitchScale, now);
        filter.Q.setValueAtTime(2.5, now);

        const noiseGain = this.ctx.createGain();
        noiseGain.gain.setValueAtTime(0.7, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(this.compressor);

        noise.start(now);
        noise.stop(now + 0.06);
    }
}

window.audioEngine = new UltimateAudioEngine();
