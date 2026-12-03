(function () {
  "use strict";

  const core = window.PinoutCore;
  const presetLibrary = window.PINOUT_PRESETS;
  if (!core || !presetLibrary) {
    document.body.innerHTML = "<p style='padding:2rem;font-family:monospace'>Pinout Studio failed to load its core scripts.</p>";
    return;
  }

  const STORAGE_KEY = "pinout-studio:v1";
  const DEFAULT_PRESET = "usb-c-16p";
  const els = {
    presetGrid: document.getElementById("presetGrid"),
    titleInput: document.getElementById("titleInput"),
    subtitleInput: document.getElementById("subtitleInput"),
    revisionInput: document.getElementById("revisionInput"),
    themeSelect: document.getElementById("themeSelect"),
    sizeSelect: document.getElementById("sizeSelect"),
    layoutSelect: document.getElementById("layoutSelect"),
    splitSelect: document.getElementById("splitSelect"),
    rightOrderSelect: document.getElementById("rightOrderSelect"),
    gridToggle: document.getElementById("gridToggle"),
    legendToggle: document.getElementById("legendToggle"),
    notesInput: document.getElementById("notesInput"),
    pinEditor: document.getElementById("pinEditor"),
    pinCountLabel: document.getElementById("pinCountLabel"),
    addPinButton: document.getElementById("addPinButton"),
    previewStage: document.getElementById("previewStage"),
    previewScroller: document.getElementById("previewScroller"),
    statusText: document.getElementById("statusText"),
    dimensionsLabel: document.getElementById("dimensionsLabel"),
    warningPill: document.getElementById("warningPill"),
    zoomValue: document.getElementById("zoomValue"),
    zoomOutButton: document.getElementById("zoomOutButton"),
    zoomInButton: document.getElementById("zoomInButton"),
    fitButton: document.getElementById("fitButton"),
    shareButton: document.getElementById("shareButton"),
    downloadSvgButton: document.getElementById("downloadSvgButton"),
    downloadPngButton: document.getElementById("downloadPngButton"),
    downloadJsonButton: document.getElementById("downloadJsonButton"),
    importJsonButton: document.getElementById("importJsonButton"),
    printButton: document.getElementById("printButton"),
    resetButton: document.getElementById("resetButton"),
    fileInput: document.getElementById("fileInput"),
    toast: document.getElementById("toast"),
    aboutButton: document.getElementById("aboutButton"),
    aboutDialog: document.getElementById("aboutDialog"),
    closeAboutButton: document.getElementById("closeAboutButton"),
  };

  let config = null;
  let activePresetId = null;
  let zoom = 1;
  let toastTimer = null;
  let saveTimer = null;

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function slugify(value) {
    return (
      String(value || "pinout-card")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 64) || "pinout-card"
    );
  }

  function readInitialConfig() {
    const params = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const shared = hashParams.get("d");
    if (shared) {
      const decoded = core.decodeShare(shared);
      if (decoded) return decoded;
      window.setTimeout(() => toast("That share link is not a valid Pinout Studio card.", true), 50);
    }

    const requestedPreset = params.get("preset");
    if (requestedPreset) {
      const preset = presetLibrary.getPreset(requestedPreset);
      activePresetId = preset.id;
      return core.normalizeConfig(preset.config);
    }

    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) return core.normalizeConfig(JSON.parse(stored));
    } catch (error) {
      // localStorage can be unavailable in strict file:// or private contexts.
    }

    activePresetId = DEFAULT_PRESET;
    return core.normalizeConfig(presetLibrary.getPreset(DEFAULT_PRESET).config);
  }

  function persist() {
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
      } catch (error) {
        // Autosave is a convenience, not a requirement.
      }
    }, 120);
  }

  function toast(message, isError) {
    els.toast.textContent = message;
    els.toast.classList.toggle("error", Boolean(isError));
    els.toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => els.toast.classList.remove("show"), 2600);
  }

  function renderPresets() {
    els.presetGrid.innerHTML = presetLibrary.presets
      .map((preset, index) => {
        const svg = core.renderSVG(preset.config, `thumb-${preset.id}-${index}`);
        return `
          <button class="preset-card${preset.id === activePresetId ? " active" : ""}" type="button" data-preset="${escapeHtml(preset.id)}">
            <span class="preset-thumb">${svg}</span>
            <span class="preset-copy">
              <b>${escapeHtml(preset.name)}</b>
              <small>${escapeHtml(preset.tagline)}</small>
            </span>
          </button>`;
      })
      .join("");
  }

  function markActivePreset(id) {
    activePresetId = id;
    for (const card of els.presetGrid.querySelectorAll(".preset-card")) {
      card.classList.toggle("active", card.dataset.preset === id);
    }
  }

  function syncForm() {
    els.titleInput.value = config.title;
    els.subtitleInput.value = config.subtitle;
    els.revisionInput.value = config.revision;
    els.themeSelect.value = config.theme;
    els.sizeSelect.value = config.size;
    els.layoutSelect.value = config.layout;
    els.splitSelect.value = config.splitMode;
    els.rightOrderSelect.value = config.rightOrder;
    els.gridToggle.checked = config.showGrid;
    els.legendToggle.checked = config.showLegend;
    els.notesInput.value = config.notes;
    renderEditor();
    renderPreview();
  }

  function typeOptions(selected) {
    return Object.entries(core.TYPES)
      .map(
        ([key, type]) =>
          `<option value="${escapeHtml(key)}"${key === selected ? " selected" : ""}>${escapeHtml(type.label)}</option>`
      )
      .join("");
  }

  function renderEditor() {
    els.pinCountLabel.textContent = String(config.pins.length);
    els.pinEditor.innerHTML = config.pins
      .map(
        (pin, index) => `
        <div class="pin-row" data-index="${index}">
          <div class="pin-main">
            <input class="pin-number" data-field="number" value="${escapeHtml(pin.number)}" aria-label="Pin ${index + 1} number">
            <input class="pin-label" data-field="label" value="${escapeHtml(pin.label)}" aria-label="Pin ${index + 1} label">
            <select class="pin-type" data-field="type" aria-label="Pin ${index + 1} type">${typeOptions(pin.type)}</select>
          </div>
          <div class="pin-toolbar">
            <input class="pin-note" data-field="note" value="${escapeHtml(pin.note)}" placeholder="Short note (optional)" aria-label="Pin ${index + 1} note">
            <div class="pin-actions">
              <button class="icon-button" data-action="up" type="button" title="Move up" aria-label="Move pin up">↑</button>
              <button class="icon-button" data-action="down" type="button" title="Move down" aria-label="Move pin down">↓</button>
              <button class="icon-button delete" data-action="delete" type="button" title="Delete pin" aria-label="Delete pin">×</button>
            </div>
          </div>
        </div>`
      )
      .join("");
  }

  function renderPreview() {
    const validation = core.validateConfig(config);
    els.previewStage.innerHTML = core.renderSVG(config, "preview");
    const size = core.SIZES[config.size];
    els.dimensionsLabel.textContent = `${size.label} / ${size.width} × ${size.height}`;
    els.statusText.textContent = validation.valid
      ? `${config.pins.length} pins · ${core.THEMES[config.theme].label}`
      : validation.errors[0];
    const problemCount = validation.errors.length + validation.warnings.length;
    els.warningPill.hidden = problemCount === 0;
    els.warningPill.textContent = validation.errors.length
      ? `${validation.errors.length} error${validation.errors.length === 1 ? "" : "s"}`
      : `${validation.warnings.length} check${validation.warnings.length === 1 ? "" : "s"}`;
    els.warningPill.title = [...validation.errors, ...validation.warnings].join("\n");
    document.title = `${config.title} — Pinout Studio`;
    applyZoom();
  }

  function applyZoom() {
    els.previewStage.style.width = `${Math.round(zoom * 100)}%`;
    els.zoomValue.textContent = `${Math.round(zoom * 100)}%`;
  }

  function setConfig(next, options) {
    config = core.normalizeConfig(next);
    if (!options || options.syncForm !== false) syncForm();
    if (options && options.presetId) markActivePreset(options.presetId);
    else if (options && options.keepPreset !== true) markActivePreset(null);
    persist();
  }

  function updateConfig(patch) {
    config = core.normalizeConfig({ ...config, ...patch });
    markActivePreset(null);
    renderPreview();
    persist();
  }

  function updatePin(index, field, value) {
    if (!config.pins[index]) return;
    const pins = config.pins.map((pin, pinIndex) =>
      pinIndex === index ? { ...pin, [field]: value } : pin
    );
    config = core.normalizeConfig({ ...config, pins });
    markActivePreset(null);
    renderPreview();
    persist();
  }

  function addPin() {
    if (config.pins.length >= core.MAX_PINS) {
      toast(`Maximum ${core.MAX_PINS} pins per card.`, true);
      return;
    }
    const numeric = config.pins
      .map((pin) => Number.parseInt(pin.number, 10))
      .filter((number) => Number.isFinite(number));
    const nextNumber = String((numeric.length ? Math.max(...numeric) : 0) + 1);
    config = core.normalizeConfig({
      ...config,
      pins: [
        ...config.pins,
        { number: nextNumber, label: "NEW PIN", type: "gpio", note: "" },
      ],
    });
    markActivePreset(null);
    renderEditor();
    renderPreview();
    persist();
    window.requestAnimationFrame(() => {
      const last = els.pinEditor.lastElementChild;
      if (last) {
        last.scrollIntoView({ behavior: "smooth", block: "nearest" });
        const input = last.querySelector(".pin-label");
        if (input) input.select();
      }
    });
  }

  function movePin(index, direction) {
    const target = index + direction;
    if (target < 0 || target >= config.pins.length) return;
    const pins = [...config.pins];
    [pins[index], pins[target]] = [pins[target], pins[index]];
    config = core.normalizeConfig({ ...config, pins });
    markActivePreset(null);
    renderEditor();
    renderPreview();
    persist();
  }

  function deletePin(index) {
    if (config.pins.length <= 1) {
      toast("A card needs at least one pin.", true);
      return;
    }
    const pins = config.pins.filter((_, pinIndex) => pinIndex !== index);
    config = core.normalizeConfig({ ...config, pins });
    markActivePreset(null);
    renderEditor();
    renderPreview();
    persist();
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function downloadSvg() {
    const svg = core.renderSVG(config, "export");
    downloadBlob(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }), `${slugify(config.title)}.svg`);
    toast("SVG exported.");
  }

  async function downloadPng() {
    const size = core.SIZES[config.size];
    const scale = 2;
    const svg = core.renderSVG(config, "export");
    const svgUrl = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
    try {
      const image = new Image();
      await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = () => reject(new Error("Could not rasterize the SVG."));
        image.src = svgUrl;
      });
      const canvas = document.createElement("canvas");
      canvas.width = size.width * scale;
      canvas.height = size.height * scale;
      const context = canvas.getContext("2d");
      context.fillStyle = core.THEMES[config.theme].bg;
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const png = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!png) throw new Error("PNG export failed.");
      downloadBlob(png, `${slugify(config.title)}@2x.png`);
      toast("PNG exported at 2×.");
    } catch (error) {
      toast(error.message || "PNG export failed.", true);
    } finally {
      URL.revokeObjectURL(svgUrl);
    }
  }

  function downloadJson() {
    downloadBlob(
      new Blob([JSON.stringify(config, null, 2)], { type: "application/json;charset=utf-8" }),
      `${slugify(config.title)}.json`
    );
    toast("JSON saved.");
  }

  async function copyShareLink() {
    const url = new URL(window.location.href);
    url.searchParams.delete("preset");
    url.hash = `d=${core.encodeShare(config)}`;
    const text = url.toString();
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const area = document.createElement("textarea");
        area.value = text;
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        area.remove();
      }
      toast("Share link copied. No upload happened.");
    } catch (error) {
      toast("Could not copy the link. Use Save JSON instead.", true);
    }
  }

  async function importJson(file) {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const validation = core.validateConfig(parsed);
      if (!validation.valid) {
        toast(validation.errors[0] || "That JSON is not a valid card.", true);
        return;
      }
      setConfig(parsed);
      toast(`Imported ${file.name}.`);
    } catch (error) {
      toast("Could not parse that JSON file.", true);
    }
  }

  function fitPreview() {
    zoom = 1;
    applyZoom();
    els.previewScroller.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  }

  function resetCard() {
    if (!window.confirm("Reset this card to the USB-C preset? Current unsaved edits will be replaced.")) return;
    const preset = presetLibrary.getPreset(DEFAULT_PRESET);
    setConfig(preset.config, { presetId: preset.id });
    toast("Card reset.");
  }

  function bindEvents() {
    const textBindings = [
      [els.titleInput, "title"],
      [els.subtitleInput, "subtitle"],
      [els.revisionInput, "revision"],
      [els.notesInput, "notes"],
    ];
    for (const [element, field] of textBindings) {
      element.addEventListener("input", () => {
        updateConfig({ [field]: element.value });
      });
    }
    const selectBindings = [
      [els.themeSelect, "theme"],
      [els.sizeSelect, "size"],
      [els.layoutSelect, "layout"],
      [els.splitSelect, "splitMode"],
      [els.rightOrderSelect, "rightOrder"],
    ];
    for (const [element, field] of selectBindings) {
      element.addEventListener("change", () => {
        updateConfig({ [field]: element.value });
      });
    }
    els.gridToggle.addEventListener("change", () => updateConfig({ showGrid: els.gridToggle.checked }));
    els.legendToggle.addEventListener("change", () => updateConfig({ showLegend: els.legendToggle.checked }));

    els.presetGrid.addEventListener("click", (event) => {
      const card = event.target.closest(".preset-card");
      if (!card) return;
      const preset = presetLibrary.getPreset(card.dataset.preset);
      setConfig(preset.config, { presetId: preset.id });
      toast(`${preset.name} loaded.`);
    });

    els.pinEditor.addEventListener("input", (event) => {
      const row = event.target.closest(".pin-row");
      const field = event.target.dataset.field;
      if (!row || !field) return;
      updatePin(Number(row.dataset.index), field, event.target.value);
    });
    els.pinEditor.addEventListener("change", (event) => {
      const row = event.target.closest(".pin-row");
      const field = event.target.dataset.field;
      if (!row || !field) return;
      updatePin(Number(row.dataset.index), field, event.target.value);
    });
    els.pinEditor.addEventListener("click", (event) => {
      const button = event.target.closest("[data-action]");
      if (!button) return;
      const row = button.closest(".pin-row");
      if (!row) return;
      const index = Number(row.dataset.index);
      if (button.dataset.action === "up") movePin(index, -1);
      if (button.dataset.action === "down") movePin(index, 1);
      if (button.dataset.action === "delete") deletePin(index);
    });

    els.addPinButton.addEventListener("click", addPin);
    els.downloadSvgButton.addEventListener("click", downloadSvg);
    els.downloadPngButton.addEventListener("click", downloadPng);
    els.downloadJsonButton.addEventListener("click", downloadJson);
    els.importJsonButton.addEventListener("click", () => els.fileInput.click());
    els.fileInput.addEventListener("change", () => {
      const file = els.fileInput.files && els.fileInput.files[0];
      if (file) importJson(file);
      els.fileInput.value = "";
    });
    els.printButton.addEventListener("click", () => window.print());
    els.shareButton.addEventListener("click", copyShareLink);
    els.resetButton.addEventListener("click", resetCard);
    els.zoomOutButton.addEventListener("click", () => {
      zoom = Math.max(0.5, Math.round((zoom - 0.1) * 10) / 10);
      applyZoom();
    });
    els.zoomInButton.addEventListener("click", () => {
      zoom = Math.min(2, Math.round((zoom + 0.1) * 10) / 10);
      applyZoom();
    });
    els.fitButton.addEventListener("click", fitPreview);

    els.aboutButton.addEventListener("click", () => els.aboutDialog.showModal());
    els.closeAboutButton.addEventListener("click", () => els.aboutDialog.close());
    els.aboutDialog.addEventListener("click", (event) => {
      if (event.target === els.aboutDialog) els.aboutDialog.close();
    });

    window.addEventListener("keydown", (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        downloadJson();
      }
    });
    window.addEventListener("hashchange", () => {
      const hash = new URLSearchParams(window.location.hash.replace(/^#/, "")).get("d");
      if (!hash) return;
      const decoded = core.decodeShare(hash);
      if (decoded) {
        setConfig(decoded);
        toast("Shared card loaded.");
      }
    });
  }

  config = readInitialConfig();
  renderPresets();
  syncForm();
  bindEvents();
  window.PinoutStudio = {
    getConfig: () => JSON.parse(JSON.stringify(config)),
    renderSVG: () => core.renderSVG(config, "debug"),
  };
})();

