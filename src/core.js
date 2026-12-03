(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.PinoutCore = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const TYPES = {
    power: { label: "Power", short: "PWR", color: "#f05a28" },
    ground: { label: "Ground", short: "GND", color: "#1b1b18" },
    gpio: { label: "GPIO", short: "IO", color: "#2e5bff" },
    analog: { label: "Analog", short: "ADC", color: "#8657e8" },
    i2c: { label: "I²C", short: "I2C", color: "#008f7a" },
    spi: { label: "SPI", short: "SPI", color: "#b47800" },
    uart: { label: "UART", short: "UART", color: "#cf3f75" },
    usb: { label: "USB", short: "USB", color: "#5d6cf0" },
    control: { label: "Control", short: "CTRL", color: "#6d6a60" },
    nc: { label: "No connect", short: "NC", color: "#a8a294" },
    special: { label: "Special", short: "SYS", color: "#a06a00" },
  };

  const THEMES = {
    paper: {
      label: "Paper / Riso",
      bg: "#f2eee3",
      panel: "#fffdf7",
      ink: "#131714",
      muted: "#6f6b60",
      faint: "#a9a294",
      grid: "#d8d0be",
      accent: "#ef5b2a",
      accent2: "#2e5bff",
      mark: "#ef5b2a",
      dark: false,
    },
    blueprint: {
      label: "Blueprint",
      bg: "#0a1b34",
      panel: "#102846",
      ink: "#ecf5ff",
      muted: "#8caac9",
      faint: "#557597",
      grid: "#1c3c61",
      accent: "#58e6d9",
      accent2: "#ffc857",
      mark: "#58e6d9",
      dark: true,
    },
    terminal: {
      label: "Terminal",
      bg: "#07110f",
      panel: "#0c1c18",
      ink: "#e8f2e9",
      muted: "#7e9b91",
      faint: "#4e6b62",
      grid: "#1a3a32",
      accent: "#b7ff4a",
      accent2: "#58e6d9",
      mark: "#b7ff4a",
      dark: true,
    },
  };

  const SIZES = {
    a4: { label: "A4 landscape", width: 1754, height: 1240 },
    a5: { label: "A5 landscape", width: 1240, height: 874 },
    a3: { label: "A3 landscape", width: 2480, height: 1754 },
  };

  const DEFAULT_CONFIG = {
    title: "ESP32-S3 Dev Board",
    subtitle: "Dual-row header / 3.3 V logic",
    revision: "A",
    notes: "Verify pin 1 and supply voltage against the exact board revision before wiring.",
    theme: "paper",
    size: "a4",
    layout: "auto",
    splitMode: "half",
    rightOrder: "bottom-up",
    showGrid: true,
    showLegend: true,
    pins: [
      { number: "1", label: "3V3", type: "power", note: "Regulated output" },
      { number: "2", label: "GND", type: "ground", note: "" },
      { number: "3", label: "GPIO4", type: "gpio", note: "Strapping pin" },
      { number: "4", label: "GPIO5", type: "gpio", note: "I²C SDA" },
      { number: "5", label: "GPIO6", type: "gpio", note: "I²C SCL" },
      { number: "6", label: "GND", type: "ground", note: "" },
      { number: "7", label: "GPIO7", type: "gpio", note: "UART RX" },
      { number: "8", label: "GPIO8", type: "gpio", note: "UART TX" },
    ],
  };

  const MAX_PINS = 60;

  function escapeXml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  function cleanText(value, maxLength) {
    const text = String(value == null ? "" : value)
      .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "")
      .replace(/\s+/g, " ")
      .trim();
    if (text.length <= maxLength) return text;
    return text.slice(0, Math.max(1, maxLength - 1)).trimEnd() + "…";
  }

  function normalizeConfig(input) {
    const source = input && typeof input === "object" ? input : {};
    const pins = Array.isArray(source.pins) ? source.pins : DEFAULT_CONFIG.pins;
    return {
      title: cleanText(source.title || DEFAULT_CONFIG.title, 90),
      subtitle: cleanText(source.subtitle != null ? source.subtitle : DEFAULT_CONFIG.subtitle, 130),
      revision: cleanText(source.revision != null ? source.revision : DEFAULT_CONFIG.revision, 12),
      notes: cleanText(source.notes || "", 220),
      theme: THEMES[source.theme] ? source.theme : DEFAULT_CONFIG.theme,
      size: SIZES[source.size] ? source.size : DEFAULT_CONFIG.size,
      layout: ["auto", "dual", "single"].includes(source.layout)
        ? source.layout
        : DEFAULT_CONFIG.layout,
      splitMode: ["half", "odd-even"].includes(source.splitMode)
        ? source.splitMode
        : DEFAULT_CONFIG.splitMode,
      rightOrder: ["bottom-up", "top-down"].includes(source.rightOrder)
        ? source.rightOrder
        : DEFAULT_CONFIG.rightOrder,
      showGrid: source.showGrid !== false,
      showLegend: source.showLegend !== false,
      pins: pins.slice(0, MAX_PINS).map((pin, index) => ({
        number: cleanText(pin && pin.number != null ? pin.number : index + 1, 12),
        label: cleanText(pin && pin.label ? pin.label : "UNLABELED", 42),
        type: TYPES[pin && pin.type] ? pin.type : "gpio",
        note: cleanText(pin && pin.note ? pin.note : "", 76),
      })),
    };
  }

  function validateConfig(config) {
    const normalized = normalizeConfig(config);
    const errors = [];
    const warnings = [];
    if (!normalized.pins.length) errors.push("Add at least one pin.");
    if (normalized.pins.length > MAX_PINS) {
      errors.push(`Keep the card at ${MAX_PINS} pins or fewer.`);
    }
    const seen = new Map();
    normalized.pins.forEach((pin, index) => {
      if (!pin.number) warnings.push(`Pin ${index + 1} has no number.`);
      if (pin.number && seen.has(pin.number)) {
        warnings.push(`Pin number ${pin.number} appears more than once.`);
      }
      seen.set(pin.number, true);
      if (!pin.label || pin.label === "UNLABELED") {
        warnings.push(`Pin ${pin.number || index + 1} has no label.`);
      }
    });
    if (normalized.layout === "single" && normalized.pins.length > 24) {
      warnings.push("Single-column cards get very dense above 24 pins.");
    }
    return { valid: errors.length === 0, errors, warnings, config: normalized };
  }

  function layoutPins(config) {
    const normalized = normalizeConfig(config);
    const pins = normalized.pins;
    const mode =
      normalized.layout === "auto"
        ? pins.length > 8
          ? "dual"
          : "single"
        : normalized.layout;
    if (mode === "single") {
      return { mode: "single", left: pins, right: [], rows: pins.length };
    }
    const left =
      normalized.splitMode === "odd-even"
        ? pins.filter((_, index) => index % 2 === 0)
        : pins.slice(0, Math.ceil(pins.length / 2));
    const logicalRight =
      normalized.splitMode === "odd-even"
        ? pins.filter((_, index) => index % 2 === 1)
        : pins.slice(Math.ceil(pins.length / 2));
    const right = normalized.rightOrder === "bottom-up" ? [...logicalRight].reverse() : logicalRight;
    return {
      mode: "dual",
      left,
      right,
      logicalRight,
      rows: Math.max(left.length, right.length),
    };
  }

  function fitTitleSize(title, width, scale) {
    const chars = Math.max(1, title.length);
    const available = width - 340 * scale;
    const byWidth = available / (chars * 0.57);
    return Math.max(44 * scale, Math.min(92 * scale, byWidth));
  }

  function wrapText(text, maxChars, maxLines) {
    const words = String(text || "").split(/\s+/).filter(Boolean);
    const lines = [];
    let current = "";
    for (const word of words) {
      const next = current ? `${current} ${word}` : word;
      if (next.length <= maxChars || !current) {
        current = next;
      } else {
        lines.push(current);
        current = word;
        if (lines.length === maxLines - 1) break;
      }
    }
    if (current && lines.length < maxLines) lines.push(current);
    if (!lines.length) return [];
    if (lines.length === maxLines) {
      const consumed = lines.join(" ").length;
      if (consumed < String(text || "").length) {
        lines[lines.length - 1] = lines[lines.length - 1].replace(/[.,;:]?$/, "…");
      }
    }
    return lines;
  }

  function textNode(x, y, value, options) {
    const opts = options || {};
    const attrs = [
      `x="${x.toFixed(2)}"`,
      `y="${y.toFixed(2)}"`,
      `fill="${opts.fill || "currentColor"}"`,
      `font-size="${(opts.size || 16).toFixed(2)}"`,
      `font-weight="${opts.weight || 400}"`,
      `text-anchor="${opts.anchor || "start"}"`,
      opts.letterSpacing ? `letter-spacing="${opts.letterSpacing}"` : "",
      opts.opacity != null ? `opacity="${opts.opacity}"` : "",
      opts.transform ? `transform="${opts.transform}"` : "",
      `class="${opts.className || "mono"}"`,
    ]
      .filter(Boolean)
      .join(" ");
    return `<text ${attrs}>${escapeXml(value)}</text>`;
  }

  function renderPinRow(pin, options) {
    const {
      x,
      y,
      width,
      rowHeight,
      side,
      scale,
      theme,
      index,
      total,
    } = options;
    const type = TYPES[pin.type] || TYPES.gpio;
    const inner = 16 * scale;
    const numberWidth = 62 * scale;
    const numberHeight = Math.min(40 * scale, rowHeight * 0.64);
    const numberX = side === "left" ? x + inner : x + width - inner - numberWidth;
    const contentX = side === "left" ? numberX + numberWidth + 14 * scale : x + inner;
    const contentWidth = width - inner * 2 - numberWidth - 14 * scale;
    const align = side === "left" ? "start" : "end";
    const anchorX = side === "left" ? contentX : contentX + contentWidth;
    const labelSize = Math.max(11 * scale, Math.min(27 * scale, rowHeight * 0.45));
    const noteSize = Math.max(7 * scale, Math.min(12 * scale, rowHeight * 0.22));
    const numberSize = Math.max(9 * scale, Math.min(20 * scale, rowHeight * 0.4));
    const labelY = rowHeight > 30 * scale ? y + rowHeight * 0.45 : y + rowHeight * 0.57;
    const noteY = y + rowHeight * 0.78;
    const label = cleanText(pin.label, 34);
    const note = cleanText(pin.note, 48);
    const numberY = y + rowHeight / 2 + numberSize * 0.36;
    const dots =
      side === "left"
        ? `<circle cx="${x + 6 * scale}" cy="${y + rowHeight / 2}" r="${3 * scale}" fill="${type.color}"/>`
        : `<circle cx="${x + width - 6 * scale}" cy="${y + rowHeight / 2}" r="${3 * scale}" fill="${type.color}"/>`;
    const typeX = side === "left" ? x + width - inner : x + inner;
    const typeAnchor = side === "left" ? "end" : "start";

    return `
      <g>
        <rect x="${numberX.toFixed(2)}" y="${(y + (rowHeight - numberHeight) / 2).toFixed(2)}"
              width="${numberWidth.toFixed(2)}" height="${numberHeight.toFixed(2)}" rx="${2 * scale}"
              fill="${type.color}" fill-opacity="0.14" stroke="${type.color}" stroke-width="${1.2 * scale}"/>
        ${textNode(numberX + numberWidth / 2, numberY, pin.number, {
          size: numberSize,
          weight: 700,
          anchor: "middle",
          fill: theme.ink,
        })}
        ${textNode(anchorX, labelY, label, {
          size: labelSize,
          weight: 700,
          anchor: align,
          fill: theme.ink,
          className: "display",
        })}
        ${
          note
            ? textNode(anchorX, noteY, note, {
                size: noteSize,
                anchor: align,
                fill: theme.muted,
              })
            : ""
        }
        ${dots}
        ${textNode(typeX, y + rowHeight * 0.56, type.short, {
          size: Math.max(6.5 * scale, Math.min(9 * scale, rowHeight * 0.2)),
          weight: 700,
          anchor: typeAnchor,
          fill: type.color,
          letterSpacing: "0.8",
          opacity: "0.92",
        })}
        ${
          index < total - 1
            ? `<line x1="${(x + inner).toFixed(2)}" y1="${(y + rowHeight).toFixed(2)}"
                     x2="${(x + width - inner).toFixed(2)}" y2="${(y + rowHeight).toFixed(2)}"
                     stroke="${theme.grid}" stroke-width="${0.8 * scale}" opacity="0.75"/>`
            : ""
        }
      </g>`;
  }

  function renderLegend(types, options) {
    const { x, y, maxWidth, scale, theme, columns } = options;
    if (!types.length) return "";
    const items = types.map((typeKey) => {
      const type = TYPES[typeKey];
      return { label: type.label, color: type.color };
    });
    const cols = columns || Math.min(6, items.length);
    const cellWidth = maxWidth / cols;
    const rowHeight = 20 * scale;
    return items
      .map((item, index) => {
        const col = index % cols;
        const row = Math.floor(index / cols);
        const itemX = x + col * cellWidth;
        const itemY = y + row * rowHeight;
        return `
          <rect x="${itemX.toFixed(2)}" y="${(itemY - 8 * scale).toFixed(2)}" width="${8 * scale}" height="${8 * scale}" fill="${item.color}"/>
          ${textNode(itemX + 14 * scale, itemY, item.label, {
            size: 9.5 * scale,
            fill: theme.muted,
          })}`;
      })
      .join("");
  }

  function renderSingleInfo(config, options) {
    const {
      x,
      y,
      width,
      height,
      scale,
      theme,
      types,
      showLegend,
    } = options;
    const pad = 24 * scale;
    const pinCount = String(config.pins.length).padStart(2, "0");
    const maxLegend = 6;
    const legendTypes = types.slice(0, maxLegend);
    const pinCountY = Math.min(118 * scale, height * 0.26);
    const ruleY = Math.min(162 * scale, height * 0.35);
    const typeTitleY = ruleY + 26 * scale;
    const itemsTop = typeTitleY + 27 * scale;
    const itemGap = Math.min(25 * scale, Math.max(17 * scale, (height * 0.29) / Math.max(1, legendTypes.length)));
    const footerLineY = height - 58 * scale;
    const typeBlockEnd = itemsTop + legendTypes.length * itemGap;
    const noteTitleY = showLegend === false
      ? Math.max(ruleY + 44 * scale, height * 0.4)
      : Math.max(typeBlockEnd + 24 * scale, height * 0.61);
    const noteStartY = noteTitleY + 22 * scale;
    const noteLineHeight = 16 * scale;
    const noteLines = Math.max(
      1,
      Math.min(5, Math.floor((footerLineY - 12 * scale - noteStartY) / noteLineHeight))
    );
    const notes = wrapText(config.notes || "Verify against the datasheet.", 34, noteLines);
    return `
      <g>
        <rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${theme.panel}" stroke="${theme.grid}" stroke-width="${1.5 * scale}"/>
        <rect x="${x}" y="${y}" width="${width}" height="${6 * scale}" fill="${theme.accent}"/>
        ${textNode(x + pad, y + 38 * scale, "CARD INDEX", {
          size: 9.5 * scale,
          fill: theme.muted,
          letterSpacing: "2.2",
        })}
        ${textNode(x + pad, y + pinCountY, pinCount, {
          size: 74 * scale,
          weight: 700,
          fill: theme.ink,
          className: "display",
        })}
        ${textNode(x + pad + 4 * scale, y + pinCountY + 22 * scale, "PINS", {
          size: 9 * scale,
          fill: theme.muted,
          letterSpacing: "3",
        })}
        <line x1="${x + pad}" y1="${y + ruleY}" x2="${x + width - pad}" y2="${y + ruleY}" stroke="${theme.grid}" stroke-width="${1 * scale}"/>
        ${
          showLegend === false
            ? ""
            : textNode(x + pad, y + typeTitleY, "TYPE INDEX", {
                size: 9.5 * scale,
                fill: theme.muted,
                letterSpacing: "2.2",
              })
        }
        ${
          showLegend === false
            ? ""
            : legendTypes
                .map((typeKey, index) => {
                  const type = TYPES[typeKey];
                  const itemY = y + itemsTop + index * itemGap;
                  return `
                    <rect x="${x + pad}" y="${(itemY - 8 * scale).toFixed(2)}" width="${7 * scale}" height="${7 * scale}" fill="${type.color}"/>
                    ${textNode(x + pad + 13 * scale, itemY, type.label, {
                      size: 9.5 * scale,
                      fill: theme.muted,
                    })}`;
                })
                .join("")
        }
        ${textNode(x + pad, y + noteTitleY, "NOTE", {
          size: 9.5 * scale,
          fill: theme.muted,
          letterSpacing: "2.2",
        })}
        ${notes
          .map((line, index) =>
            textNode(x + pad, y + noteStartY + index * noteLineHeight, line, {
              size: 9.5 * scale,
              fill: theme.ink,
            })
          )
          .join("")}
        <line x1="${x + pad}" y1="${y + height - 58 * scale}" x2="${x + width - pad}" y2="${y + height - 58 * scale}" stroke="${theme.grid}" stroke-width="${1 * scale}"/>
        ${textNode(x + pad, y + height - 32 * scale, "PIN 1 IS MARKED ON THE BOARD", {
          size: 8 * scale,
          fill: theme.accent,
          letterSpacing: "1.2",
        })}
      </g>`;
  }

  function renderSVG(input, idPrefix) {
    const config = normalizeConfig(input);
    const prefix = String(idPrefix || "ps").replace(/[^a-zA-Z0-9_-]/g, "") || "ps";
    const theme = THEMES[config.theme];
    const size = SIZES[config.size];
    const scale = size.width / 1754;
    const width = size.width;
    const height = size.height;
    const layout = layoutPins(config);
    const usedTypes = [...new Set(config.pins.map((pin) => pin.type))];
    const margin = 54 * scale;
    const headerRule = 270 * scale;
    const pinTop = 320 * scale;
    const footerTop = height - 120 * scale;
    const legendReserve =
      config.showLegend && layout.mode === "dual" ? 78 * scale : 12 * scale;
    const pinBottom = footerTop - legendReserve - 10 * scale;
    const available = pinBottom - pinTop;
    const rows = Math.max(1, layout.rows);
    const verticalPad = 13 * scale;
    const rowArea = Math.max(1, available - verticalPad * 2);
    const rowHeight = Math.max(16 * scale, Math.min(86 * scale, rowArea / rows));
    const contentHeight = rowHeight * rows;
    const rowStart = pinTop + verticalPad + Math.max(0, (rowArea - contentHeight) / 2);
    const half = Math.ceil(config.pins.length / 2);
    const gap = 94 * scale;
    const dualColumnWidth = (width - margin * 2 - gap) / 2;
    const singleGap = 24 * scale;
    const infoWidth = 292 * scale;
    const singleWidth = width - margin * 2 - infoWidth - singleGap;
    const title = cleanText(config.title, 90);
    const titleSize = fitTitleSize(title, width, scale);
    const subtitleLines = wrapText(config.subtitle, 64, 1);
    const titleY = 176 * scale;
    const subtitleY = 220 * scale;
    const accentBar = `<rect x="0" y="0" width="${width}" height="${7 * scale}" fill="${theme.accent}"/>`;
    const grid = config.showGrid
      ? `<rect x="0" y="0" width="${width}" height="${height}" fill="url(#${prefix}-grid)"/>`
      : "";
    const registration = `
      <g stroke="${theme.faint}" stroke-width="${1 * scale}" opacity="0.7">
        <path d="M ${18 * scale} ${44 * scale} V ${18 * scale} H ${44 * scale}" fill="none"/>
        <path d="M ${width - 44 * scale} ${18 * scale} H ${width - 18 * scale} V ${44 * scale}" fill="none"/>
        <path d="M ${18 * scale} ${height - 44 * scale} V ${height - 18 * scale} H ${44 * scale}" fill="none"/>
        <path d="M ${width - 44 * scale} ${height - 18 * scale} H ${width - 18 * scale} V ${height - 44 * scale}" fill="none"/>
      </g>`;

    const revisionWidth = Math.max(54 * scale, 30 * scale + config.revision.length * 10 * scale);
    const revisionBox = `
      <g>
        <rect x="${width - margin - revisionWidth}" y="${44 * scale}" width="${revisionWidth}" height="${28 * scale}" fill="none" stroke="${theme.ink}" stroke-width="${1.2 * scale}"/>
        ${textNode(width - margin - revisionWidth / 2, 63 * scale, `REV ${config.revision || "—"}`, {
          size: 9 * scale,
          weight: 700,
          anchor: "middle",
          fill: theme.ink,
          letterSpacing: "1.4",
        })}
      </g>`;

    const pinCount = `
      ${textNode(width - margin, 154 * scale, String(config.pins.length).padStart(2, "0"), {
        size: 74 * scale,
        weight: 700,
        anchor: "end",
        fill: theme.ink,
        className: "display",
      })}
      ${textNode(width - margin - 2 * scale, 174 * scale, "PINS", {
        size: 9 * scale,
        anchor: "end",
        fill: theme.muted,
        letterSpacing: "3",
      })}`;

    const header = `
      <g>
        ${accentBar}
        ${grid}
        ${registration}
        ${textNode(margin, 76 * scale, "PINOUT / FIELD CARD", {
          size: 11 * scale,
          weight: 700,
          fill: theme.accent,
          letterSpacing: "2.4",
        })}
        ${revisionBox}
        ${textNode(margin, titleY, title, {
          size: titleSize,
          weight: 700,
          fill: theme.ink,
          className: "display",
        })}
        ${subtitleLines
          .map((line, index) =>
            textNode(margin, subtitleY + index * 26 * scale, line, {
              size: 17 * scale,
              fill: theme.muted,
            })
          )
          .join("")}
        ${pinCount}
        <line x1="${margin}" y1="${headerRule}" x2="${width - margin}" y2="${headerRule}" stroke="${theme.ink}" stroke-width="${1.3 * scale}" opacity="0.45"/>
      </g>`;

    let pinArea = "";
    if (layout.mode === "dual") {
      const leftX = margin;
      const rightX = margin + dualColumnWidth + gap;
      const colHeaderY = pinTop - 12 * scale;
      const leftEnd = layout.left.length;
      const rightStart =
        config.splitMode === "odd-even"
          ? (layout.logicalRight[0] ? layout.logicalRight[0].number : 2)
          : half + 1;
      const rightEnd =
        config.splitMode === "odd-even"
          ? (layout.logicalRight[layout.logicalRight.length - 1] || { number: "" }).number
          : config.pins.length;
      const rightLabel =
        config.splitMode === "odd-even"
          ? "EVEN PINS / 2,4,6…"
          : config.rightOrder === "bottom-up"
            ? `${rightEnd} ← ${rightStart}`
            : `${rightStart} → ${rightEnd}`;
      const leftLabel =
        config.splitMode === "odd-even" ? "ODD PINS / 1,3,5…" : `PIN 1 → ${leftEnd}`;
      pinArea = `
        <g>
          ${textNode(leftX + 2 * scale, colHeaderY, `▶ ${leftLabel}`, {
            size: 8.5 * scale,
            fill: theme.accent,
            letterSpacing: "1.8",
          })}
          ${textNode(rightX + dualColumnWidth - 2 * scale, colHeaderY, rightLabel, {
            size: 8.5 * scale,
            anchor: "end",
            fill: theme.muted,
            letterSpacing: "1.8",
          })}
          <rect x="${leftX}" y="${pinTop}" width="${dualColumnWidth}" height="${available}" fill="${theme.panel}" fill-opacity="${theme.dark ? 0.5 : 0.65}" stroke="${theme.grid}" stroke-width="1.1"/>
          <rect x="${rightX}" y="${pinTop}" width="${dualColumnWidth}" height="${available}" fill="${theme.panel}" fill-opacity="${theme.dark ? 0.5 : 0.65}" stroke="${theme.grid}" stroke-width="1.1"/>
          <line x1="${width / 2}" y1="${pinTop + 18 * scale}" x2="${width / 2}" y2="${pinBottom - 18 * scale}" stroke="${theme.grid}" stroke-width="${1 * scale}" stroke-dasharray="${4 * scale} ${5 * scale}"/>
          <g transform="translate(${width / 2 - 4 * scale} ${pinTop + available / 2}) rotate(-90)">
            ${textNode(0, 0, "DUAL ROW / VERIFY PIN 1", {
              size: 8 * scale,
              fill: theme.faint,
              anchor: "middle",
              letterSpacing: "2",
            })}
          </g>
          ${layout.left
            .map((pin, index) =>
              renderPinRow(pin, {
                x: leftX,
                y: rowStart + index * rowHeight,
                width: dualColumnWidth,
                rowHeight,
                side: "left",
                scale,
                theme,
                index,
                total: layout.left.length,
              })
            )
            .join("")}
          ${layout.right
            .map((pin, index) =>
              renderPinRow(pin, {
                x: rightX,
                y: rowStart + index * rowHeight,
                width: dualColumnWidth,
                rowHeight,
                side: "right",
                scale,
                theme,
                index,
                total: layout.right.length,
              })
            )
            .join("")}
        </g>`;
    } else {
      const pinX = margin;
      const infoX = margin + singleWidth + singleGap;
      const singlePanelHeight = Math.min(available, Math.max(480 * scale, rows * 86 * scale + 90 * scale));
      const singlePanelTop = pinTop + (available - singlePanelHeight) / 2;
      const singleRowHeight = Math.min(
        rowHeight,
        (singlePanelHeight - verticalPad * 2) / Math.max(1, rows)
      );
      const singleStart =
        singlePanelTop + (singlePanelHeight - rows * singleRowHeight) / 2;
      pinArea = `
        <g>
          ${textNode(pinX + 2 * scale, singlePanelTop - 12 * scale, `▶ PIN 1 → ${config.pins.length}`, {
            size: 8.5 * scale,
            fill: theme.accent,
            letterSpacing: "1.8",
          })}
          <rect x="${pinX}" y="${singlePanelTop}" width="${singleWidth}" height="${singlePanelHeight}" fill="${theme.panel}" fill-opacity="${theme.dark ? 0.5 : 0.65}" stroke="${theme.grid}" stroke-width="1.1"/>
          ${config.pins
            .map((pin, index) =>
              renderPinRow(pin, {
                x: pinX,
                y: singleStart + index * singleRowHeight,
                width: singleWidth,
                rowHeight: singleRowHeight,
                side: "left",
                scale,
                theme,
                index,
                total: config.pins.length,
              })
            )
            .join("")}
          ${renderSingleInfo(config, {
            x: infoX,
            y: singlePanelTop,
            width: infoWidth,
            height: singlePanelHeight,
            scale,
            theme,
            types: usedTypes,
            showLegend: config.showLegend,
          })}
        </g>`;
    }

    const legend =
      config.showLegend && layout.mode === "dual"
        ? `
          <g>
            ${textNode(margin, footerTop - 50 * scale, "TYPE INDEX", {
              size: 8.5 * scale,
              fill: theme.muted,
              letterSpacing: "2",
            })}
            ${renderLegend(usedTypes, {
              x: margin,
              y: footerTop - 28 * scale,
              maxWidth: width - margin * 2,
              scale,
              theme,
              columns: Math.min(6, Math.max(3, usedTypes.length)),
            })}
          </g>`
        : "";

    const footerRule = `
      <line x1="${margin}" y1="${footerTop}" x2="${width - margin}" y2="${footerTop}" stroke="${theme.ink}" stroke-width="${1.1 * scale}" opacity="0.38"/>`;
    const footerNotes = wrapText(config.notes || "No notes supplied.", 110, 2);
    const footer = `
      <g>
        ${footerRule}
        ${textNode(margin, footerTop + 26 * scale, "VERIFY AGAINST THE EXACT BOARD REVISION / DATASHEET", {
          size: 8.5 * scale,
          weight: 700,
          fill: theme.ink,
          letterSpacing: "1.3",
        })}
        ${footerNotes
          .map((line, index) =>
            textNode(margin, footerTop + 43 * scale + index * 12 * scale, line, {
              size: 8.5 * scale,
              fill: theme.muted,
            })
          )
          .join("")}
        ${textNode(width - margin, footerTop + 26 * scale, "PINOUT STUDIO / 0.1", {
          size: 8.5 * scale,
          anchor: "end",
          fill: theme.ink,
          letterSpacing: "1.3",
        })}
        ${textNode(width - margin, footerTop + 45 * scale, "SHEET 01 / 01", {
          size: 8.5 * scale,
          anchor: "end",
          fill: theme.muted,
          letterSpacing: "1.3",
        })}
      </g>`;

    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(title)} pinout card">
  <defs>
    <pattern id="${prefix}-grid" width="${24 * scale}" height="${24 * scale}" patternUnits="userSpaceOnUse">
      <path d="M ${24 * scale} 0 L 0 0 0 ${24 * scale}" fill="none" stroke="${theme.grid}" stroke-width="${0.65 * scale}" opacity="0.52"/>
    </pattern>
    <style>
      .mono { font-family: "Cascadia Mono", "SFMono-Regular", Consolas, "Liberation Mono", monospace; }
      .display { font-family: "Bahnschrift", "DIN Alternate", "Arial Narrow", "Helvetica Neue", sans-serif; letter-spacing: -0.02em; }
    </style>
  </defs>
  <rect width="${width}" height="${height}" fill="${theme.bg}"/>
  <rect x="16" y="16" width="${width - 32}" height="${height - 32}" fill="none" stroke="${theme.ink}" stroke-width="${1.4 * scale}" opacity="0.28"/>
  ${header}
  ${pinArea}
  ${legend}
  ${footer}
</svg>`;
  }

  function toBase64Url(value) {
    const bytes = new TextEncoder().encode(value);
    let binary = "";
    for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]);
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  }

  function fromBase64Url(value) {
    const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }

  function encodeShare(config) {
    return toBase64Url(JSON.stringify(normalizeConfig(config)));
  }

  function decodeShare(encoded) {
    try {
      return normalizeConfig(JSON.parse(fromBase64Url(encoded)));
    } catch (error) {
      return null;
    }
  }

  return {
    TYPES,
    THEMES,
    SIZES,
    DEFAULT_CONFIG,
    MAX_PINS,
    escapeXml,
    cleanText,
    normalizeConfig,
    validateConfig,
    layoutPins,
    renderSVG,
    wrapText,
    encodeShare,
    decodeShare,
  };
});

