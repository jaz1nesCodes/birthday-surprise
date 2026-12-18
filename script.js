const $ = (s) => document.querySelector(s),
  main = $("main"),
  back = $("#back"),
  sky = $("#sky");
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const heart = "M12 22C-10 8 5-3 12 6C19-3 34 8 12 22";
const points = [
  [10, 24, 27],
  [22, 12, 12],
  [15, 68, 18],
  [6, 52, 13],
  [22, 85, 31],
  [31, 74, 10],
  [73, 15, 22],
  [87, 33, 33],
  [78, 63, 16],
  [92, 77, 25],
  [68, 87, 13],
  [43, 7, 12],
  [96, 48, 10],
  [7, 88, 12],
  [61, 81, 9],
  [27, 38, 11],
  [83, 9, 12],
  [11, 37, 9],
  [91, 20, 14],
  [33, 92, 8],
  [76, 79, 13],
  [17, 49, 11],
  [83, 50, 9],
  [4, 73, 10],
  [65, 8, 8],
  [25, 59, 8],
];
sky.innerHTML = points
  .map(
    ([x, y, w], i) =>
      /* HTML */ `<svg
        style="left:${x}%;top:${y}%;width:${w}px;opacity:${i % 3 === 0
          ? 0.5
          : 0.32};transform:rotate(${i % 2 ? 20 : -22}deg);animation-delay:-${i * 0.7}s"
        viewBox="0 0 24 24"
      >
        <path
          d="${i > 15 ? "M12 0Q14 11 24 12Q14 13 12 24Q10 13 0 12Q10 11 12 0" : heart}"
          fill="${i > 15 ? "#ed9762" : "#f688a8"}"
        />
      </svg>`,
  )
  .join("");
let step = 0,
  nameText = "",
  photo = 0,
  flavor = 0,
  diaryOpen = false,
  opened = false,
  blown = false,
  read = new Set();
const dots = Array.from({ length: 7 }, () => {
  let dot = document.createElement("span");
  $("footer").append(dot);
  return dot;
});
const next = (text) => `<button class="primary" data-next>${text} &nbsp; →</button>`;
const safeName = () =>
  nameText
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;") || "bestie";

// Card screens and navigation
function go(n) {
  if (finalMode && n !== 8) leaveFinale();
  stopMic();
  clearTimeout(timer);
  clearTimeout(blowDelay);
  if ($("#countdown")?.open) $("#countdown").close();
  if (n === 0) {
    diaryOpen = false;
    opened = false;
    photo = 0;
    read.clear();
    blown = false;
    nameText = "";
  }
  if (n === 7) {
    blown = false;
    candles = 0;
  }
  step = n;
  document.body.dataset.stage = n;
  dots.forEach((d, i) => (d.className = "dot" + (i === Math.min(6, n) ? " current" : "")));
  $("footer").setAttribute("aria-label", "Part " + Math.min(n + 1, 7) + " of 7");
  back.hidden = !n;
  let page = [
    () => $("#cover").innerHTML,
    () =>
      /* HTML */ `<div class="paper">
        <div class="script">A little note for you ♡</div>
        <br />
        <h2>Happy<br /><em>Birthday!</em></h2>
        <p>
          I have a whole list of birthday wishes for you. First up, a year full of the kind of
          laughter that makes you forget what started it.
        </p>
        <form>
          <label for="nickname">What should I call you?</label
          ><input
            maxlength="24"
            id="nickname"
            autocomplete="off"
            placeholder="Bestie"
            value="${nameText ? safeName() : ""}"
          /><button class="primary">Read my diary &nbsp; →</button>
        </form>
      </div>`,
    () =>
      /* HTML */ `<h2>My secret <em>diary</em></h2>
        ${diaryOpen
          ? diary()
          : `<button class="book"><span>My Secret Diary<br><b>♥</b></span></button><p class="script">Tap to unlock</p>`}`,
    () =>
      /* HTML */ `<h2>Our <em>memories</em></h2>
        <div id="pic" aria-live="polite"></div>
        <div class="row">
          <button class="pill" id="prev" aria-label="Previous memory">←</button
          ><span aria-live="polite" id="counter"></span
          ><button class="pill" id="nextPic" aria-label="Next memory">→</button>
        </div>
        ${next("Open your wishes")}`,
    () =>
      /* HTML */ `<h2>Floating <em>wishes</em></h2>
        <p>Tap a bubble for a birthday wish.</p>
        <div class="wishes">
          ${wishes
            .map(
              ([label], i) =>
                `<button class="bubble ${read.has(i) ? "read" : ""}" data-i="${i}">${label}</button>`,
            )
            .join("")}
        </div>
        <div class="paper" aria-live="polite" id="wish">
          ${read.size ? wishes[[...read].pop()][1] : "Five little wishes, all for you ♡"}
        </div>
        ${next("Unwrap a surprise")}`,
    () =>
      /* HTML */ `<h2>One more <em>surprise</em></h2>
        ${opened
          ? coupon()
          : `<button class="gift" aria-label="Unwrap gift"><svg viewBox="0 0 240 230"><rect x="27" y="88" width="186" height="134" rx="8" fill="#f26791"/><path fill="#d43865" d="M27 90H213V120H27Z"/><path fill="#ffdc84" d="M101 90H139V222H101Z"/><g><path d="M120 73C14 67 53-34 120 73C187-34 226 67 120 73" stroke="#ffbe57" stroke-width="16" fill="none"/><rect x="15" y="67" width="210" height="40" rx="8" fill="#ff95b0"/><rect x="99" y="67" width="42" height="40" fill="#ffe39d"/><path d="${heart}" transform="translate(96 43) scale(2)" fill="#bc2551"/></g></svg></button><div class="script">Tap to unwrap</div>`}`,
    () =>
      /* HTML */ `<h2>Choose your <em>cake</em></h2>
        <p>It’s your birthday. You get first pick!</p>
        <div class="row" style="margin:26px auto;max-width:490px">
          ${cakes
            .map(([label], i) => `<button class="flavor" data-i="${i}">${cake(i)}${label}</button>`)
            .join("")}
        </div>`,
    () =>
      /* HTML */ `<h2>Make a <em>wish</em></h2>
        <p id="hint">Tap the cake to add candles.</p>
        <button class="cake" aria-label="Add a candle">${cake(flavor)}</button>
        <div class="row candle-tools">
          <output id="total">0 candles</output>
          <button class="pill" id="undo" disabled aria-label="Remove one candle">↶ Undo</button>
        </div>
        <div class="row blow-actions">
          <button class="pill" id="mic" aria-pressed="false" disabled>Use microphone</button>
          <button class="primary" id="blow" disabled>Blow the candles</button>
        </div>
        <small id="micStatus" role="status">Optional mic. Audio stays on your device.</small>`,
    () =>
      /* HTML */ `<div class="paper">
          <div class="script">For my best friend</div>
          <br />
          <h2 style="overflow-wrap:anywhere">Happy Birthday,<br /><em>${safeName()}!</em></h2>
          <p>
            Until the day we can celebrate together again, consider this my biggest virtual hug.
          </p>
          <div class="script">Always cheering for you ♡</div>
        </div>
        <div class="row">
          <button class="pill" id="more">More fireworks</button
          ><button class="pill" id="again">Start over ↻</button>
        </div>`,
  ][n]();
  main.innerHTML = "<section>" + page + "</section>";
  let title = $("h1,h2");
  title.tabIndex = -1;
  title.focus({ preventScroll: true });
  window.scrollTo(0, 0);
  if ($("[data-next]")) $("[data-next]").onclick = () => go(n + 1);
  if (n === 0)
    $("#letter").onclick = () => {
      prepareSounds();
      if (!musicChosen) playMusic();
      let b = $("#letter");
      b.disabled = true;
      b.classList.add("open");
      setTimeout(() => go(1), reduced ? 0 : 550);
    };
  if (n === 1)
    $("form").onsubmit = (e) => {
      e.preventDefault();
      nameText = $("#nickname").value.trim();
      go(2);
    };
  if (n === 2 && !diaryOpen)
    $(".book").onclick = () => {
      diaryOpen = true;
      go(2);
    };
  if (n === 3) setupGallery();
  if (n === 4)
    document.querySelectorAll(".bubble").forEach(
      (b) =>
        (b.onclick = () => {
          let i = +b.dataset.i;
          read.add(i);
          b.classList.add("read");
          $("#wish").textContent = wishes[i][1];
          spark(b);
        }),
    );
  if (n === 5 && !opened)
    $(".gift").onclick = () => {
      let b = $(".gift");
      b.classList.add("unwrapped");
      b.disabled = true;
      spark(b);
      setTimeout(
        () => {
          if (step === 5) {
            opened = true;
            go(5);
          }
        },
        reduced ? 0 : 550,
      );
    };
  if (n === 6)
    document.querySelectorAll(".flavor").forEach(
      (b) =>
        (b.onclick = () => {
          flavor = +b.dataset.i;
          go(7);
        }),
    );
  if (n === 7) {
    $(".cake").onclick = () => changeCandles(1);
    $("#undo").onclick = () => changeCandles(-1);
    $("#mic").onclick = () => {
      prepareSounds();
      toggleMic();
    };
    $("#blow").onclick = () => {
      prepareSounds();
      blow();
    };
  }
  if (n === 8) {
    revealGreeting();
    $("#again").onclick = () => go(0);
  }
}
back.onclick = () => go(step - 1);

// Birthday letter and wishes
function diary() {
  return /* HTML */ `<div class="paper note">
      <p class="script" style="overflow-wrap:anywhere">Dear Bestie,</p>
      <p>
        I wish we lived closer. We could spend a whole day doing nothing together and still have the
        best time.
      </p>
      <p>
        Even when we’re both busy and don’t talk much, I’m so glad we’re friends. I’m always rooting
        for you, no matter how many miles are between us.
      </p>
      <p>I miss you. I hope we get to see each other soon.</p>
      <p>Happy birthday, bestie! ♡</p>
      <p class="script">Your best friend</p>
    </div>
    ${next("See our memories")}`;
}
const wishes = [
  ["Joy", "I hope you have more days that make you genuinely happy. You deserve that."],
  ["Rest", "Take it easy sometimes, okay? You don’t have to figure everything out right now."],
  ["Courage", "I know you doubt yourself sometimes, but I hope you know how proud I am of you."],
  ["Love", "We may not talk every day, but you’re still one of my favorite people."],
  [
    "Adventure",
    "I can’t wait for the day we finally get to hang out and make more memories together.",
  ],
];
function coupon() {
  return /* HTML */ `<div class="paper">
      <span class="script">A birthday coupon</span>
      <h2 style="margin:16px auto">One day <em>together</em></h2>
      <p>
        You pick the movie and the snacks. I’ll make the playlist and laugh at all your jokes. Even
        the bad ones.
      </p>
      <hr style="border:1px dashed #ecc0cc;margin:22px 0" />
      <b>Never expires ♡</b>
    </div>
    <p>
      I wish I could be there to celebrate with you, but since I can’t, I made you something
      special. Here’s a little birthday celebration from miles away.
    </p>
    <div class="script">Make a wish!</div>
    ${next("Time for cake")}`;
}

// Photo gallery and swipe controls
function setupGallery() {
  const frame = $("#pic");
  const length = showPic();
  let origin = null;
  function move(direction) {
    photo = (photo + direction + length) % length;
    showPic();
    if (!reduced)
      frame.firstElementChild.animate(
        [
          { translate: direction * 70 + "px 0", opacity: 0.25 },
          { translate: "0px 0", opacity: 1 },
        ],
        { duration: 260, easing: "ease-out" },
      );
  }
  $("#prev").onclick = () => move(-1);
  $("#nextPic").onclick = () => move(1);
  frame.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    frame.setPointerCapture(e.pointerId);
    origin = { x: e.clientX, y: e.clientY, id: e.pointerId };
  };
  frame.onpointermove = (e) => {
    if (!origin || origin.id !== e.pointerId || reduced) return;
    const dx = e.clientX - origin.x;
    frame.firstElementChild.style.translate = Math.min(50, Math.max(-50, dx * 0.45)) + "px 0";
  };
  frame.onpointerup = (e) => {
    if (!origin || origin.id !== e.pointerId) return;
    const dx = e.clientX - origin.x,
      dy = e.clientY - origin.y;
    origin = null;
    frame.firstElementChild.style.translate = "";
    if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy) * 1.2) move(dx < 0 ? 1 : -1);
  };
  frame.onlostpointercapture = () => {
    origin = null;
    frame.firstElementChild.style.translate = "";
  };
}
document.addEventListener("keydown", (e) => {
  if (step !== 3) return;
  if (e.key === "ArrowRight") $("#nextPic").click();
  if (e.key === "ArrowLeft") $("#prev").click();
});
const memories = [
  ["Under the same sky", "Two friends sharing a cat umbrella in the rain", "124 93 1200 900"],
  ["Five more minutes…", "Two sleepy friends in cat ears on a couch", "150 517 668 501"],
  ["Side by side ♡", "Two friends holding hands in the blue evening light", "153 1027 676 507"],
];
const umbrella = "assets/images/umbrella.png";
const photoStrip = "assets/images/memories.png";
function showPic() {
  const [caption, description, frame] = memories[photo];
  $("#pic").innerHTML = /* HTML */ `<figure
    class="polaroid script"
    style="transform:rotate(${photo === 1 ? 3 : -3}deg)"
  >
    <svg role="img" aria-label="${description}" viewBox="${frame}" overflow="hidden">
      <image
        href="${photo === 0 ? umbrella : photoStrip}"
        width="${photo === 0 ? 1448 : 1024}"
        height="${photo === 0 ? 1086 : 1536}"
      />
    </svg>
    <figcaption>${caption}</figcaption>
  </figure>`;
  $("#counter").textContent = photo + 1 + " / " + memories.length;
  return memories.length;
}

// Cake flavors and candles
const cakes = [
  ["Strawberry", "#ff759f", "#fff1ec", "#db2358"],
  ["Chocolate", "#7a3f38", "#572638", "#fcb980"],
  ["Caramel", "#eda65e", "#ae5727", "#fff4cc"],
  ["Mango", "#ffbd35", "#fff6c1", "#ff8c27"],
  ["Ube", "#a885de", "#7451a0", "#ffdbff"],
];
function cake(i) {
  const [, base, icing, accent] = cakes[i];
  const tier = (x, y, w) =>
    /* HTML */ `<g transform="translate(${x} ${y})"
      ><rect width="${w}" height="66" fill="${base}" rx="10" /><path
        d="M0 42H${w}"
        stroke="${icing}"
        stroke-width="7"
        opacity=".68" /><path
        d="M0 20V8Q0 0 9 0H${w - 9}Q${w} 0 ${w} 9V20${Array.from(
          { length: 5 },
          () => "q-" + w / 10 + " 22 -" + w / 5 + " 0",
        ).join("")}Z"
        fill="${icing}" />${[1, 2, 3, 4, 5]
        .map((k) => `<circle cx="${((k - 0.5) * w) / 5}" cy="13" fill="${accent}" r="4"/>`)
        .join("")}<path
        d="M0 60Q${w / 2} 72 ${w} 60"
        stroke="${accent}"
        stroke-width="6"
        stroke-linecap="round"
        fill="none"
    /></g>`;
  return /* HTML */ `<svg viewBox="0 0 300 250" aria-hidden="true">
    <ellipse cx="150" cy="223" rx="139" ry="17" fill="#ad5271" opacity=".22" />
    <ellipse cx="150" cy="215" rx="140" ry="15" fill="#fffdf6" stroke="#e5b2bd" stroke-width="3" />
    <g class="candles"></g>
    ${tier(70, 88, 160)}${tier(32, 151, 236)}
    <path d="${heart}" transform="translate(131 112) scale(1.6)" fill="${accent}" stroke="white" />
  </svg>`;
}
let timer,
  blowDelay,
  candles = 0;
const candleLimit = 30;
function changeCandles(delta) {
  if (blown) return;
  candles = Math.min(candleLimit, Math.max(0, candles + delta));
  const rows = Math.max(1, Math.ceil(candles / 10)),
    cols = Math.ceil(candles / rows);
  const gap = Math.min(46, 144 / Math.max(1, cols - 1));
  const scale = Math.min(1, gap / 25, 2 / rows);
  const colors = ["#ed3677", "#7162ca", "#fa9947", "#319ca8"];
  $(".cake .candles").innerHTML = Array.from({ length: candles }, (_, i) => {
    const r = Math.floor(i / cols),
      n = Math.min(cols, candles - r * cols);
    const x = 150 + ((i % cols) - (n - 1) / 2) * gap + (rows > 1 ? (r % 2 ? 3 : -3) : 0);
    const h = rows === 1 ? 43 : 14 + (rows - 1 - r) * 23;
    const w = 14 * scale;
    return /* HTML */ `<g
      class="candle"
      style="--delay:${Math.round((x - 74) * 2)}ms"
      transform="translate(${x} 89)"
    >
      <g class="${delta > 0 && i === candles - 1 ? "new-wick" : ""}">
        <rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="2" fill="${colors[i % 4]}" />
        <path
          stroke="#fff"
          stroke-width="${3 * scale}"
          d="${Array.from(
            { length: Math.floor(h / (14 * scale)) },
            (_, k) => "M" + -w / 2 + " " + (-3 - k * 14 * scale) + "l" + w + " " + -9 * scale,
          ).join(" ")}" />
        <g transform="translate(0 ${-h}) scale(${scale})">
          <path stroke="#50253d" stroke-width="3" d="M0 0V-8" />
          <circle class="ember" cy="-7" r="2" fill="#ff651b" />
          <path
            class="smoke"
            d="M0 0C-3-8 14-10 6-19S-2-31 10-39"
            pathLength="1"
            stroke-dasharray="1 1"
            fill="none"
            stroke="#8c7286"
            stroke-width="3"
            stroke-linecap="round"
          />
          <g class="fire"
            ><circle cy="-19" r="23" fill="#ffcb47" opacity=".22" /><path
              d="M0-4Q-22-7 2-40Q20-7 0-4"
              fill="#ff8b27" /><path d="M0-4Q-12-9 1-24Q10-6 0-4" fill="#fff6ae"
          /></g> </g></g
    ></g>`;
  }).join("");
  $("#total").textContent = candles + (candles === 1 ? " candle" : " candles");
  $("#mic").disabled = $("#undo").disabled = $("#blow").disabled = !candles;
  $("#micStatus").textContent = "Optional mic. Audio stays on your device.";
  $(".cake").disabled = candles === candleLimit;
  $("#hint").textContent =
    candles === candleLimit
      ? "All set! Make your wish."
      : candles
        ? "Tap to add more or blow them out."
        : "Tap the cake to add candles.";
}

// Optional microphone input
let micSession = null;
function stopMic(message = "Mic off. You can try again or use the button.") {
  const session = micSession;
  if (!session) return;
  micSession = null;
  clearTimeout(session.timeout);
  cancelAnimationFrame(session.frame);
  session.input?.getTracks().forEach((t) => t.stop());
  session.context?.close().catch(() => {});
  track.muted = session.wasMuted;
  musicButton.disabled = false;
  syncMusic();
  $("#mic").textContent = "Use microphone";
  $("#mic").setAttribute("aria-pressed", "false");
  $("#micStatus").textContent = message;
  $("#undo").disabled = !candles;
  $(".cake").disabled = candles === candleLimit;
}
async function toggleMic() {
  if (micSession) return stopMic();
  if (!candles || blown) return;
  const session = (micSession = { wasMuted: track.muted });
  track.muted = true;
  musicButton.disabled = true;
  syncMusic();
  $("#mic").textContent = "Stop mic";
  $("#mic").setAttribute("aria-pressed", "true");
  $("#undo").disabled = $(".cake").disabled = true;
  const status = $("#micStatus");
  status.textContent = "Allow microphone access to blow out the candles.";
  session.timeout = setTimeout(() => stopMic(), 30000);
  try {
    const ctx = (session.context = new (window.AudioContext || window.webkitAudioContext)());
    const [input] = await Promise.all([
      navigator.mediaDevices
        .getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: false },
        })
        .then((stream) => {
          if (micSession === session) session.input = stream;
          else stream.getTracks().forEach((t) => t.stop());
          return stream;
        }),
      ctx.resume(),
    ]);
    if (micSession !== session) return;
    const analyzer = ctx.createAnalyser();
    ctx.createMediaStreamSource(input).connect(analyzer);
    const samples = new Float32Array(analyzer.fftSize);
    input.getAudioTracks()[0].onended = () => {
      if (micSession === session) stopMic();
    };
    clearTimeout(session.timeout);
    session.timeout = setTimeout(() => stopMic(), 15000);
    status.textContent = "Blow gently toward your microphone now!";
    let loudSince = 0;
    function detect(now) {
      if (micSession !== session) return;
      analyzer.getFloatTimeDomainData(samples);
      let power = 0;
      for (const value of samples) power += value * value;
      const loud = Math.sqrt(power / samples.length) > 0.045;
      loudSince = loud ? loudSince || now : 0;
      if (loudSince && now - loudSince >= 180) return blow();
      session.frame = requestAnimationFrame(detect);
    }
    session.frame = requestAnimationFrame(detect);
  } catch {
    if (micSession === session) stopMic("Mic unavailable. Tap “Blow the candles” instead.");
  }
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopMic();
});
window.addEventListener("pagehide", () => stopMic());

// Candle animation and birthday countdown
function blow() {
  if (blown || !candles) return;
  blown = true;
  enterFinale();
  stopMic();
  const cakeButton = $(".cake");
  cakeButton.classList.add("out");
  for (const button of main.querySelectorAll("button")) button.disabled = true;
  $("#hint").textContent = "Wish made! ♡";
  $("#micStatus").textContent = "";
  blowDelay = setTimeout(startCountdown, reduced ? 300 : 1800);
}
function startCountdown() {
  const popup = $("#countdown");
  // Cue points measured from the beginning of the trimmed recording.
  const cues = [0, 1190, 2150, 3000];
  popup.showModal();
  popup.oncancel = (e) => e.preventDefault();
  playEffect("count");
  const start = performance.now();
  function tick(index) {
    if (index === 3) {
      go(8);
      return;
    }
    const duration = cues[index + 1] - cues[index];
    popup.firstElementChild.innerHTML = `<strong style="animation-duration:${duration}ms">${3 - index}</strong>`;
    timer = setTimeout(
      () => tick(index + 1),
      Math.max(0, start + cues[index + 1] - performance.now()),
    );
  }
  tick(0);
}
// Guitar cover by JL 🎸 https://www.tiktok.com/@eadgbe.6s/video/7360996064914083118
const track = $("#track"),
  musicButton = $("#music");
track.volume = 0.45;
let musicChosen = false;
function syncMusic() {
  const playing = finalMode ? enabled : !track.paused && !track.muted && !track.error;
  musicButton.setAttribute("aria-pressed", String(playing));
  $("#music span").textContent = (finalMode ? "Sound" : "Music") + (playing ? " on" : " off");
}
function playMusic() {
  track.play().catch(syncMusic);
}
track.onplaying = track.onpause = track.onerror = syncMusic;
musicButton.onclick = () => {
  musicChosen = true;
  if (finalMode) {
    enabled = !enabled;
    if (!enabled) {
      silenceFinale();
      if ($("#more")?.disabled) {
        $("#more").disabled = false;
        celebrate();
      }
    } else {
      prepareSounds();
      if (step === 8) celebrate();
    }
    syncMusic();
    return;
  }
  enabled = track.paused;
  if (enabled) {
    prepareSounds();
    playMusic();
  } else track.pause();
};

// Fireworks and confetti
const canvas = $("#fx"),
  ctx = canvas.getContext("2d");
let pieces = [],
  anim;
function burst(x, y, count) {
  if (reduced) return;
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count,
      s = 1 + Math.random() * (count > 40 ? 6 : 3);
    pieces.push({
      x,
      y,
      vx: s * Math.sin(a),
      vy: s * Math.cos(a) - 1.5,
      color: ["#ffc144", "#ff588e", "#fff9d4", "#e2acff", "#94ffe1"][i % 5],
      life: 1,
    });
  }
  if (!anim) draw();
}
function draw() {
  if (canvas.width !== innerWidth || canvas.height !== innerHeight) {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
  }
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  pieces = pieces.filter((p) => p.life > 0);
  for (let p of pieces) {
    ctx.globalAlpha = p.life;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3 * p.life, 0, Math.PI * 2);
    ctx.fill();
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.055;
    p.life -= 0.014;
  }
  anim = pieces.length ? requestAnimationFrame(draw) : 0;
}
function spark(el) {
  let r = el.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, 32);
}
// The greeting starts three seconds into the count-in. Fireworks follow the last word.
const soundFiles = { count: "assets/audio/count.mp3", pops: "assets/audio/pops.mp3" };
const buffers = {};
let soundContext,
  finalSource,
  finalMode = false,
  enabled = true,
  showId = 0;
function prepareSounds() {
  if (!enabled) return;
  try {
    if (!soundContext) {
      soundContext = new (window.AudioContext || window.webkitAudioContext)();
      for (const [key, url] of Object.entries(soundFiles)) {
        fetch(url)
          .then((response) => response.arrayBuffer())
          .then((bytes) => soundContext.decodeAudioData(bytes))
          .then((buffer) => {
            buffers[key] = buffer;
          })
          .catch(() => console.warn("Sound unavailable:", url));
      }
    }
    if (soundContext.state !== "running") soundContext.resume().catch(() => {});
  } catch {}
}
function silenceFinale() {
  if (finalSource) {
    finalSource.onended = null;
    finalSource.stop();
    finalSource = null;
  }
}
function playEffect(key) {
  if (!enabled || !buffers[key] || soundContext.state !== "running") return null;
  silenceFinale();
  const source = soundContext.createBufferSource();
  source.buffer = buffers[key];
  source.connect(soundContext.destination);
  finalSource = source;
  source.onended = () => {
    if (finalSource === source) finalSource = null;
  };
  source.start();
  return source;
}
function enterFinale() {
  finalMode = true;
  track.pause();
  musicButton.title = "Birthday sounds";
  syncMusic();
}
function leaveFinale() {
  showId++;
  silenceFinale();
  finalMode = false;
  musicButton.title = "Guitar cover by JL 🎸 (@eadgbe.6s)";
  if (enabled) playMusic();
  syncMusic();
}
function celebrate() {
  if (step !== 8 || (finalSource && finalSource.buffer === buffers.count)) return;
  const id = ++showId;
  playEffect("pops");
  for (let i = 0; i < 12; i++)
    setTimeout(() => {
      if (step === 8 && id === showId)
        burst(
          (i % 2 ? 0.77 : 0.04) * innerWidth + Math.random() * 0.18 * innerWidth,
          (0.1 + Math.random() * 0.7) * innerHeight,
          105,
        );
    }, i * 310);
}
function revealGreeting() {
  const greeting = finalSource;
  const more = $("#more");
  const launch = () => {
    if (step !== 8) return;
    more.disabled = false;
    celebrate();
  };
  if (greeting && greeting.buffer === buffers.count) {
    more.disabled = true;
    greeting.onended = () => {
      finalSource = null;
      launch();
    };
  } else launch();
  more.onclick = () => {
    prepareSounds();
    celebrate();
  };
}

go(0);
