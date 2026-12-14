import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Rocket,
  Code2,
  Blocks,
  Volume2,
  VolumeX,
  RotateCcw,
  Trophy,
  Lightbulb,
  Terminal,
  BookOpen,
  CheckCircle2,
} from 'lucide-react';
import { CODE_BLOCK_LEVELS } from '../data/levelupData';

// Tiny zero-dependency Web Audio retro synth
function playSound(type, muted) {
  if (muted) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!window.__luAudioCtx) window.__luAudioCtx = new AudioCtx();
    const ctx = window.__luAudioCtx;
    if (ctx.state === 'suspended') ctx.resume();

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    const now = ctx.currentTime;

    if (type === 'shoot') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.06);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.start(now);
      osc.stop(now + 0.06);
    } else if (type === 'hit') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(60, now + 0.12);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.start(now);
      osc.stop(now + 0.12);
    } else if (type === 'power') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.15);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (type === 'gameover') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.exponentialRampToValueAtTime(70, now + 0.4);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      osc.start(now);
      osc.stop(now + 0.4);
    }
  } catch {
    // Ignore audio errors
  }
}

const BUG_LABELS = ['BUG', '404', 'LEAK', 'NULL', 'LOOP', 'LAG'];

function SpaceBugBlaster({ awardXp, muted }) {
  const canvasRef = useRef(null);
  const [status, setStatus] = useState('idle'); // idle | playing | over
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() =>
    Number(localStorage.getItem('lu_space_hs') || 0)
  );
  const [wave, setWave] = useState(1);

  const gameRef = useRef({
    shipX: 260,
    bullets: [],
    enemies: [],
    particles: [],
    stars: Array.from({ length: 45 }, () => ({
      x: Math.random() * 520,
      y: Math.random() * 380,
      r: Math.random() * 1.8 + 0.5,
      s: Math.random() * 1.2 + 0.4,
    })),
    keys: {},
    lastShot: 0,
    lastSpawn: 0,
    score: 0,
    wave: 1,
    rapidUntil: 0,
  });

  const startGame = () => {
    const g = gameRef.current;
    g.shipX = 260;
    g.bullets = [];
    g.enemies = [];
    g.particles = [];
    g.score = 0;
    g.wave = 1;
    g.rapidUntil = 0;
    g.lastShot = 0;
    g.lastSpawn = 0;
    setScore(0);
    setWave(1);
    setStatus('playing');
  };

  useEffect(() => {
    if (status !== 'playing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;

    const onKeyDown = (e) => {
      gameRef.current.keys[e.key] = true;
    };
    const onKeyUp = (e) => {
      gameRef.current.keys[e.key] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const loop = (now) => {
      const g = gameRef.current;
      const W = canvas.width;
      const H = canvas.height;

      // Move ship via keyboard
      if (g.keys.ArrowLeft || g.keys.a || g.keys.A) g.shipX -= 5.5;
      if (g.keys.ArrowRight || g.keys.d || g.keys.D) g.shipX += 5.5;
      g.shipX = Math.max(24, Math.min(W - 24, g.shipX));

      // Auto-fire
      const fireDelay = now < g.rapidUntil ? 110 : 210;
      if (now - g.lastShot > fireDelay) {
        g.bullets.push({ x: g.shipX, y: H - 42, vy: -8.5 });
        if (now < g.rapidUntil) {
          g.bullets.push({ x: g.shipX - 10, y: H - 36, vy: -8.5 });
          g.bullets.push({ x: g.shipX + 10, y: H - 36, vy: -8.5 });
        }
        g.lastShot = now;
        playSound('shoot', muted);
      }

      // Spawn enemies / powerups
      const spawnDelay = Math.max(360, 1050 - g.wave * 90);
      if (now - g.lastSpawn > spawnDelay) {
        const isPower = Math.random() < 0.12;
        g.enemies.push({
          x: 28 + Math.random() * (W - 56),
          y: -20,
          vy: (1.3 + Math.random() * 1.2) + g.wave * 0.22,
          r: isPower ? 13 : 18,
          isPower,
          label: isPower
            ? '2X'
            : BUG_LABELS[Math.floor(Math.random() * BUG_LABELS.length)],
        });
        g.lastSpawn = now;
      }

      // Clear & draw background
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, W, H);

      // Stars
      ctx.fillStyle = '#475569';
      for (const st of g.stars) {
        st.y += st.s;
        if (st.y > H) {
          st.y = 0;
          st.x = Math.random() * W;
        }
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Update & draw bullets
      ctx.fillStyle = now < g.rapidUntil ? '#f59e0b' : '#38bdf8';
      g.bullets = g.bullets.filter((b) => {
        b.y += b.vy;
        ctx.fillRect(b.x - 2, b.y - 8, 4, 14);
        return b.y > -20;
      });

      // Update enemies & collisions
      let crashed = false;
      const survivingEnemies = [];
      for (const en of g.enemies) {
        en.y += en.vy;

        // Check bullet hit
        let hit = false;
        for (let i = g.bullets.length - 1; i >= 0; i--) {
          const b = g.bullets[i];
          const dx = b.x - en.x;
          const dy = b.y - en.y;
          if (dx * dx + dy * dy < (en.r + 6) * (en.r + 6)) {
            g.bullets.splice(i, 1);
            hit = true;
            break;
          }
        }

        if (hit) {
          if (en.isPower) {
            g.rapidUntil = now + 5000;
            playSound('power', muted);
          } else {
            playSound('hit', muted);
          }
          g.score += en.isPower ? 25 : 10;
          setScore(g.score);
          const nextWave = 1 + Math.floor(g.score / 120);
          if (nextWave !== g.wave) {
            g.wave = nextWave;
            setWave(nextWave);
          }
          for (let p = 0; p < 10; p++) {
            g.particles.push({
              x: en.x,
              y: en.y,
              vx: (Math.random() - 0.5) * 5,
              vy: (Math.random() - 0.5) * 5,
              life: 1,
              color: en.isPower ? '#fbbf24' : '#fb7185',
            });
          }
          continue;
        }

        // Check ship collision or bottom breach
        const sdx = en.x - g.shipX;
        const sdy = en.y - (H - 26);
        if (!en.isPower && (en.y > H - 10 || sdx * sdx + sdy * sdy < 750)) {
          crashed = true;
          break;
        }
        if (en.isPower && sdx * sdx + sdy * sdy < 900) {
          g.rapidUntil = now + 5000;
          playSound('power', muted);
          continue;
        }

        if (en.y < H + 20) {
          survivingEnemies.push(en);
          ctx.beginPath();
          ctx.arc(en.x, en.y, en.r, 0, Math.PI * 2);
          ctx.fillStyle = en.isPower
            ? 'rgba(245, 158, 11, 0.25)'
            : 'rgba(225, 29, 72, 0.25)';
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = en.isPower ? '#fbbf24' : '#f43f5e';
          ctx.stroke();

          ctx.fillStyle = '#f8fafc';
          ctx.font = 'bold 9px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(en.label, en.x, en.y);
        }
      }
      g.enemies = survivingEnemies;

      // Particles
      g.particles = g.particles.filter((pt) => {
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.life -= 0.05;
        ctx.globalAlpha = Math.max(0, pt.life);
        ctx.fillStyle = pt.color;
        ctx.fillRect(pt.x, pt.y, 3.5, 3.5);
        ctx.globalAlpha = 1;
        return pt.life > 0;
      });

      // Draw Ship
      ctx.beginPath();
      ctx.moveTo(g.shipX, H - 38);
      ctx.lineTo(g.shipX - 16, H - 14);
      ctx.lineTo(g.shipX, H - 20);
      ctx.lineTo(g.shipX + 16, H - 14);
      ctx.closePath();
      ctx.fillStyle = now < g.rapidUntil ? '#fbbf24' : '#6366f1';
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      if (crashed) {
        playSound('gameover', muted);
        const earnedXp = Math.max(10, Math.floor(g.score / 5));
        awardXp(earnedXp);
        if (g.score > highScore) {
          setHighScore(g.score);
          localStorage.setItem('lu_space_hs', String(g.score));
        }
        setStatus('over');
        return;
      }

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [status, muted, awardXp, highScore]);

  const handlePointerMove = (e) => {
    if (status !== 'playing') return;
    const rect = canvasRef.current.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const relX = ((clientX - rect.left) / rect.width) * canvasRef.current.width;
    gameRef.current.shipX = Math.max(24, Math.min(canvasRef.current.width - 24, relX));
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
            60 FPS Arcade Shooter · Move with Mouse / Touch / Arrows
          </span>
          <h3 className="text-lg font-bold text-white">Space Bug Blaster</h3>
        </div>
        <div className="flex items-center gap-3 text-xs font-bold">
          <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-indigo-300">
            Wave {wave}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-emerald-300">
            Score: {score}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/25 text-amber-300">
            Best: {highScore}
          </span>
        </div>
      </div>

      <div className="relative w-full max-w-[540px] mx-auto rounded-2xl overflow-hidden border-2 border-slate-800 bg-slate-950">
        <canvas
          ref={canvasRef}
          width={520}
          height={380}
          onMouseMove={handlePointerMove}
          onTouchMove={handlePointerMove}
          className="w-full h-auto block touch-none cursor-crosshair"
        />

        {status === 'idle' && (
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center space-y-4">
            <Rocket className="w-12 h-12 text-indigo-400" />
            <div>
              <h4 className="text-xl font-extrabold text-white">
                Blast Bugs Before They Hit Production!
              </h4>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                Slide mouse/finger or use Arrow keys. Catch gold <strong>2X</strong> orbs for triple-laser rapid fire!
              </p>
            </div>
            <button
              onClick={startGame}
              className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm transition cursor-pointer"
            >
              Launch Game
            </button>
          </div>
        )}

        {status === 'over' && (
          <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center space-y-4">
            <Trophy className="w-12 h-12 text-amber-400" />
            <div>
              <h4 className="text-2xl font-extrabold text-white">
                Score: {score} (+{Math.max(10, Math.floor(score / 5))} XP)
              </h4>
              <p className="text-xs text-slate-400 mt-1">
                Beat your high score ({highScore}) without touching Instagram!
              </p>
            </div>
            <button
              onClick={startGame}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Play Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function NeonBrickBreaker({ awardXp, muted }) {
  const canvasRef = useRef(null);
  const [status, setStatus] = useState('idle'); // idle | playing | over | won
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() =>
    Number(localStorage.getItem('lu_brick_hs') || 0)
  );

  const gameRef = useRef({
    paddleX: 210,
    paddleW: 96,
    ballX: 260,
    ballY: 310,
    vx: 3.6,
    vy: -3.8,
    bricks: [],
    particles: [],
    keys: {},
    score: 0,
  });

  const initBricks = () => {
    const colors = ['#f43f5e', '#f59e0b', '#10b981', '#38bdf8', '#818cf8'];
    const list = [];
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 8; c++) {
        list.push({
          x: 16 + c * 62,
          y: 34 + r * 26,
          w: 54,
          h: 18,
          color: colors[r],
          alive: true,
        });
      }
    }
    return list;
  };

  const startGame = () => {
    const g = gameRef.current;
    g.paddleX = 212;
    g.ballX = 260;
    g.ballY = 310;
    g.vx = (Math.random() > 0.5 ? 1 : -1) * 3.6;
    g.vy = -3.9;
    g.bricks = initBricks();
    g.particles = [];
    g.score = 0;
    setScore(0);
    setStatus('playing');
  };

  useEffect(() => {
    if (status !== 'playing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;

    const onKeyDown = (e) => {
      gameRef.current.keys[e.key] = true;
    };
    const onKeyUp = (e) => {
      gameRef.current.keys[e.key] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const loop = () => {
      const g = gameRef.current;
      const W = canvas.width;
      const H = canvas.height;

      if (g.keys.ArrowLeft || g.keys.a || g.keys.A) g.paddleX -= 6.5;
      if (g.keys.ArrowRight || g.keys.d || g.keys.D) g.paddleX += 6.5;
      g.paddleX = Math.max(8, Math.min(W - g.paddleW - 8, g.paddleX));

      g.ballX += g.vx;
      g.ballY += g.vy;

      // Wall bounce
      if (g.ballX < 8 || g.ballX > W - 8) {
        g.vx *= -1;
        g.ballX = Math.max(8, Math.min(W - 8, g.ballX));
      }
      if (g.ballY < 8) {
        g.vy *= -1;
        g.ballY = 8;
      }

      // Paddle bounce
      const paddleY = H - 28;
      if (
        g.vy > 0 &&
        g.ballY >= paddleY - 7 &&
        g.ballY <= paddleY + 10 &&
        g.ballX >= g.paddleX - 4 &&
        g.ballX <= g.paddleX + g.paddleW + 4
      ) {
        const hitPos = (g.ballX - (g.paddleX + g.paddleW / 2)) / (g.paddleW / 2);
        g.vx = hitPos * 5.2;
        g.vy = -Math.min(6.2, Math.abs(g.vy) * 1.02);
        playSound('shoot', muted);
      }

      // Brick collisions
      let remaining = 0;
      for (const b of g.bricks) {
        if (!b.alive) continue;
        remaining++;
        if (
          g.ballX > b.x - 6 &&
          g.ballX < b.x + b.w + 6 &&
          g.ballY > b.y - 6 &&
          g.ballY < b.y + b.h + 6
        ) {
          b.alive = false;
          remaining--;
          g.vy *= -1;
          g.score += 15;
          setScore(g.score);
          playSound('hit', muted);
          for (let p = 0; p < 8; p++) {
            g.particles.push({
              x: b.x + b.w / 2,
              y: b.y + b.h / 2,
              vx: (Math.random() - 0.5) * 4.5,
              vy: (Math.random() - 0.5) * 4.5,
              life: 1,
              color: b.color,
            });
          }
          break;
        }
      }

      // Draw frame
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, W, H);

      for (const b of g.bricks) {
        if (!b.alive) continue;
        ctx.fillStyle = b.color;
        ctx.fillRect(b.x, b.y, b.w, b.h);
      }

      // Particles
      g.particles = g.particles.filter((pt) => {
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.life -= 0.05;
        ctx.globalAlpha = Math.max(0, pt.life);
        ctx.fillStyle = pt.color;
        ctx.fillRect(pt.x, pt.y, 4, 4);
        ctx.globalAlpha = 1;
        return pt.life > 0;
      });

      // Paddle
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(g.paddleX, paddleY, g.paddleW, 12);

      // Ball
      ctx.beginPath();
      ctx.arc(g.ballX, g.ballY, 7, 0, Math.PI * 2);
      ctx.fillStyle = '#fbbf24';
      ctx.fill();

      if (remaining === 0) {
        playSound('power', muted);
        const xp = Math.max(25, Math.floor(g.score / 10));
        awardXp(xp);
        if (g.score > highScore) {
          setHighScore(g.score);
          localStorage.setItem('lu_brick_hs', String(g.score));
        }
        setStatus('won');
        return;
      }

      if (g.ballY > H + 12) {
        playSound('gameover', muted);
        const xp = Math.max(5, Math.floor(g.score / 15));
        awardXp(xp);
        if (g.score > highScore) {
          setHighScore(g.score);
          localStorage.setItem('lu_brick_hs', String(g.score));
        }
        setStatus('over');
        return;
      }

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [status, muted, awardXp, highScore]);

  const handleMove = (e) => {
    if (status !== 'playing') return;
    const rect = canvasRef.current.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const relX = ((clientX - rect.left) / rect.width) * canvasRef.current.width;
    const g = gameRef.current;
    g.paddleX = Math.max(
      8,
      Math.min(canvasRef.current.width - g.paddleW - 8, relX - g.paddleW / 2)
    );
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
            60 FPS Arcade · Mouse / Touch / Arrow Keys
          </span>
          <h3 className="text-lg font-bold text-white">Neon Brick Breaker</h3>
        </div>
        <div className="flex items-center gap-3 text-xs font-bold">
          <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-emerald-300">
            Score: {score}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/25 text-amber-300">
            Best: {highScore}
          </span>
        </div>
      </div>

      <div className="relative w-full max-w-[540px] mx-auto rounded-2xl overflow-hidden border-2 border-slate-800 bg-slate-950">
        <canvas
          ref={canvasRef}
          width={520}
          height={360}
          onMouseMove={handleMove}
          onTouchMove={handleMove}
          className="w-full h-auto block touch-none cursor-ew-resize"
        />

        {status !== 'playing' && (
          <div className="absolute inset-0 bg-slate-950/80 flex flex-col items-center justify-center p-6 text-center space-y-4">
            <Trophy className="w-11 h-11 text-amber-400" />
            <div>
              <h4 className="text-xl font-extrabold text-white">
                {status === 'idle'
                  ? 'Smash All 40 Neon Bricks!'
                  : status === 'won'
                  ? `Stage Cleared! Score: ${score}`
                  : `Game Over! Score: ${score}`}
              </h4>
              <p className="text-xs text-slate-300 mt-1">
                Slide your mouse or finger to bounce the ball and earn XP.
              </p>
            </div>
            <button
              onClick={startGame}
              className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm cursor-pointer"
            >
              {status === 'idle' ? 'Start Brick Breaker' : 'Play Again'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function UpskillGames({ awardXp }) {
  const [mode, setMode] = useState('space'); // 'space' | 'snake' | 'code'
  const [muted, setMuted] = useState(false);

  // Code Blocks (Learn) state
  const [codeIdx, setCodeIdx] = useState(0);
  const [shuffledCode, setShuffledCode] = useState(() =>
    shuffleArray(CODE_BLOCK_LEVELS[0].blocks)
  );
  const [placedCode, setPlacedCode] = useState([]);
  const [codeError, setCodeError] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [codeComplete, setCodeComplete] = useState(false);

  const activeCodeLevel = CODE_BLOCK_LEVELS[codeIdx];
  const expectedCodeBlock = activeCodeLevel.blocks[placedCode.length];

  const loadCodeLevel = (nextIdx) => {
    setCodeIdx(nextIdx);
    setShuffledCode(shuffleArray(CODE_BLOCK_LEVELS[nextIdx].blocks));
    setPlacedCode([]);
    setCodeError('');
    setShowHint(false);
    setCodeComplete(false);
  };

  const handlePickCodeBlock = (block) => {
    if (codeComplete) return;
    if (block === expectedCodeBlock) {
      const nextPlaced = [...placedCode, block];
      setPlacedCode(nextPlaced);
      setCodeError('');
      setShowHint(false);
      if (nextPlaced.length === activeCodeLevel.blocks.length) {
        setCodeComplete(true);
        awardXp(30);
      }
    } else {
      setCodeError('Not that line yet! Read the mini-lesson or tap Hint.');
    }
  };

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2 bg-slate-900 p-1 rounded-xl border border-slate-800 flex-wrap">
          <button
            onClick={() => setMode('space')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              mode === 'space'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Rocket className="w-3.5 h-3.5" />
            Space Bug Blaster
          </button>
          <button
            onClick={() => setMode('brick')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              mode === 'brick'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Blocks className="w-3.5 h-3.5" />
            Brick Breaker
          </button>
          <button
            onClick={() => setMode('code')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              mode === 'code'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            Code Blocks (Learn)
          </button>
        </div>

        <button
          onClick={() => setMuted((m) => !m)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 text-xs font-semibold cursor-pointer"
        >
          {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          {muted ? 'Muted' : 'Sound On'}
        </button>
      </div>

      {mode === 'space' && <SpaceBugBlaster awardXp={awardXp} muted={muted} />}
      {mode === 'brick' && <NeonBrickBreaker awardXp={awardXp} muted={muted} />}

      {mode === 'code' && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-1.5 flex-wrap">
              {CODE_BLOCK_LEVELS.map((lvl, idx) => (
                <button
                  key={lvl.id}
                  onClick={() => loadCodeLevel(idx)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    idx === codeIdx
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200'
                  }`}
                >
                  Lvl {idx + 1}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowHint((h) => !h)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-semibold cursor-pointer"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                {showHint ? 'Hide Hint' : 'Hint'}
              </button>
              <button
                onClick={() => loadCodeLevel(codeIdx)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>
          </div>

          <div className="bg-indigo-950/35 border border-indigo-500/30 rounded-xl p-4 space-y-1.5">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-indigo-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                Learn First · {activeCodeLevel.topic}
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-white">
              {activeCodeLevel.title}
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {activeCodeLevel.lesson}
            </p>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 font-mono text-xs sm:text-sm space-y-2">
            <div className="flex items-center justify-between text-[11px] text-slate-500 pb-2 border-b border-slate-800/80">
              <span>main.py</span>
              <span>
                {placedCode.length}/{activeCodeLevel.blocks.length} lines snapped
              </span>
            </div>
            {placedCode.length === 0 ? (
              <p className="text-slate-600 py-2">
                # Tap the code blocks below in order to build this script...
              </p>
            ) : (
              <div className="space-y-1.5 py-1">
                {placedCode.map((line, i) => (
                  <div key={line} className="flex items-start gap-3">
                    <span className="text-slate-600 select-none w-4">
                      {i + 1}
                    </span>
                    <span className="text-emerald-300 break-all">{line}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {codeError && (
            <p className="text-xs font-semibold text-rose-400">{codeError}</p>
          )}

          {!codeComplete ? (
            <div className="space-y-2">
              {shuffledCode
                .filter((b) => !placedCode.includes(b))
                .map((block) => {
                  const isHintTarget = showHint && block === expectedCodeBlock;
                  return (
                    <button
                      key={block}
                      onClick={() => handlePickCodeBlock(block)}
                      className={`w-full text-left p-3.5 rounded-xl border font-mono text-xs sm:text-sm transition cursor-pointer break-all ${
                        isHintTarget
                          ? 'bg-amber-500/15 border-amber-400 text-amber-200'
                          : 'bg-slate-950/70 border-slate-800 hover:border-indigo-500/60 text-slate-200'
                      }`}
                    >
                      {block}
                    </button>
                  );
                })}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="bg-slate-950 border border-emerald-500/30 rounded-xl p-3.5 font-mono text-xs text-emerald-300 flex items-center gap-2">
                <Terminal className="w-4 h-4 shrink-0" />
                <span>{activeCodeLevel.output}</span>
              </div>
              <div className="flex items-center justify-between gap-4 flex-wrap bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4">
                <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm">
                  <CheckCircle2 className="w-5 h-5" />
                  Code Working! +30 XP Earned
                </div>
                <button
                  onClick={() =>
                    loadCodeLevel((codeIdx + 1) % CODE_BLOCK_LEVELS.length)
                  }
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer"
                >
                  Next Level
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
