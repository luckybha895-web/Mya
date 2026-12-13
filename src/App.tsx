import React, { useEffect, useRef, useState } from 'react';

type ModeKey = 'chat' | 'code' | 'image' | 'nocode' | 'deck' | 'research';

interface StudioMode {
  key: ModeKey;
  label: string;
  question: string;
}

const STUDIO_MODES: StudioMode[] = [
  {
    key: 'chat',
    label: 'MyGen Chat',
    question: 'Help me plan a calm seven-day trip to Kyoto in autumn.',
  },
  {
    key: 'code',
    label: 'Coding',
    question: 'Build a clean debounce helper and explain how it works.',
  },
  {
    key: 'image',
    label: 'Image generation',
    question: 'Paint a quiet alpine lake at dawn with warm first light.',
  },
  {
    key: 'nocode',
    label: 'No-code platform',
    question: 'Create a minimalist habit tracker app with daily streaks.',
  },
  {
    key: 'deck',
    label: 'Presentations',
    question: 'Turn my launch notes into a crisp three-slide keynote.',
  },
  {
    key: 'research',
    label: 'Research mode',
    question: 'Compare solid-state battery breakthroughs from recent papers.',
  },
];

const TICKER_ITEMS = [
  'MyGen Chat',
  'Coding',
  'Image generation and editing',
  'No-code platform',
  'Presentation generator',
  'Research mode',
  'MyGen AGI',
];

const TYPED_PROMPTS = [
  'Build a study planner for students',
  'Debug my checkout flow in TypeScript',
  'Paint an alpine valley at golden hour',
  'Turn these notes into a 10-slide deck',
  'Research solar desalination breakthroughs',
];

const LAUNCH_DATE = new Date('2027-02-07T00:00:00Z').getTime();

export default function App() {
  const [mode, setMode] = useState<ModeKey>('chat');
  const [typed, setTyped] = useState('');
  const [word, setWord] = useState('');
  const [loginOpen, setLoginOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [activeNav, setActiveNav] = useState('');
  const [launched, setLaunched] = useState(false);
  const [count, setCount] = useState({ d: '00', h: '00', m: '00', s: '00' });

  const skyRef = useRef<HTMLCanvasElement | null>(null);
  const warpRef = useRef<HTMLCanvasElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const auraRef = useRef<HTMLDivElement | null>(null);
  const appRef = useRef<HTMLDivElement | null>(null);

  const shapeRef = useRef<number>(0);
  const wordRef = useRef<string>('');
  const warpTriggerRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    wordRef.current = word;
  }, [word]);

  // Hash-based login modal (#login)
  useEffect(() => {
    const syncHash = () => {
      setLoginOpen(window.location.hash === '#login');
    };
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  const openLogin = (e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    if (window.location.hash !== '#login') {
      window.history.pushState(null, '', '#login');
    }
    setLoginOpen(true);
  };

  const closeLogin = (e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    setLoginOpen(false);
    setMsg('');
    if (window.location.hash === '#login') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  // Typing prompt loop
  useEffect(() => {
    let idx = 0;
    let charIdx = 0;
    let deleting = false;
    let timer: ReturnType<typeof setTimeout>;

    const tick = () => {
      const current = TYPED_PROMPTS[idx];
      if (!deleting) {
        charIdx += 1;
        setTyped(current.slice(0, charIdx));
        if (charIdx >= current.length) {
          deleting = true;
          timer = setTimeout(tick, 1800);
          return;
        }
        timer = setTimeout(tick, 48);
      } else {
        charIdx -= 1;
        setTyped(current.slice(0, charIdx));
        if (charIdx <= 0) {
          deleting = false;
          idx = (idx + 1) % TYPED_PROMPTS.length;
          timer = setTimeout(tick, 320);
          return;
        }
        timer = setTimeout(tick, 24);
      }
    };

    timer = setTimeout(tick, 600);
    return () => clearTimeout(timer);
  }, []);

  // Launch countdown to 7 February 2027
  useEffect(() => {
    const pad = (n: number) => String(Math.max(0, n)).padStart(2, '0');
    const update = () => {
      const diff = LAUNCH_DATE - Date.now();
      if (diff <= 0) {
        setLaunched(true);
        setCount({ d: '00', h: '00', m: '00', s: '00' });
        return;
      }
      setLaunched(false);
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff / 3600000) % 24);
      const m = Math.floor((diff / 60000) % 60);
      const s = Math.floor((diff / 1000) % 60);
      setCount({ d: pad(d), h: pad(h), m: pad(m), s: pad(s) });
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  // Scroll progress bar, active nav link, active sky shape, 3D stage tilt, and aura cursor
  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${p})`;
      }

      // Determine active section by viewport center
      const mid = window.innerHeight * 0.48;
      const shaped = document.querySelectorAll<HTMLElement>('[data-shape]');
      let chosenShape = 0;
      let chosenId = '';
      shaped.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top <= mid && rect.bottom >= mid * 0.35) {
          chosenShape = Number(el.dataset.shape || 0);
          if (el.id) chosenId = el.id;
        }
      });
      shapeRef.current = chosenShape;
      setActiveNav(chosenId);

      // Subtle perspective tilt on #app inside .stage
      if (appRef.current) {
        const rect = appRef.current.getBoundingClientRect();
        const centerOffset = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
        const clamped = Math.max(-1, Math.min(1, centerOffset));
        const rot = clamped * 8;
        appRef.current.style.transform = `rotateX(${rot.toFixed(2)}deg)`;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (auraRef.current) {
        auraRef.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  // #sky particle starfield morphing across data-shape="0..4"
  useEffect(() => {
    const canvas = skyRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const COUNT = 840;
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    interface Star {
      x: number;
      y: number;
      tx: number;
      ty: number;
      ax: number;
      ay: number;
      r: number;
      phase: number;
      tint: string;
    }

    const tints = ['#f6f4ef', '#9fd8ff', '#ffd29a', '#ffffff'];
    const stars: Star[] = Array.from({ length: COUNT }, (_, i) => {
      const ax = Math.random();
      const ay = Math.random();
      return {
        x: ax * w,
        y: ay * h,
        tx: ax * w,
        ty: ay * h,
        ax,
        ay,
        r: Math.random() * 1.45 + 0.45,
        phase: Math.random() * Math.PI * 2,
        tint: tints[i % tints.length],
      };
    });

    // Sample offscreen text points for shape 4 ("Write it in the stars")
    let cachedWord = '__INIT__';
    let textPoints: Array<{ x: number; y: number }> = [];

    const sampleWord = (text: string) => {
      const label = text.trim() || 'MyGen';
      if (label === cachedWord && textPoints.length > 0) return;
      cachedWord = label;

      const off = document.createElement('canvas');
      const ow = Math.min(900, Math.max(320, w * 0.8));
      const oh = Math.min(260, Math.max(140, h * 0.3));
      off.width = ow;
      off.height = oh;
      const octx = off.getContext('2d');
      if (!octx) return;

      const fontSize = Math.min(ow / Math.max(3.6, label.length * 0.62), oh * 0.72);
      octx.clearRect(0, 0, ow, oh);
      octx.fillStyle = '#fff';
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.font = `italic 400 ${fontSize}px "Instrument Serif", Georgia, serif`;
      octx.fillText(label, ow / 2, oh / 2);

      const data = octx.getImageData(0, 0, ow, oh).data;
      const pts: Array<{ x: number; y: number }> = [];
      const step = Math.max(3, Math.floor(Math.min(ow, oh) / 52));
      for (let py = 0; py < oh; py += step) {
        for (let px = 0; px < ow; px += step) {
          if (data[(py * ow + px) * 4 + 3] > 110) {
            pts.push({
              x: w / 2 - ow / 2 + px,
              y: h * 0.34 - oh / 2 + py,
            });
          }
        }
      }
      textPoints = pts;
    };

    // Sample MyGen 6-arm emblem curve for shape 0
    const computeTargets = (shape: number, t: number) => {
      const cx = w / 2;
      const mobile = w < 860;

      if (shape === 0) {
        // 6-arm MyGen star emblem in upper sky
        const cy = h * (mobile ? 0.3 : 0.32);
        const scale = Math.min(w, h) * (mobile ? 0.0005 : 0.00055);
        const rotOffset = t * 0.08;
        stars.forEach((s, i) => {
          if (i < COUNT * 0.72) {
            const arm = i % 6;
            const u = ((i / 6) / ((COUNT * 0.72) / 6));
            // Parametric curve approximating the 6-arm mark
            const angle = (arm * Math.PI) / 3 + rotOffset;
            let lx = 0;
            let ly = 0;
            if (u < 0.58) {
              const k = u / 0.58;
              const a = -2.6 + k * 2.6;
              lx = -313 + k * 439;
              ly = -162 - Math.sin(k * Math.PI * 0.75) * 145 + k * 57;
              void a;
            } else {
              const k = (u - 0.58) / 0.42;
              lx = 126;
              ly = -105 + k * 361;
            }
            const rx = lx * Math.cos(angle) - ly * Math.sin(angle);
            const ry = lx * Math.sin(angle) + ly * Math.cos(angle);
            s.tx = cx + rx * scale;
            s.ty = cy + ry * scale;
          } else {
            s.tx = s.ax * w;
            s.ty = s.ay * h;
          }
        });
      } else if (shape === 2) {
        // AGI 3D sphere on the right side (or upper center on mobile)
        const sx = mobile ? w * 0.5 : w * 0.69;
        const sy = mobile ? h * 0.28 : h * 0.5;
        const R = Math.min(w, h) * (mobile ? 0.2 : 0.27);
        stars.forEach((s, i) => {
          if (i < COUNT * 0.78) {
            const k = i / (COUNT * 0.78);
            const phi = Math.acos(1 - 2 * k);
            const theta = Math.PI * (1 + Math.sqrt(5)) * i + t * 0.22;
            const x3 = Math.sin(phi) * Math.cos(theta);
            const y3 = Math.cos(phi);
            const z3 = Math.sin(phi) * Math.sin(theta);
            const persp = 1 + z3 * 0.22;
            s.tx = sx + x3 * R * persp;
            s.ty = sy + y3 * R * persp;
          } else {
            s.tx = s.ax * w;
            s.ty = s.ay * h;
          }
        });
      } else if (shape === 3) {
        // Launch alignment: concentric celestial rings in upper sky
        const cy = h * 0.34;
        const R = Math.min(w, h) * 0.22;
        stars.forEach((s, i) => {
          if (i < COUNT * 0.7) {
            const ring = i % 3;
            const rad = R * (0.45 + ring * 0.35);
            const ang = (i / (COUNT * 0.7)) * Math.PI * 12 + t * (ring % 2 === 0 ? 0.2 : -0.15);
            s.tx = cx + Math.cos(ang) * rad;
            s.ty = cy + Math.sin(ang) * rad * 0.42;
          } else {
            s.tx = s.ax * w;
            s.ty = s.ay * h;
          }
        });
      } else if (shape === 4) {
        // Write it in the stars
        sampleWord(wordRef.current);
        stars.forEach((s, i) => {
          if (textPoints.length > 0 && i < COUNT * 0.82) {
            const pt = textPoints[i % textPoints.length];
            s.tx = pt.x + Math.sin(t * 1.4 + i) * 1.2;
            s.ty = pt.y + Math.cos(t * 1.4 + i) * 1.2;
          } else {
            s.tx = s.ax * w;
            s.ty = s.ay * h;
          }
        });
      } else {
        // Shape 1: Ambient starfield
        stars.forEach((s) => {
          s.tx = s.ax * w;
          s.ty = s.ay * h;
        });
      }
    };

    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      cachedWord = '__RESIZE__';
    };
    window.addEventListener('resize', onResize);

    let raf = 0;
    const render = (now: number) => {
      const t = now * 0.001;
      computeTargets(shapeRef.current, t);
      ctx.clearRect(0, 0, w, h);

      const ease = prefersReduced ? 1 : 0.065;
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.x += (s.tx - s.x) * ease;
        s.y += (s.ty - s.y) * ease;
        const twinkle = 0.45 + 0.55 * Math.sin(t * 1.8 + s.phase);
        ctx.globalAlpha = twinkle;
        ctx.fillStyle = s.tint;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(raf);
    };
  }, []);

  // #warp star burst overlay canvas
  useEffect(() => {
    const canvas = warpRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let activeUntil = 0;
    let streaks: Array<{ ang: number; dist: number; speed: number; len: number }> = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const trigger = () => {
      streaks = Array.from({ length: 90 }, () => ({
        ang: Math.random() * Math.PI * 2,
        dist: Math.random() * 60 + 20,
        speed: Math.random() * 18 + 14,
        len: Math.random() * 48 + 20,
      }));
      activeUntil = performance.now() + 950;
      if (!raf) raf = requestAnimationFrame(loop);
    };

    warpTriggerRef.current = trigger;

    const loop = (now: number) => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      if (now >= activeUntil) {
        raf = 0;
        return;
      }
      const alpha = Math.max(0, (activeUntil - now) / 950);
      ctx.strokeStyle = `rgba(159, 216, 255, ${alpha * 0.85})`;
      ctx.lineWidth = 1.6;
      const cx = w / 2;
      const cy = h / 2;
      streaks.forEach((st) => {
        st.dist += st.speed;
        const x1 = cx + Math.cos(st.ang) * st.dist;
        const y1 = cy + Math.sin(st.ang) * st.dist;
        const x2 = cx + Math.cos(st.ang) * (st.dist + st.len);
        const y2 = cy + Math.sin(st.ang) * (st.dist + st.len);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      });
      raf = requestAnimationFrame(loop);
    };

    return () => {
      window.removeEventListener('resize', resize);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const handleCardPointerMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--y', `${e.clientY - rect.top}px`);
  };

  const handleCardPointerLeave = (e: React.MouseEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty('--x', '-400px');
    e.currentTarget.style.setProperty('--y', '-400px');
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes('@') || !trimmed.includes('.')) {
      setMsg('Please enter a valid email address.');
      return;
    }
    warpTriggerRef.current?.();
    setMsg(`You're on the list, ${trimmed}. See you on 7 February 2027.`);
    setEmail('');
  };

  const activeMode = STUDIO_MODES.find((m) => m.key === mode) || STUDIO_MODES[0];

  return (
    <>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <path id="arm" d="M-313 -162C-260 -250 -180 -294 -93 -294C40 -294 126 -210 126 -105V256" />
        </defs>
        <symbol id="logo" viewBox="-390 -390 780 780">
          <use href="#arm" />
          <use href="#arm" transform="rotate(60)" />
          <use href="#arm" transform="rotate(120)" />
          <use href="#arm" transform="rotate(180)" />
          <use href="#arm" transform="rotate(240)" />
          <use href="#arm" transform="rotate(300)" />
        </symbol>
      </svg>

      <div id="bar" ref={barRef} />
      <div id="aura" ref={auraRef} />
      <canvas id="sky" ref={skyRef} aria-hidden="true" />

      <nav>
        <div className="wrap">
          <a className="brand" href="#top">
            <svg className="mark" viewBox="-390 -390 780 780">
              <use href="#logo" x="-390" y="-390" width="780" height="780" />
            </svg>
            MyGen
          </a>
          <div className="links">
            <a href="#studio" className={activeNav === 'studio' ? 'on' : undefined}>Studio</a>
            <a href="#create" className={activeNav === 'create' ? 'on' : undefined}>Create</a>
            <a href="#agi" className={activeNav === 'agi' ? 'on' : undefined}>AGI model</a>
            <a href="#write" className={activeNav === 'write' ? 'on' : undefined}>Play</a>
            <a href="#launch" className={activeNav === 'launch' ? 'on' : undefined}>Launch</a>
          </div>
          <a className="btn" href="#login" onClick={openLogin}>Log in</a>
        </div>
      </nav>

      <main id="top">
        <header data-shape="0">
          <div className="date">Launching 7 February 2027</div>
          <h1>One mind. <em>Every way to create.</em></h1>
          <p className="lead">MyGen chats, codes, designs, builds and researches with you.</p>
          <a className="prompt" href="#login" aria-label="Get pre-access" onClick={openLogin}>
            <span id="typed">{typed}</span>
            <b className="btn">Get pre-access</b>
          </a>
        </header>

        <div className="ticker" aria-hidden="true">
          <div id="tick">
            {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
              <span key={idx}>{item}</span>
            ))}
          </div>
        </div>

        <section id="studio" data-shape="1">
          <div className="wrap">
            <div className="head">
              <h2>Step inside <em>MyGen</em></h2>
              <p>Pick a mode and watch it work.</p>
            </div>
            <div className="stage">
              <div className="app glass" id="app" ref={appRef}>
                <div className="side" role="tablist">
                  <div className="brand">
                    <svg className="mark" viewBox="-390 -390 780 780">
                      <use href="#logo" x="-390" y="-390" width="780" height="780" />
                    </svg>
                    MyGen
                  </div>
                  {STUDIO_MODES.map((m) => (
                    <button
                      key={m.key}
                      type="button"
                      role="tab"
                      aria-selected={mode === m.key}
                      onClick={() => setMode(m.key)}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
                <div className="screen">
                  <div className="bubble me" id="q">{activeMode.question}</div>
                  <div id="out" key={mode} aria-live="polite">
                    {mode === 'chat' && (
                      <div className="panel">
                        <div className="bubble">
                          Morning temples in Arashiyama, quiet tea houses in Higashiyama, and late autumn leaves in Uji. Want me to map it by day?
                        </div>
                        <div className="bubble me">Yes, keep mornings unhurried.</div>
                        <div className="bubble">Done. Seven unhurried mornings with walking routes and train times.</div>
                      </div>
                    )}
                    {mode === 'code' && (
                      <div className="panel">
                        <pre>
                          <b>function</b> <i>debounce</i>(fn, wait = 250) {'{\n'}
                          {'  '}<b>let</b> timer;{'\n'}
                          {'  '}<b>return</b> (...args) =&gt; {'{\n'}
                          {'    '}clearTimeout(timer);{'\n'}
                          {'    '}timer = setTimeout(() =&gt; fn(...args), wait);{'\n'}
                          {'  }'};{'\n'}
                          {'}'}
                        </pre>
                      </div>
                    )}
                    {mode === 'image' && (
                      <div className="panel">
                        <div className="art" />
                      </div>
                    )}
                    {mode === 'nocode' && (
                      <div className="panel">
                        <div className="blocks">
                          <i />
                          <i />
                          <i />
                          <i />
                        </div>
                      </div>
                    )}
                    {mode === 'deck' && (
                      <div className="panel">
                        <div className="slides">
                          <div>One mind</div>
                          <div>Every tool</div>
                          <div>Launch 2027</div>
                        </div>
                      </div>
                    )}
                    {mode === 'research' && (
                      <div className="panel">
                        <div className="src"><s>Reading</s><u /></div>
                        <div className="src"><s>Checking</s><u /></div>
                        <div className="src"><s>Writing</s><u /></div>
                      </div>
                    )}
                  </div>
                  <div className="ask">
                    <span>Ask MyGen anything</span>
                    <a className="btn" href="#login" onClick={openLogin}>Get pre-access</a>
                  </div>
                </div>
              </div>
            </div>
            <p className="note">Product preview with sample content.</p>
          </div>
        </section>

        <section id="create" data-shape="1">
          <div className="wrap">
            <div className="head">
              <h2>Ask once. <em>Make anything.</em></h2>
              <p>Every tool lives inside one conversation.</p>
            </div>
            <div className="bento">
              <article
                className="card glass wide"
                onMouseMove={handleCardPointerMove}
                onMouseLeave={handleCardPointerLeave}
              >
                <div className="viz">
                  <div className="bubble me">I have an idea for an app, but I can't code.</div>
                  <div className="bubble">That's fine. Describe who it's for, and we'll build it together.</div>
                  <div className="bubble me">A study planner for students.</div>
                </div>
                <div>
                  <h3>MyGen Chat</h3>
                  <p>A chatbot that thinks with you: questions, drafts, plans and translations.</p>
                </div>
              </article>

              <article
                className="card glass"
                onMouseMove={handleCardPointerMove}
                onMouseLeave={handleCardPointerLeave}
              >
                <div className="viz">
                  <pre>
                    <b>def</b> launch(idea):{'\n'}
                    {'    '}app = mygen.<i>build</i>(idea){'\n'}
                    {'    '}app.<i>test</i>(){'\n'}
                    {'    '}<b>return</b> app.<i>ship</i>()
                  </pre>
                </div>
                <div>
                  <h3>Coding</h3>
                  <p>Write, explain and debug code in any project.</p>
                </div>
              </article>

              <article
                className="card glass"
                onMouseMove={handleCardPointerMove}
                onMouseLeave={handleCardPointerLeave}
              >
                <div className="viz">
                  <div className="art" />
                </div>
                <div>
                  <h3>Image generation and editing</h3>
                  <p>Describe a scene, then change details just by asking.</p>
                </div>
              </article>

              <article
                className="card glass"
                onMouseMove={handleCardPointerMove}
                onMouseLeave={handleCardPointerLeave}
              >
                <div className="viz">
                  <div className="blocks">
                    <i />
                    <i />
                    <i />
                    <i />
                  </div>
                </div>
                <div>
                  <h3>No-code platform</h3>
                  <p>Turn an idea into a working app or website.</p>
                </div>
              </article>

              <article
                className="card glass"
                onMouseMove={handleCardPointerMove}
                onMouseLeave={handleCardPointerLeave}
              >
                <div className="viz deck">
                  <i />
                  <i />
                  <i>Your big idea</i>
                </div>
                <div>
                  <h3>Presentation generator</h3>
                  <p>From a topic or notes to a designed deck.</p>
                </div>
              </article>

              <article
                className="card glass wide"
                onMouseMove={handleCardPointerMove}
                onMouseLeave={handleCardPointerLeave}
              >
                <div className="viz">
                  <div className="src"><s>Reading</s><u /></div>
                  <div className="src"><s>Checking</s><u /></div>
                  <div className="src"><s>Writing</s><u /></div>
                </div>
                <div>
                  <h3>Research mode</h3>
                  <p>Digs through many sources and returns a clear report with links you can check.</p>
                </div>
              </article>

              <article
                className="card glass"
                style={{ minHeight: 0, justifyContent: 'center' }}
                onMouseMove={handleCardPointerMove}
                onMouseLeave={handleCardPointerLeave}
              >
                <div>
                  <h2 style={{ fontSize: 46 }}><em>And more</em></h2>
                  <p>So many more tools will be part of MyGen.</p>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section id="agi" className="chapter" data-shape="2">
          <div className="wrap">
            <div className="copy">
              <h2>Meet MyGen <em>AGI</em></h2>
              <p>A highly intelligent model that works alongside you, from the first question to the finished result.</p>
              <ul>
                <li>Understands what you are trying to achieve</li>
                <li>Plans the steps before acting</li>
                <li>Helps you finish the whole job</li>
              </ul>
            </div>
          </div>
        </section>

        <section id="write" data-shape="4">
          <h2>Write it <em>in the stars</em></h2>
          <p>Type a name or a dream and watch it appear.</p>
          <label className="sr" htmlFor="wordin">Word to write in the stars</label>
          <input
            id="wordin"
            maxLength={12}
            placeholder="Type a word"
            autoComplete="off"
            value={word}
            onChange={(e) => setWord(e.target.value)}
          />
        </section>

        <section id="launch" data-shape="3">
          <h2 id="lt">
            {launched ? <>The stars have <em>aligned</em></> : <>The stars align <em>soon</em></>}
          </h2>
          <div className="count">
            <div><b id="d">{count.d}</b><span>Days</span></div>
            <div><b id="h">{count.h}</b><span>Hours</span></div>
            <div><b id="m">{count.m}</b><span>Minutes</span></div>
            <div><b id="s">{count.s}</b><span>Seconds</span></div>
          </div>
          <a className="btn" href="#login" onClick={openLogin}>Get pre-access</a>
        </section>

        <section id="faq" data-shape="1">
          <div className="wrap faq">
            <div className="head"><h2>Good <em>questions</em></h2></div>
            <details>
              <summary>What is MyGen?</summary>
              <p>An AI platform with a chatbot at its centre, for coding, image generation and editing, no-code building, presentations and research.</p>
            </details>
            <details>
              <summary>When does it launch?</summary>
              <p>MyGen launches on 7 February 2027.</p>
            </details>
            <details>
              <summary>How do I get pre-access?</summary>
              <p>Open the <a href="#login" onClick={openLogin}><u>login page</u></a>, enter your email and press Submit.</p>
            </details>
            <details>
              <summary>Do I need to know how to code?</summary>
              <p>No. With the no-code platform you describe what you want in plain words. Coding tools are there if you want them.</p>
            </details>
          </div>
        </section>

        <section className="finale" data-shape="0">
          <h2>Ready to <em>create?</em></h2>
          <a className="btn" href="#login" onClick={openLogin}>Get pre-access</a>
          <div className="word" aria-hidden="true">MyGen</div>
        </section>
      </main>

      <footer>MyGen &middot; Launching 7 February 2027</footer>

      <div id="login" className={loginOpen ? 'open' : undefined} aria-hidden={!loginOpen}>
        <div className="orbit" aria-hidden="true" />
        <a className="close" href="#top" aria-label="Close" onClick={closeLogin}>&#10005;</a>
        <div className="box glass">
          <svg className="mark" viewBox="-390 -390 780 780">
            <use href="#logo" x="-390" y="-390" width="780" height="780" />
          </svg>
          <h2>Get <em>pre-access</em></h2>
          <p>Launching 7 February 2027. Leave your email and we&apos;ll save your spot.</p>
          <form onSubmit={handleLoginSubmit}>
            <label className="sr" htmlFor="emailin">Email address</label>
            <input
              id="emailin"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
            <button className="btn" type="submit">Submit</button>
          </form>
          <p id="msg" aria-live="polite">{msg}</p>
        </div>
      </div>

      <canvas id="warp" ref={warpRef} aria-hidden="true" />
    </>
  );
}
