// node_modules/lucide/dist/esm/createElement.js
var createElement = (tag, attrs, children = []) => {
  const element = document.createElementNS("http://www.w3.org/2000/svg", tag);
  Object.keys(attrs).forEach((name) => {
    element.setAttribute(name, String(attrs[name]));
  });
  if (children.length) {
    children.forEach((child) => {
      const childElement = createElement(...child);
      element.appendChild(childElement);
    });
  }
  return element;
};
var createElement$1 = ([tag, attrs, children]) => createElement(tag, attrs, children);

// node_modules/lucide/dist/esm/replaceElement.js
var getAttrs = (element) => Array.from(element.attributes).reduce((attrs, attr) => {
  attrs[attr.name] = attr.value;
  return attrs;
}, {});
var getClassNames = (attrs) => {
  if (typeof attrs === "string")
    return attrs;
  if (!attrs || !attrs.class)
    return "";
  if (attrs.class && typeof attrs.class === "string") {
    return attrs.class.split(" ");
  }
  if (attrs.class && Array.isArray(attrs.class)) {
    return attrs.class;
  }
  return "";
};
var combineClassNames = (arrayOfClassnames) => {
  const classNameArray = arrayOfClassnames.flatMap(getClassNames);
  return classNameArray.map((classItem) => classItem.trim()).filter(Boolean).filter((value, index, self) => self.indexOf(value) === index).join(" ");
};
var toPascalCase = (string) => string.replace(/(\w)(\w*)(_|-|\s*)/g, (g0, g1, g2) => g1.toUpperCase() + g2.toLowerCase());
var replaceElement = (element, { nameAttr, icons: icons2, attrs }) => {
  const iconName = element.getAttribute(nameAttr);
  if (iconName == null)
    return;
  const ComponentName = toPascalCase(iconName);
  const iconNode = icons2[ComponentName];
  if (!iconNode) {
    return console.warn(
      `${element.outerHTML} icon name was not found in the provided icons object.`
    );
  }
  const elementAttrs = getAttrs(element);
  const [tag, iconAttributes, children] = iconNode;
  const iconAttrs = {
    ...iconAttributes,
    "data-lucide": iconName,
    ...attrs,
    ...elementAttrs
  };
  const classNames = combineClassNames(["lucide", `lucide-${iconName}`, elementAttrs, attrs]);
  if (classNames) {
    Object.assign(iconAttrs, {
      class: classNames
    });
  }
  const svgElement = createElement$1([tag, iconAttrs, children]);
  return element.parentNode?.replaceChild(svgElement, element);
};

// node_modules/lucide/dist/esm/defaultAttributes.js
var defaultAttributes = {
  xmlns: "http://www.w3.org/2000/svg",
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  "stroke-width": 2,
  "stroke-linecap": "round",
  "stroke-linejoin": "round"
};

// node_modules/lucide/dist/esm/icons/alarm-clock.js
var AlarmClock = [
  "svg",
  defaultAttributes,
  [
    ["circle", { cx: "12", cy: "13", r: "8" }],
    ["path", { d: "M12 9v4l2 2" }],
    ["path", { d: "M5 3 2 6" }],
    ["path", { d: "m22 6-3-3" }],
    ["path", { d: "M6.38 18.7 4 21" }],
    ["path", { d: "M17.64 18.67 20 21" }]
  ]
];

// node_modules/lucide/dist/esm/icons/arrow-right.js
var ArrowRight = [
  "svg",
  defaultAttributes,
  [
    ["path", { d: "M5 12h14" }],
    ["path", { d: "m12 5 7 7-7 7" }]
  ]
];

// node_modules/lucide/dist/esm/icons/check.js
var Check = ["svg", defaultAttributes, [["path", { d: "M20 6 9 17l-5-5" }]]];

// node_modules/lucide/dist/esm/icons/clock-3.js
var Clock3 = [
  "svg",
  defaultAttributes,
  [
    ["circle", { cx: "12", cy: "12", r: "10" }],
    ["polyline", { points: "12 6 12 12 16.5 12" }]
  ]
];

// node_modules/lucide/dist/esm/icons/coffee.js
var Coffee = [
  "svg",
  defaultAttributes,
  [
    ["path", { d: "M10 2v2" }],
    ["path", { d: "M14 2v2" }],
    [
      "path",
      {
        d: "M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"
      }
    ],
    ["path", { d: "M6 2v2" }]
  ]
];

// node_modules/lucide/dist/esm/icons/expand.js
var Expand = [
  "svg",
  defaultAttributes,
  [
    ["path", { d: "m21 21-6-6m6 6v-4.8m0 4.8h-4.8" }],
    ["path", { d: "M3 16.2V21m0 0h4.8M3 21l6-6" }],
    ["path", { d: "M21 7.8V3m0 0h-4.8M21 3l-6 6" }],
    ["path", { d: "M3 7.8V3m0 0h4.8M3 3l6 6" }]
  ]
];

// node_modules/lucide/dist/esm/icons/flower-2.js
var Flower2 = [
  "svg",
  defaultAttributes,
  [
    [
      "path",
      {
        d: "M12 5a3 3 0 1 1 3 3m-3-3a3 3 0 1 0-3 3m3-3v1M9 8a3 3 0 1 0 3 3M9 8h1m5 0a3 3 0 1 1-3 3m3-3h-1m-2 3v-1"
      }
    ],
    ["circle", { cx: "12", cy: "8", r: "2" }],
    ["path", { d: "M12 10v12" }],
    ["path", { d: "M12 22c4.2 0 7-1.667 7-5-4.2 0-7 1.667-7 5Z" }],
    ["path", { d: "M12 22c-4.2 0-7-1.667-7-5 4.2 0 7 1.667 7 5Z" }]
  ]
];

// node_modules/lucide/dist/esm/icons/hourglass.js
var Hourglass = [
  "svg",
  defaultAttributes,
  [
    ["path", { d: "M5 22h14" }],
    ["path", { d: "M5 2h14" }],
    ["path", { d: "M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22" }],
    ["path", { d: "M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2" }]
  ]
];

// node_modules/lucide/dist/esm/icons/image.js
var Image = [
  "svg",
  defaultAttributes,
  [
    ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", ry: "2" }],
    ["circle", { cx: "9", cy: "9", r: "2" }],
    ["path", { d: "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" }]
  ]
];

// node_modules/lucide/dist/esm/icons/message-square.js
var MessageSquare = [
  "svg",
  defaultAttributes,
  [["path", { d: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" }]]
];

// node_modules/lucide/dist/esm/icons/pause.js
var Pause = [
  "svg",
  defaultAttributes,
  [
    ["rect", { x: "14", y: "4", width: "4", height: "16", rx: "1" }],
    ["rect", { x: "6", y: "4", width: "4", height: "16", rx: "1" }]
  ]
];

// node_modules/lucide/dist/esm/icons/pencil.js
var Pencil = [
  "svg",
  defaultAttributes,
  [
    [
      "path",
      {
        d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"
      }
    ],
    ["path", { d: "m15 5 4 4" }]
  ]
];

// node_modules/lucide/dist/esm/icons/play.js
var Play = ["svg", defaultAttributes, [["polygon", { points: "6 3 20 12 6 21 6 3" }]]];

// node_modules/lucide/dist/esm/icons/rotate-ccw.js
var RotateCcw = [
  "svg",
  defaultAttributes,
  [
    ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" }],
    ["path", { d: "M3 3v5h5" }]
  ]
];

// node_modules/lucide/dist/esm/icons/shield-check.js
var ShieldCheck = [
  "svg",
  defaultAttributes,
  [
    [
      "path",
      {
        d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"
      }
    ],
    ["path", { d: "m9 12 2 2 4-4" }]
  ]
];

// node_modules/lucide/dist/esm/icons/shuffle.js
var Shuffle = [
  "svg",
  defaultAttributes,
  [
    ["path", { d: "m18 14 4 4-4 4" }],
    ["path", { d: "m18 2 4 4-4 4" }],
    ["path", { d: "M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22" }],
    ["path", { d: "M2 6h1.972a4 4 0 0 1 3.6 2.2" }],
    ["path", { d: "M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45" }]
  ]
];

// node_modules/lucide/dist/esm/icons/sliders-horizontal.js
var SlidersHorizontal = [
  "svg",
  defaultAttributes,
  [
    ["line", { x1: "21", x2: "14", y1: "4", y2: "4" }],
    ["line", { x1: "10", x2: "3", y1: "4", y2: "4" }],
    ["line", { x1: "21", x2: "12", y1: "12", y2: "12" }],
    ["line", { x1: "8", x2: "3", y1: "12", y2: "12" }],
    ["line", { x1: "21", x2: "16", y1: "20", y2: "20" }],
    ["line", { x1: "12", x2: "3", y1: "20", y2: "20" }],
    ["line", { x1: "14", x2: "14", y1: "2", y2: "6" }],
    ["line", { x1: "8", x2: "8", y1: "10", y2: "14" }],
    ["line", { x1: "16", x2: "16", y1: "18", y2: "22" }]
  ]
];

// node_modules/lucide/dist/esm/icons/sprout.js
var Sprout = [
  "svg",
  defaultAttributes,
  [
    ["path", { d: "M7 20h10" }],
    ["path", { d: "M10 20c5.5-2.5.8-6.4 3-10" }],
    [
      "path",
      {
        d: "M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"
      }
    ],
    [
      "path",
      { d: "M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z" }
    ]
  ]
];

// node_modules/lucide/dist/esm/icons/timer.js
var Timer = [
  "svg",
  defaultAttributes,
  [
    ["line", { x1: "10", x2: "14", y1: "2", y2: "2" }],
    ["line", { x1: "12", x2: "15", y1: "14", y2: "11" }],
    ["circle", { cx: "12", cy: "14", r: "8" }]
  ]
];

// node_modules/lucide/dist/esm/icons/trash-2.js
var Trash2 = [
  "svg",
  defaultAttributes,
  [
    ["path", { d: "M3 6h18" }],
    ["path", { d: "M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" }],
    ["path", { d: "M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" }],
    ["line", { x1: "10", x2: "10", y1: "11", y2: "17" }],
    ["line", { x1: "14", x2: "14", y1: "11", y2: "17" }]
  ]
];

// node_modules/lucide/dist/esm/icons/upload.js
var Upload = [
  "svg",
  defaultAttributes,
  [
    ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" }],
    ["polyline", { points: "17 8 12 3 7 8" }],
    ["line", { x1: "12", x2: "12", y1: "3", y2: "15" }]
  ]
];

// node_modules/lucide/dist/esm/icons/x.js
var X = [
  "svg",
  defaultAttributes,
  [
    ["path", { d: "M18 6 6 18" }],
    ["path", { d: "m6 6 12 12" }]
  ]
];

// node_modules/lucide/dist/esm/lucide.js
var createIcons = ({ icons: icons2 = {}, nameAttr = "data-lucide", attrs = {} } = {}) => {
  if (!Object.values(icons2).length) {
    throw new Error(
      "Please provide an icons object.\nIf you want to use all the icons you can import it like:\n `import { createIcons, icons } from 'lucide';\nlucide.createIcons({icons});`"
    );
  }
  if (typeof document === "undefined") {
    throw new Error("`createIcons()` only works in a browser environment.");
  }
  const elementsToReplace = document.querySelectorAll(`[${nameAttr}]`);
  Array.from(elementsToReplace).forEach(
    (element) => replaceElement(element, { nameAttr, icons: icons2, attrs })
  );
  if (nameAttr === "data-lucide") {
    const deprecatedElements = document.querySelectorAll("[icon-name]");
    if (deprecatedElements.length > 0) {
      console.warn(
        "[Lucide] Some icons were found with the now deprecated icon-name attribute. These will still be replaced for backwards compatibility, but will no longer be supported in v1.0 and you should switch to data-lucide"
      );
      Array.from(deprecatedElements).forEach(
        (element) => replaceElement(element, { nameAttr: "icon-name", icons: icons2, attrs })
      );
    }
  }
};

// extension/state.js
var defaults = { focus: 60, breakMinutes: 5, message: "Step away. Take a breath.\nThere is more to life than getting things done.", art: "lilies", shuffle: false, autoResume: true, fullscreen: true };
function freshState(settings2 = defaults) {
  return { phase: "focus", running: false, deadline: null, remaining: settings2.focus * 6e4, total: settings2.focus * 6e4, completed: 0, focusMinutes: 0, day: (/* @__PURE__ */ new Date()).toLocaleDateString(), breakWindow: null };
}
function remaining(state2, now = Date.now()) {
  return Math.max(0, state2.running ? state2.deadline - now : state2.remaining);
}
function transition(state2, settings2, command2, now = Date.now()) {
  const next = { ...state2 };
  if (next.day !== new Date(now).toLocaleDateString()) {
    next.day = new Date(now).toLocaleDateString();
    next.completed = 0;
    next.focusMinutes = 0;
  }
  const begin = (phase, minutes, running = true) => {
    next.phase = phase;
    next.total = next.remaining = minutes * 6e4;
    next.running = running;
    next.deadline = running ? now + next.total : null;
  };
  switch (command2) {
    case "start":
      next.deadline = now + remaining(next, now);
      next.running = true;
      break;
    case "pause":
      next.remaining = remaining(next, now);
      next.running = false;
      next.deadline = null;
      break;
    case "reset":
      begin("focus", settings2.focus, false);
      break;
    case "break":
      begin("break", settings2.breakMinutes);
      break;
    case "snooze":
      begin("focus", 5);
      next.snoozed = true;
      break;
    case "finish":
      begin("focus", settings2.focus, settings2.autoResume);
      next.snoozed = false;
      break;
    case "elapsed":
      if (!next.running || remaining(next, now) > 0) return next;
      if (next.phase === "focus") {
        if (!next.snoozed) {
          next.completed += 1;
          next.focusMinutes += next.total / 6e4;
        }
        next.snoozed = false;
        begin("break", settings2.breakMinutes);
      } else begin("focus", settings2.focus, settings2.autoResume);
      break;
    default:
      throw new Error("Unknown timer command");
  }
  if (command2 === "reset") next.snoozed = false;
  return next;
}

// src/layout.js
var layout = `<header class="header"><a class="brand" href="index.html"><span class="brand-mark"><i data-lucide="pause"></i></span>interlude.</a><span class="header-note">A little room to breathe.</span><div class="environment"><span class="status-dot"></span><span id="environment-label">On this device</span></div></header>
<div class="workspace"><aside class="sidebar"><nav aria-label="Main navigation">
<button class="nav-button active" data-view="timer"><i data-lucide="timer"></i>My timer</button><button class="nav-button" data-view="art"><i data-lucide="image"></i>Art collection<span class="nav-count">03</span></button><button class="nav-button" data-view="message"><i data-lucide="message-square"></i>My message</button><button class="nav-button" data-view="settings"><i data-lucide="sliders-horizontal"></i>Settings</button>
</nav><div class="sidebar-bottom"><span class="small-label">A MOMENT FOR YOU</span><p>Good work begins<br>with a little space.</p><i data-lucide="flower-2" class="sidebar-sprout"></i><div class="local-note"><i data-lucide="shield-check"></i>Private. Local. Yours.</div></div></aside>
<main><section class="page-heading"><div><div class="eyebrow" id="eyebrow">YOUR DAILY RHYTHM</div><h1 id="page-title">Make space for a pause.</h1><p id="page-description">A little focus. A little art. A fresh perspective.</p></div><span class="date-label" id="today"></span></section>
<div id="timer-view" class="view"><div class="timer-layout"><section class="timer-section">
<div class="section-top"><span class="small-label">FOCUS TIMER</span><span class="pill"><span class="status-dot"></span><span id="timer-status">Ready when you are</span></span></div>
<div class="mode-control" aria-label="Timer mode"><button class="selected" data-mode="focus">Focus</button><button data-mode="break">Short break</button></div>
<div class="timer-face"><svg viewBox="0 0 300 300" aria-hidden="true"><circle class="ring-track" cx="150" cy="150" r="141"/><circle id="progress-ring" cx="150" cy="150" r="141"/></svg><div class="timer-center"><span class="timer-kicker" id="timer-kicker">TIME TO SETTLE IN</span><div id="countdown" role="timer">60:00</div><span id="timer-caption">Until your next art break</span></div></div>
<div class="timer-actions"><button class="primary" id="toggle-timer"><i data-lucide="play"></i><span>Start focus</span></button><button class="icon-button" id="reset-timer" aria-label="Reset timer" title="Reset timer"><i data-lucide="rotate-ccw"></i></button></div>
<div class="rhythm"><span><i data-lucide="clock-3"></i><b id="focus-summary">60</b> min focus</span><span class="rhythm-divider"></span><span><i data-lucide="coffee"></i><b id="break-summary">5</b> min break</span><button class="icon-button small" data-go="settings" title="Edit timing" aria-label="Edit timing"><i data-lucide="pencil"></i></button></div>
<div class="session-dots" aria-label="Completed sessions"><span></span><span></span><span></span><span></span><span class="session-text" id="session-count">A fresh start today</span></div></section>
<section class="preview-section"><div class="section-top"><span class="small-label">YOUR NEXT INTERLUDE</span><button class="text-button" id="preview"><i data-lucide="expand"></i>Preview break</button></div>
<div class="art-preview"><img id="preview-art" src="assets/lilies.jpg" alt="Water Lilies by Claude Monet"><div class="art-badge"><i data-lucide="image"></i><span>THE QUIET COLLECTION</span></div><button class="art-swap icon-button" data-go="art" title="Choose artwork" aria-label="Choose artwork"><i data-lucide="shuffle"></i></button></div>
<div class="art-caption"><div><span id="art-title">Water Lilies</span><span id="art-artist">Claude Monet, 1906</span></div><span class="art-index" id="art-index">01 / 03</span></div>
<div class="message-preview"><span class="quote-mark">&ldquo;</span><p id="preview-message"></p><button class="icon-button small" data-go="message" title="Edit your message" aria-label="Edit your message"><i data-lucide="pencil"></i></button></div></section></div>
<section class="today-section"><div class="section-top"><span class="small-label">A LITTLE PROGRESS, EVERY DAY</span><span class="muted">Today</span></div><div class="stats"><div class="stat"><span class="stat-icon green"><i data-lucide="check"></i></span><div><strong id="completed-stat">0</strong><span>Focus sessions</span></div></div><div class="stat"><span class="stat-icon peach"><i data-lucide="hourglass"></i></span><div><strong><span id="minutes-stat">0</span> <small>min</small></strong><span>Time well spent</span></div></div><div class="stat closing-note"><i data-lucide="sprout"></i><p>Small pauses.<br><b>Better days.</b></p></div></div></section></div>
<div id="art-view" class="view" hidden><div class="collection-toolbar"><span class="small-label">THE QUIET COLLECTION</span><label class="toggle-label">Rotate art each break<input id="shuffle-art" type="checkbox" role="switch"></label></div><div id="art-grid" class="art-grid"></div><div class="upload-row"><div><h2>Something of your own.</h2><p class="muted">Your personal collection</p></div><label class="secondary upload-button"><i data-lucide="upload"></i>Upload artwork<input id="art-upload" type="file" accept="image/jpeg,image/png,image/webp" hidden></label></div><button class="text-button" id="remove-art" hidden><i data-lucide="trash-2"></i>Remove uploaded artwork</button></div>
<div id="message-view" class="view" hidden><div class="editor-layout"><form id="message-form"><label class="small-label" for="message-input">A NOTE TO YOURSELF</label><textarea id="message-input" maxlength="500" rows="7" placeholder="What would you like to hear at your next break?"></textarea><div class="editor-meta"><span class="muted">Your words, at just the right time.</span><span id="character-count">0 / 500</span></div><button class="primary" type="submit"><i data-lucide="check"></i>Save message</button></form><div class="message-sample"><img src="assets/lilies.jpg" alt="Selected artwork" id="message-art"><span class="small-label">YOUR MOMENT OF PAUSE</span><p id="live-message"></p></div></div></div>
<div id="settings-view" class="view" hidden><form id="settings-form" class="settings-form"><h2>Your rhythm</h2><div class="setting-row"><label for="focus-length">Focus duration<span>Minutes between art breaks</span></label><div class="number-field"><input id="focus-length" type="number" min="1" max="180" required><span>min</span></div></div><div class="setting-row"><label for="break-length">Break duration<span>A moment to recharge</span></label><div class="number-field"><input id="break-length" type="number" min="1" max="60" required><span>min</span></div></div><div class="presets"><button class="secondary" type="button" data-preset="60">Hourly &middot; 60 / 5</button><button class="secondary" type="button" data-preset="25">Pomodoro &middot; 25 / 5</button><button class="secondary" type="button" data-preset="50">Deep focus &middot; 50 / 10</button></div><h2>Your breaks</h2><div class="setting-row"><label for="fullscreen-setting">Full-screen breaks<span>Open artwork across the screen</span></label><input id="fullscreen-setting" type="checkbox" role="switch"></div><div class="setting-row"><label for="auto-resume">Keep the rhythm going<span>Start the next focus session after a break</span></label><input id="auto-resume" type="checkbox" role="switch"></div><button class="primary" type="submit"><i data-lucide="check"></i>Save settings</button></form></div>
<footer><span><span class="status-dot"></span><span id="footer-status">Your next pause is a start away.</span></span><span>Find your focus. Keep your wonder.</span></footer></main></div>
<dialog id="break-dialog" aria-label="Art break"><div class="break-top"><span class="brand">interlude.</span><span id="break-countdown">YOUR MOMENT OF PAUSE</span><button class="icon-button" id="close-break" title="Close break" aria-label="Close break"><i data-lucide="x"></i></button></div><div class="break-content"><img id="break-art" alt=""><div id="break-credit"></div><p id="break-message"></p></div><div class="break-actions"><button class="secondary" id="snooze"><i data-lucide="alarm-clock"></i>Snooze 5 min</button><button class="primary" id="end-break"><i data-lucide="arrow-right"></i>Back to focus</button></div></dialog><div id="toast" role="status" hidden></div>`;

// extension/model.js
var settingKeys = [...Object.keys(defaults), "customArt", "customName"];
var commands = /* @__PURE__ */ new Set(["start", "pause", "reset", "break", "snooze", "finish", "elapsed"]);
function plain(value, keys, label) {
  if (!value || typeof value !== "object" || Array.isArray(value) || Object.keys(value).some((key2) => !keys.includes(key2))) throw new Error(`Invalid ${label} fields.`);
}
function integer(value, min, max, label) {
  if (!Number.isSafeInteger(value) || value < min || value > max) throw new Error(`Invalid ${label}.`);
}
function boundedText(value, max, label, allowEmpty = false) {
  if (typeof value !== "string" || value.length > max || !allowEmpty && !value.trim()) throw new Error(`Invalid ${label}.`);
  return value;
}
function validateSettings(value) {
  plain(value, settingKeys, "settings");
  const settings2 = { ...defaults, ...value };
  integer(settings2.focus, 1, 180, "focus duration");
  integer(settings2.breakMinutes, 1, 60, "break duration");
  boundedText(settings2.message, 500, "message", true);
  for (const key2 of ["shuffle", "autoResume", "fullscreen"]) if (typeof settings2[key2] !== "boolean") throw new Error(`Invalid ${key2} setting.`);
  if (!["lilies", "river", "garden", "custom"].includes(settings2.art)) throw new Error("Invalid artwork selection.");
  if (settings2.customArt != null && (typeof settings2.customArt !== "string" || settings2.customArt.length > 4 * 1024 * 1024 || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(settings2.customArt))) throw new Error("Invalid or oversized custom artwork.");
  if (settings2.customName != null) boundedText(settings2.customName, 70, "artwork name", true);
  if (settings2.art === "custom" && !settings2.customArt) throw new Error("Custom artwork is missing.");
  return settings2;
}
function validateState(value, settings2) {
  const state2 = value == null ? freshState(settings2) : structuredClone(value);
  plain(state2, ["phase", "running", "deadline", "remaining", "total", "completed", "focusMinutes", "day", "breakWindow", "snoozed"], "timer state");
  if (!["focus", "break"].includes(state2.phase) || typeof state2.running !== "boolean") throw new Error("Invalid timer phase.");
  for (const key2 of ["remaining", "total", "focusMinutes"]) if (typeof state2[key2] !== "number" || !Number.isFinite(state2[key2]) || state2[key2] < 0) throw new Error("Invalid timer duration or statistics.");
  if (state2.total <= 0 || state2.total > 180 * 6e4 || state2.remaining > state2.total) throw new Error("Invalid timer interval.");
  if (state2.running ? !Number.isFinite(state2.deadline) || state2.deadline < 0 : state2.deadline !== null) throw new Error("Invalid timer deadline.");
  integer(state2.completed, 0, Number.MAX_SAFE_INTEGER, "completed count");
  boundedText(state2.day, 100, "statistics day");
  if (state2.breakWindow !== null) integer(state2.breakWindow, 0, Number.MAX_SAFE_INTEGER, "break window");
  if (state2.snoozed !== void 0 && typeof state2.snoozed !== "boolean") throw new Error("Invalid snooze state.");
  return state2;
}
function validatePresets(value) {
  if (!Array.isArray(value) || value.length > 30) throw new Error("Use at most 30 saved messages.");
  const ids = /* @__PURE__ */ new Set();
  return value.map((preset) => {
    plain(preset, ["id", "title", "message"], "saved message");
    if (typeof preset.id !== "string" || !/^[a-zA-Z0-9_-]{1,80}$/.test(preset.id) || ids.has(preset.id)) throw new Error("Invalid or duplicate saved-message identity.");
    ids.add(preset.id);
    return { id: preset.id, title: boundedText(preset.title, 80, "saved-message title").trim(), message: boundedText(preset.message, 500, "saved-message text") };
  });
}
function normalize(data = {}) {
  plain(data, ["settings", "state", "revision", "presets"], "stored snapshot");
  const settings2 = validateSettings(data.settings ?? {});
  const revision2 = data.revision ?? 0;
  integer(revision2, 0, Number.MAX_SAFE_INTEGER, "settings revision");
  return { settings: settings2, state: validateState(data.state, settings2), revision: revision2, presets: validatePresets(data.presets ?? []) };
}
function parsePreview(raw) {
  if (raw === null) return normalize();
  if (typeof raw !== "string" || raw.length > 5 * 1024 * 1024) throw new Error("Saved preview data is invalid or too large.");
  let value;
  try {
    value = JSON.parse(raw);
  } catch {
    throw new Error("Saved preview data is unreadable. Export it before resetting; no data was changed.");
  }
  return normalize(value);
}
function applyMessage(snapshot, message, now = Date.now()) {
  if (!Number.isFinite(now) || now < 0) throw new Error("Invalid clock value.");
  const current = normalize(snapshot);
  const keys = { read: ["type"], command: ["type", "command"], settings: ["type", "settings", "expectedRevision"], preset: ["type", "action", "preset", "id", "expectedRevision"] }[message?.type];
  if (!keys) throw new Error("Unknown message type.");
  plain(message, keys, "message");
  if (message.type === "read") return current;
  if (message.type === "command") {
    if (!commands.has(message.command)) throw new Error("Unknown timer command.");
    return { ...current, state: transition(current.state, current.settings, message.command, now) };
  }
  if (!["settings", "preset"].includes(message.type)) throw new Error("Unknown message type.");
  if (message.expectedRevision !== current.revision) throw new Error("Settings or saved messages changed elsewhere. Reopen this view before saving; your draft is preserved.");
  if (current.revision >= Number.MAX_SAFE_INTEGER) throw new Error("Settings revision is exhausted. Export for recovery.");
  if (message.type === "settings") {
    plain(message.settings, settingKeys, "settings patch");
    if (!Object.keys(message.settings).length) throw new Error("Settings patch is empty.");
    const settings2 = validateSettings({ ...current.settings, ...message.settings });
    const state2 = !current.state.running && current.state.phase === "focus" ? transition(current.state, settings2, "reset", now) : current.state;
    return { ...current, settings: settings2, state: state2, revision: current.revision + 1 };
  }
  let presets2 = structuredClone(current.presets);
  if (message.action === "create") {
    const [preset] = validatePresets([message.preset]);
    if (presets2.some((p) => p.id === preset.id)) throw new Error("Saved-message identity already exists.");
    presets2.push(preset);
  } else if (message.action === "update") {
    const [preset] = validatePresets([message.preset]);
    if (preset.id !== message.id) throw new Error("Saved-message identity cannot change.");
    if (!presets2.some((p) => p.id === message.id)) throw new Error("Saved message not found.");
    presets2 = presets2.map((p) => p.id === message.id ? preset : p);
  } else if (message.action === "delete") {
    if (!presets2.some((p) => p.id === message.id)) throw new Error("Saved message not found.");
    presets2 = presets2.filter((p) => p.id !== message.id);
  } else throw new Error("Unknown saved-message command.");
  return { ...current, presets: validatePresets(presets2), revision: current.revision + 1 };
}

// src/app.js
var iconSet = { Timer, Image, MessageSquare, SlidersHorizontal, Pause, Play, ShieldCheck, Flower2, Clock3, Coffee, Pencil, RotateCcw, Expand, Shuffle, Check, Hourglass, Sprout, Upload, X, AlarmClock, ArrowRight, Trash2 };
var icons = () => createIcons({ icons: iconSet });
document.querySelector("#app").innerHTML = layout;
var $ = (selector) => document.querySelector(selector);
var extension = Boolean(globalThis.chrome?.runtime?.id);
var breakWindow = extension && new URLSearchParams(location.search).has("break");
var key = "interlude-v1";
var artworks = [
  { id: "lilies", title: "Water Lilies", artist: "Claude Monet, 1906", src: "assets/lilies.jpg" },
  { id: "river", title: "Bordighera", artist: "Claude Monet, 1884", src: "assets/river.jpg" },
  { id: "garden", title: "Cliff Walk at Pourville", artist: "Claude Monet, 1882", src: "assets/garden.jpg" }
];
var settings = { ...defaults };
var state = freshState();
var previewing = false;
var busy = false;
var currentView = "timer";
var toastTimeout;
var revision = 0;
var presets = [];
var messageRevision = 0;
var settingsRevision = 0;
var presetRevision = 0;
var editingPresetId = null;
var presetDirty = false;
function localRead() {
  return parsePreview(localStorage.getItem(key));
}
async function send(message = { type: "read" }) {
  let data;
  if (extension) data = await chrome.runtime.sendMessage(message);
  else {
    if (!navigator.locks?.request) throw new Error("Open Interlude on localhost in a browser with Web Locks.");
    data = await navigator.locks.request(key, async () => {
      const stored = localRead();
      const next = applyMessage(stored, message);
      if (message.type === "command" && stored.state.phase !== "break" && next.state.phase === "break" && next.settings.shuffle) {
        const choices = artworks.filter((art) => art.id !== next.settings.art);
        next.settings.art = choices[Math.floor(Math.random() * choices.length)].id;
        next.revision++;
      }
      const accepted = normalize(next);
      if (message.type !== "read") localStorage.setItem(key, JSON.stringify(accepted));
      return accepted;
    });
  }
  if (data?.error) throw new Error(data.error);
  settings = data.settings;
  state = data.state;
  revision = data.revision;
  presets = data.presets;
  return data;
}
function toast(message) {
  $("#toast").textContent = message;
  $("#toast").hidden = false;
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => $("#toast").hidden = true, 3500);
}
function selectedArt() {
  if (settings.art === "custom" && settings.customArt) return { id: "custom", title: settings.customName || "Your artwork", artist: "Personal collection", src: settings.customArt };
  return artworks.find((art) => art.id === settings.art) || artworks[0];
}
function format(ms) {
  const seconds = Math.ceil(ms / 1e3);
  return String(Math.floor(seconds / 60)).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");
}
function renderTimer() {
  const left = remaining(state), inBreak = state.phase === "break";
  $("#countdown").textContent = format(left);
  document.title = (state.running ? format(left) + " - " : "") + "Interlude";
  $("#progress-ring").style.strokeDashoffset = String(885.93 * (1 - Math.min(1, left / state.total)));
  $("#timer-status").textContent = state.running ? inBreak ? "A moment to breathe" : "Finding your focus" : left < state.total ? "On pause" : "Ready when you are";
  $("#timer-kicker").textContent = inBreak ? "A LITTLE ROOM TO BREATHE" : "TIME TO SETTLE IN";
  $("#timer-caption").textContent = inBreak ? "Until a fresh start" : "Until your next art break";
  const label = state.running ? "Pause timer" : left < state.total ? "Resume timer" : "Start focus";
  if ($("#toggle-timer").dataset.label !== label) {
    $("#toggle-timer").innerHTML = '<i data-lucide="' + (state.running ? "pause" : "play") + '"></i><span>' + label + "</span>";
    $("#toggle-timer").dataset.label = label;
    icons();
  }
  document.querySelectorAll("[data-mode]").forEach((button) => {
    const active = button.dataset.mode === state.phase;
    button.classList.toggle("selected", active);
    button.setAttribute("aria-pressed", String(active));
  });
  const isToday = state.day === (/* @__PURE__ */ new Date()).toLocaleDateString();
  const completed = isToday ? state.completed : 0;
  $("#completed-stat").textContent = completed;
  $("#minutes-stat").textContent = isToday ? Math.round(state.focusMinutes) : 0;
  $("#session-count").textContent = completed ? completed + (completed === 1 ? " session today" : " sessions today") : "A fresh start today";
  document.querySelectorAll(".session-dots>span:not(.session-text)").forEach((dot, index) => dot.classList.toggle("done", index < completed));
  $("#footer-status").textContent = state.running ? inBreak ? "Take your time. This moment is yours." : "Your next pause at " + new Date(state.deadline).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) + "." : "Your next pause is a start away.";
  $("#break-countdown").textContent = previewing ? "YOUR MOMENT OF PAUSE" : format(left) + "  /  BREATHE A LITTLE";
  if (inBreak && (!extension || breakWindow) && !$("#break-dialog").open) showBreak(false);
  if (!inBreak && !previewing && $("#break-dialog").open) closeDialog();
}
function renderArt() {
  const art = selectedArt();
  for (const id of ["preview-art", "message-art", "break-art"]) {
    if ($("#" + id).getAttribute("src") !== art.src) $("#" + id).src = art.src;
    $("#" + id).alt = art.title + " - " + art.artist;
  }
  $("#art-title").textContent = art.title;
  $("#art-artist").textContent = art.artist;
  $("#art-index").textContent = art.id === "custom" ? "YOURS" : String(artworks.indexOf(art) + 1).padStart(2, "0") + " / 03";
  $("#preview-message").textContent = settings.message;
  $("#break-message").textContent = settings.message;
  $("#break-credit").textContent = art.title + " - " + art.artist;
  $("#focus-summary").textContent = settings.focus;
  $("#break-summary").textContent = settings.breakMinutes;
  $("#shuffle-art").checked = settings.shuffle;
  $("#remove-art").hidden = !settings.customArt;
}
function renderGallery() {
  const collection = [...artworks];
  if (settings.customArt) collection.push({ id: "custom", title: settings.customName || "Your artwork", artist: "Personal collection", src: settings.customArt });
  $("#art-grid").replaceChildren();
  for (const art of collection) {
    const card = document.createElement("button");
    card.className = "art-card" + (art.id === settings.art ? " selected" : "");
    card.setAttribute("aria-pressed", String(art.id === settings.art));
    card.innerHTML = '<img><div class="art-info"><strong></strong><span class="muted"></span></div>' + (art.id === settings.art ? '<span class="selected-check"><i data-lucide="check"></i></span>' : "");
    card.querySelector("img").src = art.src;
    card.querySelector("img").alt = art.title;
    card.querySelector("strong").textContent = art.title;
    card.querySelector(".muted").textContent = art.artist;
    card.addEventListener("click", () => saveSettings({ art: art.id }, "Artwork selected"));
    $("#art-grid").append(card);
  }
  icons();
}
function fillEditors() {
  messageRevision = revision;
  settingsRevision = revision;
  $("#message-input").value = settings.message;
  updateMessagePreview();
  $("#focus-length").value = settings.focus;
  $("#break-length").value = settings.breakMinutes;
  $("#fullscreen-setting").checked = settings.fullscreen;
  $("#auto-resume").checked = settings.autoResume;
}
function updateMessagePreview() {
  $("#live-message").textContent = $("#message-input").value;
  $("#character-count").textContent = $("#message-input").value.length + " / 500";
}
function navigate(view) {
  currentView = view;
  document.querySelectorAll(".view").forEach((el) => el.hidden = el.id !== view + "-view");
  document.querySelectorAll("[data-view]").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === view);
    if (button.dataset.view === view) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  const headings = { timer: ["YOUR DAILY RHYTHM", "Make space for a pause.", "A little focus. A little art. A fresh perspective."], art: ["A WINDOW INTO SOMETHING ELSE", "Find your quiet.", "A collection for wandering eyes and resting minds."], message: ["WORDS TO COME BACK TO", "Leave yourself a little kindness.", "A reminder from you, to you."], settings: ["AT YOUR OWN PACE", "Find your rhythm.", "A little structure. Plenty of room to breathe."] };
  ["eyebrow", "page-title", "page-description"].forEach((id, i) => $("#" + id).textContent = headings[view][i]);
  if (view === "art") renderGallery();
  if (view === "message" || view === "settings") fillEditors();
  if (view === "message") {
    clearPreset();
    renderPresets();
  }
}
async function saveSettings(patch, confirmation, expectedRevision = revision) {
  try {
    const saved = await send({ type: "settings", settings: patch, expectedRevision });
    if (currentView === "message") messageRevision = revision;
    if (currentView === "settings") settingsRevision = revision;
    renderArt();
    renderTimer();
    if (currentView === "art") renderGallery();
    toast(saved.warning || confirmation);
  } catch (error) {
    toast(error.message || "Your changes could not be saved.");
  }
}
async function command(action) {
  if (busy) return;
  busy = true;
  try {
    const saved = await send({ type: "command", command: action });
    renderArt();
    renderTimer();
    if (saved.warning) toast(saved.warning);
  } catch (error) {
    toast(error.message || "The timer could not be updated.");
  } finally {
    busy = false;
  }
}
function showBreak(preview) {
  previewing = preview;
  renderArt();
  $("#snooze").hidden = preview;
  $("#end-break").innerHTML = '<i data-lucide="arrow-right"></i>' + (preview ? "Back to timer" : "Back to focus");
  $("#break-countdown").textContent = preview ? "YOUR MOMENT OF PAUSE" : format(remaining(state)) + "  /  BREATHE A LITTLE";
  if (!$("#break-dialog").open) $("#break-dialog").showModal();
  icons();
}
function closeDialog() {
  $("#break-dialog").close();
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {
  });
}
async function dismiss(action = "finish") {
  if (previewing) {
    previewing = false;
    closeDialog();
    return;
  }
  await command(action);
}
document.querySelectorAll("[data-view],[data-go]").forEach((button) => button.addEventListener("click", () => navigate(button.dataset.view || button.dataset.go)));
$("#toggle-timer").addEventListener("click", () => command(state.running ? "pause" : "start"));
$("#reset-timer").addEventListener("click", () => command("reset"));
document.querySelectorAll("[data-mode]").forEach((button) => button.addEventListener("click", () => command(button.dataset.mode === "break" ? "break" : "reset")));
$("#preview").addEventListener("click", async () => {
  if (settings.fullscreen && document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen().catch(() => {
  });
  showBreak(true);
});
$("#close-break").addEventListener("click", () => dismiss());
$("#end-break").addEventListener("click", () => dismiss());
$("#snooze").addEventListener("click", () => dismiss("snooze"));
$("#break-dialog").addEventListener("cancel", (event) => {
  event.preventDefault();
  dismiss();
});
$("#message-input").addEventListener("input", updateMessagePreview);
$("#message-form").addEventListener("submit", (event) => {
  event.preventDefault();
  saveSettings({ message: $("#message-input").value }, "Your message is saved", messageRevision);
});
$("#settings-form").addEventListener("submit", (event) => {
  event.preventDefault();
  saveSettings({ focus: Number($("#focus-length").value), breakMinutes: Number($("#break-length").value), fullscreen: $("#fullscreen-setting").checked, autoResume: $("#auto-resume").checked }, state.running ? "Settings saved for your next session" : "Your rhythm is saved", settingsRevision);
});
document.querySelectorAll("[data-preset]").forEach((button) => button.addEventListener("click", () => {
  $("#focus-length").value = button.dataset.preset;
  $("#break-length").value = button.dataset.preset === "50" ? 10 : 5;
}));
$("#shuffle-art").addEventListener("change", () => saveSettings({ shuffle: $("#shuffle-art").checked }, "Art rotation updated"));
$("#art-upload").addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  const uploadRevision = revision;
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 10 * 1024 * 1024) {
    toast("Choose a JPG, PNG, or WebP under 10 MB.");
    event.target.value = "";
    return;
  }
  try {
    const bitmap = await createImageBitmap(file), scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fafbf8";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    await saveSettings({ customArt: canvas.toDataURL("image/jpeg", 0.85), customName: file.name.replace(/\.[^.]+$/, "").slice(0, 70), art: "custom" }, "Your artwork is ready", uploadRevision);
  } catch {
    toast("This image could not be opened. Try another file.");
  }
  event.target.value = "";
});
$("#remove-art").addEventListener("click", () => saveSettings({ customArt: null, customName: null, art: "lilies" }, "Uploaded artwork removed"));
var library = document.createElement("section");
library.className = "saved-messages";
library.innerHTML = '<h2>Saved messages</h2><p class="muted">Keep up to 30 reminders. Use copies one into your message draft.</p><div id="preset-list"></div><form id="preset-form"><label for="preset-title">Title</label><input id="preset-title" maxlength="80" required><label for="preset-message">Saved message text</label><textarea id="preset-message" maxlength="500" rows="3" required></textarea><div class="preset-actions"><button class="primary" id="preset-save" type="submit">Create saved message</button><button class="secondary" id="preset-cancel" type="button">Clear saved-message form</button></div><p id="preset-error" role="alert"></p></form>';
$("#message-view").append(library);
function clearPreset() {
  presetDirty = false;
  editingPresetId = null;
  presetRevision = revision;
  $("#preset-title").value = "";
  $("#preset-message").value = "";
  $("#preset-save").textContent = "Create saved message";
  $("#preset-error").textContent = "";
}
function renderPresets() {
  $("#preset-list").replaceChildren();
  for (const preset of presets) {
    const card = document.createElement("article");
    card.className = "preset-card";
    const heading = document.createElement("h3");
    heading.textContent = preset.title;
    const text = document.createElement("p");
    text.textContent = preset.message;
    const actions = document.createElement("div");
    actions.className = "preset-actions";
    const button = (label, handler) => {
      const node = document.createElement("button");
      node.type = "button";
      node.className = "secondary";
      node.textContent = label;
      node.addEventListener("click", handler);
      return node;
    };
    actions.append(button(`Use ${preset.title}`, () => {
      messageRevision = revision;
      $("#message-input").value = preset.message;
      updateMessagePreview();
      toast("Message copied into your draft. Save message to apply it.");
    }), button(`Edit ${preset.title}`, () => {
      editingPresetId = preset.id;
      presetDirty = true;
      presetRevision = revision;
      $("#preset-title").value = preset.title;
      $("#preset-message").value = preset.message;
      $("#preset-save").textContent = "Update saved message";
      $("#preset-error").textContent = "";
      $("#preset-title").focus();
    }), button(`Delete ${preset.title}`, async () => {
      if (!confirm(`Delete saved message "${preset.title}"? Your active reminder stays unchanged.`)) return;
      try {
        await send({ type: "preset", action: "delete", id: preset.id, expectedRevision: revision });
        if (editingPresetId === preset.id) clearPreset();
        renderPresets();
        toast("Saved message deleted.");
      } catch (error) {
        $("#preset-error").textContent = error.message;
      }
    }));
    card.append(heading, text, actions);
    $("#preset-list").append(card);
  }
}
$("#preset-cancel").addEventListener("click", clearPreset);
for (const id of ["preset-title", "preset-message"]) $("#" + id).addEventListener("input", () => {
  if (!presetDirty) {
    presetRevision = revision;
    presetDirty = true;
  }
});
$("#preset-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const preset = { id: editingPresetId || crypto.randomUUID(), title: $("#preset-title").value, message: $("#preset-message").value };
  try {
    await send({ type: "preset", action: editingPresetId ? "update" : "create", id: editingPresetId || void 0, preset, expectedRevision: presetRevision });
    clearPreset();
    renderPresets();
    toast("Saved message stored.");
  } catch (error) {
    $("#preset-error").textContent = error.message;
  }
});
var recovery = document.createElement("section");
recovery.className = "data-tools";
recovery.innerHTML = '<h2>Your local data</h2><p class="muted">Export settings, timer state and saved messages. The preview and extension use separate storage.</p><button class="secondary" id="export-data">Export local data</button><button class="secondary" id="reset-preview">Reset browser preview data</button>';
$("#settings-view").append(recovery);
$("#reset-preview").hidden = extension;
$("#export-data").addEventListener("click", async () => {
  try {
    const raw = extension ? JSON.stringify(await chrome.storage.local.get(["settings", "state", "revision", "presets"]), null, 2) : localStorage.getItem(key) || "{}";
    const url = URL.createObjectURL(new Blob([raw], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "interlude-local-data.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1e3);
  } catch (error) {
    toast("Export failed: " + error.message);
  }
});
$("#reset-preview").addEventListener("click", async () => {
  if (extension) return;
  const expected = localStorage.getItem(key);
  if (!confirm("Replace browser preview settings, timer and saved messages with defaults? Export first to keep a copy.")) return;
  try {
    await navigator.locks.request(key, async () => {
      if (localStorage.getItem(key) !== expected) throw new Error("Preview changed elsewhere. Review before resetting.");
      localStorage.setItem(key, JSON.stringify(normalize()));
    });
    location.reload();
  } catch (error) {
    toast("Reset failed: " + error.message);
  }
});
async function refresh() {
  if (busy) return;
  try {
    const loaded = await send();
    renderTimer();
    renderArt();
    renderPresets();
    if (loaded.warning) toast(loaded.warning);
  } catch {
  }
}
if (extension) chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && (changes.state || changes.settings)) refresh();
});
else window.addEventListener("storage", (event) => {
  if (event.key === key) refresh();
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) refresh();
});
async function initialize() {
  await send();
  fillEditors();
  clearPreset();
  renderPresets();
  renderArt();
  renderTimer();
  icons();
  $("#today").textContent = (/* @__PURE__ */ new Date()).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  $("#environment-label").textContent = extension ? "Chrome extension" : "Browser timer";
  if (breakWindow) {
    if (state.phase === "break") {
      document.body.classList.add("break-window");
      showBreak(false);
    } else location.replace("index.html");
  }
  setInterval(() => {
    if (!extension && state.running && remaining(state) <= 0) command("elapsed");
    else renderTimer();
  }, 250);
}
initialize().catch((error) => toast("Unable to load Interlude: " + error.message));
/*! Bundled license information:

lucide/dist/esm/createElement.js:
lucide/dist/esm/replaceElement.js:
lucide/dist/esm/defaultAttributes.js:
lucide/dist/esm/icons/alarm-clock.js:
lucide/dist/esm/icons/arrow-right.js:
lucide/dist/esm/icons/check.js:
lucide/dist/esm/icons/clock-3.js:
lucide/dist/esm/icons/coffee.js:
lucide/dist/esm/icons/expand.js:
lucide/dist/esm/icons/flower-2.js:
lucide/dist/esm/icons/hourglass.js:
lucide/dist/esm/icons/image.js:
lucide/dist/esm/icons/message-square.js:
lucide/dist/esm/icons/pause.js:
lucide/dist/esm/icons/pencil.js:
lucide/dist/esm/icons/play.js:
lucide/dist/esm/icons/rotate-ccw.js:
lucide/dist/esm/icons/shield-check.js:
lucide/dist/esm/icons/shuffle.js:
lucide/dist/esm/icons/sliders-horizontal.js:
lucide/dist/esm/icons/sprout.js:
lucide/dist/esm/icons/timer.js:
lucide/dist/esm/icons/trash-2.js:
lucide/dist/esm/icons/upload.js:
lucide/dist/esm/icons/x.js:
lucide/dist/esm/lucide.js:
  (**
   * @license lucide v0.468.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)
*/
