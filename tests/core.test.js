const test = require("node:test");
const assert = require("node:assert/strict");

const core = require("../src/core.js");
const presets = require("../src/presets.js");

test("normalizes defaults and keeps an explicitly empty subtitle", () => {
  const config = core.normalizeConfig({ title: "  Demo  ", subtitle: "", pins: [] });
  assert.equal(config.title, "Demo");
  assert.equal(config.subtitle, "");
  assert.equal(config.theme, "paper");
  assert.deepEqual(config.pins, []);
});

test("half split and bottom-up right column", () => {
  const config = core.normalizeConfig({
    layout: "dual",
    splitMode: "half",
    rightOrder: "bottom-up",
    pins: Array.from({ length: 8 }, (_, index) => ({
      number: String(index + 1),
      label: `P${index + 1}`,
      type: "gpio",
    })),
  });
  const layout = core.layoutPins(config);
  assert.equal(layout.mode, "dual");
  assert.deepEqual(layout.left.map((pin) => pin.number), ["1", "2", "3", "4"]);
  assert.deepEqual(layout.right.map((pin) => pin.number), ["8", "7", "6", "5"]);
});

test("odd-even split keeps connector sides coherent", () => {
  const config = core.normalizeConfig({
    layout: "dual",
    splitMode: "odd-even",
    rightOrder: "top-down",
    pins: Array.from({ length: 10 }, (_, index) => ({
      number: String(index + 1),
      label: `P${index + 1}`,
      type: "control",
    })),
  });
  const layout = core.layoutPins(config);
  assert.deepEqual(layout.left.map((pin) => pin.number), ["1", "3", "5", "7", "9"]);
  assert.deepEqual(layout.right.map((pin) => pin.number), ["2", "4", "6", "8", "10"]);
});

test("auto uses single column at eight pins and dual above it", () => {
  const eight = core.normalizeConfig({
    pins: Array.from({ length: 8 }, (_, index) => ({ number: index + 1, label: "X" })),
  });
  const nine = core.normalizeConfig({
    pins: Array.from({ length: 9 }, (_, index) => ({ number: index + 1, label: "X" })),
  });
  assert.equal(core.layoutPins(eight).mode, "single");
  assert.equal(core.layoutPins(nine).mode, "dual");
});

test("SVG escapes user content and preserves dimensions", () => {
  const svg = core.renderSVG({
    title: '<script>alert("x")</script>',
    subtitle: "A & B",
    notes: "<b>note</b>",
    pins: [{ number: "1", label: '<g onload="x">', type: "gpio" }],
  });
  assert.match(svg, /^<\?xml/);
  assert.match(svg, /width="1754"/);
  assert.match(svg, /height="1240"/);
  assert.ok(svg.includes("&lt;script&gt;alert"));
  assert.ok(!svg.includes("<script>alert"));
  assert.ok(svg.includes("A &amp; B"));
  assert.ok(!svg.includes("<g onload="));
});

test("SVG contains a rendered row and a type code for every family", () => {
  const config = presets.getPreset("swd-10").config;
  const svg = core.renderSVG(config, "test");
  assert.ok(svg.includes("ARM 10-pin Debug"));
  assert.ok(svg.includes("SWDIO"));
  assert.ok(svg.includes("GNDDetect"));
  assert.ok(svg.includes("CTRL"));
  assert.ok(svg.includes("EVEN PINS"));
});

test("share encoding round-trips unicode and nested pins", () => {
  const config = core.normalizeConfig({
    title: "电源 / 测试板",
    subtitle: "I²C · 3.3 V",
    notes: "检查方向",
    pins: [{ number: "A1", label: "GND", type: "ground", note: "地" }],
  });
  const encoded = core.encodeShare(config);
  const decoded = core.decodeShare(encoded);
  assert.equal(decoded.title, "电源 / 测试板");
  assert.equal(decoded.subtitle, "I²C · 3.3 V");
  assert.equal(decoded.pins[0].note, "地");
});

test("invalid share data returns null", () => {
  assert.equal(core.decodeShare("not-valid-base64"), null);
});

test("validation warns about duplicate and empty pins", () => {
  const validation = core.validateConfig({
    pins: [
      { number: "1", label: "GND", type: "ground" },
      { number: "1", label: "", type: "gpio" },
    ],
  });
  assert.equal(validation.valid, true);
  assert.ok(validation.warnings.some((warning) => warning.includes("appears more than once")));
  assert.ok(validation.warnings.some((warning) => warning.includes("no label")));
});

test("all presets render and have unique pin numbers", () => {
  assert.ok(presets.presets.length >= 4);
  const ids = new Set();
  for (const preset of presets.presets) {
    assert.ok(!ids.has(preset.id), `duplicate preset id: ${preset.id}`);
    ids.add(preset.id);
    const config = core.normalizeConfig(preset.config);
    const numbers = config.pins.map((pin) => pin.number);
    assert.equal(new Set(numbers).size, numbers.length, `${preset.id} has duplicate pin numbers`);
    const svg = core.renderSVG(config, `preset-${preset.id}`);
    assert.ok(svg.includes("<svg"));
    assert.ok(svg.includes(`aria-label="${core.escapeXml(config.title)} pinout card"`));
    assert.ok(!svg.includes("undefined"));
  }
});

test("single layout renders the info panel and does not throw", () => {
  const svg = core.renderSVG(presets.getPreset("qwiic").config, "qwiic");
  assert.ok(svg.includes("CARD INDEX"));
  assert.ok(svg.includes("Qwiic / STEMMA QT"));
  assert.ok(svg.includes("3V3"));
  assert.ok(svg.includes("04"));
});

test("single layout honors the type-index toggle", () => {
  const config = { ...presets.getPreset("qwiic").config, showLegend: false };
  const svg = core.renderSVG(config, "qwiic-no-legend");
  assert.ok(svg.includes("CARD INDEX"));
  assert.ok(!svg.includes("TYPE INDEX"));
});

test("paper sizes scale the viewBox", () => {
  for (const [key, size] of Object.entries(core.SIZES)) {
    const svg = core.renderSVG({ ...core.DEFAULT_CONFIG, size: key }, `size-${key}`);
    assert.ok(svg.includes(`width="${size.width}"`));
    assert.ok(svg.includes(`viewBox="0 0 ${size.width} ${size.height}"`));
  }
});

