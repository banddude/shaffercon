"use client";
import {
  decode,
  gigs,
  isActivity,
  key
} from "./chunk-Y2ZFL3LI.js";
import "./chunk-ZSNRDUFJ.js";
import "./chunk-P75GN5BC.js";
import {
  load,
  ranks
} from "./chunk-OIKHIKJ5.js";
import "./chunk-FXOGKCAM.js";
import "./chunk-P4CBWHVE.js";
import {
  A,
  Cloud,
  Copy,
  Download,
  FolderOpen,
  Save,
  Share,
  Upload,
  X,
  d,
  k,
  u,
  y
} from "./chunk-42Y3YSY5.js";

// app/games/day-shift/saveDesk.module.css
var saveDesk_default = { "desk": "saveDesk-desk", "heading": "saveDesk-heading", "buttons": "saveDesk-buttons", "block": "saveDesk-block", "gold": "saveDesk-gold", "code": "saveDesk-code", "status": "saveDesk-status", "small": "saveDesk-small" };

// app/games/day-shift/SaveDesk.tsx
var endpoint = "https://shaffercon-day-shift-saves.mikejshaffer.workers.dev/api/save";
var alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
var slot = key + "-cloud-v2";
var backup = key + "-undo";
var display = (v) => v.match(/.{1,4}/g)?.join("-") || "";
var valid = (v) => /^[A-HJ-NP-Z2-9]{26}$/.test(v);
var create = () => Array.from(crypto.getRandomValues(new Uint8Array(26)), (n) => alphabet[n % 32]).join("");
var normalize = (v) => v.replace(/[\s-]/g, "").toUpperCase();
var read = (name) => {
  try {
    return localStorage.getItem(name);
  } catch {
    return null;
  }
};
function savedLink() {
  if (!endpoint) return null;
  try {
    const link = JSON.parse(read(slot) || "null");
    return link && valid(link.code) && Number.isSafeInteger(link.revision) && link.revision > 0 ? link : null;
  } catch {
    return null;
  }
}
function saveFile(raw) {
  const stamp = (/* @__PURE__ */ new Date()).toISOString().slice(0, 19).replace(/:/g, "-");
  return new File([raw], "Day-Shift-LA-" + stamp + ".json", { type: "application/json" });
}
function describe(raw) {
  const data = decode(raw);
  if (!data) throw new Error("This isn\u2019t a Day Shift save.");
  const log = JSON.parse(raw)?.dispatch;
  const id = log?.activeGig || data.current;
  const task = log?.activeGig ? log.activities?.[id] : data.mini[data.current];
  let playing = log?.jam ? log.jam.practice ? "Free skate" : "Street skate" : log?.rally ? "Van rally" : log?.onCall ? "Trouble Call" : log?.onLab ? "Field Lab" : "";
  if (isActivity(id) && task?.activity === id) {
    playing = gigs[id].title;
    try {
      const step = JSON.parse(task.text);
      if (id === "tacos" && Array.isArray(step.eaten) && step.eaten.length === 3 && step.eaten.every(Number.isInteger)) playing += " \xB7 " + step.eaten.reduce((a, b) => a + b, 0) + "/7";
      const round = id === "shop" ? step.done?.length : id === "lake" ? step.wave : id === "downtown" ? step.stage : null;
      if ([0, 1, 2].includes(round)) playing += " \xB7 Round " + (round + 1) + "/3";
    } catch {
    }
  }
  const shop = load(JSON.stringify(JSON.parse(raw)?.company ?? null));
  return (playing ? playing + " \xB7 " : "") + (shop ? "Day " + shop.day + " \xB7 " + ranks[shop.rank].name + " \xB7 " : "") + data.completed.length + "/11 city stops \xB7 $" + data.money + " \xB7 " + data.photos.length + " stamps";
}
async function request(action, code, revision = 0, raw) {
  if (!endpoint) throw new Error("Use a save file instead.");
  const timeout = new AbortController(), timer = setTimeout(() => timeout.abort(), 18e3);
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "omit",
      cache: "no-store",
      redirect: "error",
      referrerPolicy: "no-referrer",
      signal: timeout.signal,
      body: JSON.stringify({ action, code, revision, snapshot: raw ? JSON.parse(raw) : void 0 })
    });
    if (res.status === 429) throw new Error("Too many requests. Wait a minute, then try again.");
    if (res.status === 409) throw new Error("The online copy changed. Check it before continuing. Your local game is safe.");
    if (res.status === 404) throw new Error("No save found. Check your code or try a backup file.");
    if (!res.ok) throw new Error("Couldn\u2019t reach the save desk. Try again or use a file.");
    const result = await res.json();
    if (!Number.isSafeInteger(result.revision) || !Number.isFinite(result.modified)) throw new Error("Unexpected response. Please try again.");
    return result;
  } finally {
    clearTimeout(timer);
  }
}
function SaveDesk({ game, close }) {
  const dialog = A(null), file = A(null);
  const [link, setLink] = d(savedLink);
  const [input, setInput] = d(""), [busy, setBusy] = d(false), [note, setNote] = d("");
  const [preview, setPreview] = d(null), [deleting, setDeleting] = d(false);
  const [reveal, setReveal] = d(false);
  const shared = read(key), undo = read(backup);
  let raw = shared;
  if (!game.saving) {
    try {
      const pending = sessionStorage.getItem(key);
      if (pending && decode(pending)) {
        const { prior, ...snapshot } = JSON.parse(pending);
        if (!shared || prior === shared) raw = JSON.stringify(snapshot);
      }
    } catch {
    }
  }
  const local = !!decode(raw) && (game.saving || raw !== shared) && !game.stale;
  const [canShare, setCanShare] = d(false);
  y(() => {
    try {
      setCanShare(!!navigator.share && !!navigator.canShare?.({ files: [saveFile("{}")] }));
    } catch {
      setCanShare(false);
    }
  }, []);
  y(() => {
    const el = dialog.current;
    el.showModal();
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      el.close();
      document.body.style.overflow = before;
    };
  }, []);
  function remember(next) {
    if (!endpoint) return;
    if (next) localStorage.setItem(slot, JSON.stringify(next));
    else localStorage.removeItem(slot);
    setLink(next);
    setReveal(!!next);
  }
  async function run(work) {
    if (busy) return;
    setNote("");
    setBusy(true);
    try {
      await work();
    } catch (err) {
      setNote(err instanceof Error && err.name === "Error" ? err.message : endpoint ? "Couldn\u2019t finish. Check your connection and browser storage, then try again." : "Couldn\u2019t finish. Check your file and available browser storage.");
    } finally {
      setBusy(false);
    }
  }
  function store() {
    void run(async () => {
      if (!raw || !local || game.newer()) throw new Error("Reopen your latest local game first.");
      const code = link?.code || create();
      const { revision, modified } = await request("put", code, link?.revision, raw);
      setLink({ code, revision, modified });
      setReveal(true);
      remember({ code, revision, modified });
      setNote("Saved online. Keep the code private. Update again before switching devices.");
    });
  }
  function lookup(code) {
    void run(async () => {
      if (!valid(code)) throw new Error("Enter all 26 letters and numbers in your code.");
      const { snapshot, revision, modified } = await request("get", code);
      const text = JSON.stringify(snapshot);
      setPreview({ raw: text, link: { code, revision, modified }, summary: describe(text) });
    });
  }
  function restore() {
    void run(async () => {
      if (!preview) return;
      if (game.newer() || read(key) !== shared) throw new Error("Another tab has progressed. Reopen your latest game first.");
      if (raw && raw !== preview.raw && decode(raw)) localStorage.setItem(backup, raw);
      localStorage.setItem(key, preview.raw);
      game.stale = true;
      try {
        sessionStorage.removeItem(key);
      } catch {
      }
      try {
        remember(preview.link);
      } catch {
        try {
          localStorage.removeItem(slot);
        } catch {
        }
      }
      window.location.reload();
    });
  }
  function exportFile(share) {
    void run(async () => {
      if (!local || !raw || game.newer()) throw new Error("Reopen your latest local game first.");
      const data = saveFile(raw);
      if (share) {
        try {
          await navigator.share({ files: [data] });
        } catch (err) {
          if (err instanceof Error && err.name === "AbortError") return;
          throw new Error("Sharing is unavailable. Choose Save file instead.");
        }
        return;
      }
      const a = document.createElement("a");
      a.href = URL.createObjectURL(data);
      a.download = data.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
      setNote("Look for " + data.name + " in your downloads or save it to Files.");
    });
  }
  return /* @__PURE__ */ u("dialog", { className: saveDesk_default.desk, ref: dialog, "aria-labelledby": "save-title", onCancel: (e) => {
    e.preventDefault();
    if (!busy) close();
  }, children: [
    /* @__PURE__ */ u("div", { className: saveDesk_default.heading, children: [
      /* @__PURE__ */ u("span", { children: [
        endpoint ? /* @__PURE__ */ u(Cloud, { size: 18 }) : /* @__PURE__ */ u(Save, { size: 18 }),
        " Day Shift LA"
      ] }),
      /* @__PURE__ */ u("button", { type: "button", disabled: busy, "aria-label": "Close saves", onClick: close, children: /* @__PURE__ */ u(X, { size: 20 }) })
    ] }),
    /* @__PURE__ */ u("h2", { id: "save-title", children: "Game saves" }),
    /* @__PURE__ */ u("p", { children: local && raw ? "On this device \xB7 " + describe(raw) : "Start a shift here or bring one over from another device." }),
    /* @__PURE__ */ u("fieldset", { disabled: busy, children: preview ? /* @__PURE__ */ u("div", { className: saveDesk_default.block, children: [
      /* @__PURE__ */ u("strong", { children: preview.link ? "Online save \xB7 " + new Date(preview.link.modified).toLocaleString() : "Saved game" }),
      /* @__PURE__ */ u("p", { children: preview.summary }),
      /* @__PURE__ */ u("p", { children: local ? "Replace the game on this device? Your previous progress will be available under Undo last load." : "Load this game on this device?" }),
      link && link.code !== preview.link?.code && /* @__PURE__ */ u("p", { children: "Keep your current code before switching. This will disconnect it here." }),
      /* @__PURE__ */ u("div", { className: saveDesk_default.buttons, children: [
        /* @__PURE__ */ u("button", { className: saveDesk_default.gold, onClick: restore, children: "Load this game" }),
        /* @__PURE__ */ u("button", { onClick: () => {
          setPreview(null);
          setNote("");
        }, children: "Cancel" })
      ] })
    ] }) : deleting && link ? /* @__PURE__ */ u("div", { className: saveDesk_default.block, children: [
      /* @__PURE__ */ u("strong", { children: "Delete the online save?" }),
      /* @__PURE__ */ u("p", { children: "The code will stop working everywhere. Your local game stays here." }),
      /* @__PURE__ */ u("div", { className: saveDesk_default.buttons, children: [
        /* @__PURE__ */ u("button", { onClick: () => setDeleting(false), children: "Cancel" }),
        /* @__PURE__ */ u("button", { onClick: () => void run(async () => {
          await request("remove", link.code, link.revision);
          remember(null);
          setInput("");
          setDeleting(false);
          setNote("Online copy deleted.");
        }), children: "Delete for good" })
      ] })
    ] }) : /* @__PURE__ */ u(k, { children: [
      endpoint && /* @__PURE__ */ u(k, { children: [
        (local || link) && /* @__PURE__ */ u("div", { className: saveDesk_default.block, children: [
          link ? /* @__PURE__ */ u(k, { children: [
            /* @__PURE__ */ u("strong", { children: [
              "Online \xB7 ",
              new Date(link.modified).toLocaleString()
            ] }),
            reveal && /* @__PURE__ */ u("code", { className: saveDesk_default.code, children: display(link.code) }),
            /* @__PURE__ */ u("div", { className: saveDesk_default.buttons, children: [
              /* @__PURE__ */ u("button", { onClick: () => setReveal(!reveal), children: reveal ? "Hide code" : "Show code" }),
              /* @__PURE__ */ u("button", { onClick: () => void run(async () => {
                setReveal(true);
                try {
                  await navigator.clipboard.writeText(display(link.code));
                  setNote("Private code copied.");
                } catch {
                  setNote("Select the code above to copy it.");
                }
              }), children: [
                /* @__PURE__ */ u(Copy, { size: 16 }),
                " Copy code"
              ] })
            ] })
          ] }) : /* @__PURE__ */ u("strong", { children: "Take your shift with you" }),
          /* @__PURE__ */ u("p", { children: "Autosaves stay on this device. Save online before switching. Anyone with the code can load, change or delete the online copy. Lost codes can\u2019t be recovered." }),
          /* @__PURE__ */ u("div", { className: saveDesk_default.buttons, children: [
            local && /* @__PURE__ */ u("button", { className: saveDesk_default.gold, onClick: store, children: [
              /* @__PURE__ */ u(Upload, { size: 16 }),
              link ? "Update online" : "Save online"
            ] }),
            link && /* @__PURE__ */ u("button", { onClick: () => lookup(link.code), children: "Check online save" })
          ] }),
          link && /* @__PURE__ */ u("details", { children: [
            /* @__PURE__ */ u("summary", { children: "Manage code" }),
            /* @__PURE__ */ u("p", { children: "Keep a copy first. Forgetting a code removes it from this browser only." }),
            /* @__PURE__ */ u("div", { className: saveDesk_default.buttons, children: [
              /* @__PURE__ */ u("button", { onClick: () => void run(async () => {
                remember(null);
                setNote("Code forgotten here.");
              }), children: "Forget code" }),
              /* @__PURE__ */ u("button", { onClick: () => {
                setNote("");
                setDeleting(true);
              }, children: "Delete online save" })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ u("form", { className: saveDesk_default.block, onSubmit: (e) => {
          e.preventDefault();
          lookup(normalize(input));
        }, children: [
          /* @__PURE__ */ u("label", { htmlFor: "private-code", children: "Load with a private code" }),
          /* @__PURE__ */ u("input", { id: "private-code", value: input, maxLength: 54, autoComplete: "off", autoCapitalize: "characters", autoCorrect: "off", spellCheck: false, placeholder: "Paste or enter code", onChange: (e) => setInput(e.target.value) }),
          /* @__PURE__ */ u("button", { type: "submit", children: "Find save" })
        ] })
      ] }),
      /* @__PURE__ */ u("div", { className: saveDesk_default.block, children: [
        /* @__PURE__ */ u("strong", { children: local ? "Take your shift to another device" : "Load a save file" }),
        /* @__PURE__ */ u("p", { children: local ? "Autosaves stay in this browser. Send the .json file to your other device, then choose Open file there." : "Choose a Day Shift LA .json file to preview your progress before loading it." }),
        /* @__PURE__ */ u("div", { className: saveDesk_default.buttons, children: [
          local && canShare && /* @__PURE__ */ u("button", { className: saveDesk_default.gold, onClick: () => exportFile(true), children: [
            /* @__PURE__ */ u(Share, { size: 16 }),
            " Share file"
          ] }),
          local && /* @__PURE__ */ u("button", { className: canShare ? void 0 : saveDesk_default.gold, onClick: () => exportFile(false), children: [
            /* @__PURE__ */ u(Download, { size: 16 }),
            " Save file"
          ] }),
          /* @__PURE__ */ u("button", { className: local ? void 0 : saveDesk_default.gold, onClick: () => file.current?.click(), children: [
            /* @__PURE__ */ u(FolderOpen, { size: 16 }),
            " Open file"
          ] }),
          /* @__PURE__ */ u("input", { type: "file", accept: ".json,application/json", hidden: true, ref: file, onChange: (e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (!f) return;
            void run(async () => {
              if (f.size > 65536) throw new Error("Choose a Day Shift save file.");
              const text = await f.text();
              setPreview({ raw: text, link: null, summary: describe(text) });
            });
          } }),
          undo && decode(undo) && /* @__PURE__ */ u("button", { onClick: () => setPreview({ raw: undo, link: null, summary: describe(undo) }), children: "Undo last load" })
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ u("div", { role: "status", className: saveDesk_default.status, children: busy ? "Working\u2026" : note }),
    endpoint && /* @__PURE__ */ u("p", { className: saveDesk_default.small, children: "Online saves store game progress and a timestamp under your private code. No email required. On a shared device, forget your code when you\u2019re done." })
  ] });
}
export {
  SaveDesk as default
};
