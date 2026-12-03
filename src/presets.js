(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.PINOUT_PRESETS = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const presets = [
    {
      id: "usb-c-16p",
      name: "USB-C 16P",
      tagline: "USB 2.0 + power receptacle",
      config: {
        title: "USB-C Receptacle",
        subtitle: "16-pin / USB 2.0 + power / simplified",
        revision: "A",
        notes:
          "Simplified 16-pin USB 2.0 receptacle. SuperSpeed pairs are omitted. A sink needs 5.1 kΩ CC pull-downs; a source needs the appropriate CC resistors.",
        theme: "paper",
        size: "a4",
        layout: "auto",
        splitMode: "half",
        rightOrder: "bottom-up",
        showGrid: true,
        showLegend: true,
        pins: [
          { number: "A1", label: "GND", type: "ground", note: "Ground" },
          { number: "A4", label: "VBUS", type: "power", note: "5 V–20 V" },
          { number: "A5", label: "CC1", type: "control", note: "Configuration channel" },
          { number: "A6", label: "D+", type: "usb", note: "USB 2.0 data" },
          { number: "A7", label: "D−", type: "usb", note: "USB 2.0 data" },
          { number: "A8", label: "SBU1", type: "control", note: "Sideband use" },
          { number: "A9", label: "VBUS", type: "power", note: "5 V–20 V" },
          { number: "A12", label: "GND", type: "ground", note: "Ground" },
          { number: "B1", label: "GND", type: "ground", note: "Ground" },
          { number: "B4", label: "VBUS", type: "power", note: "5 V–20 V" },
          { number: "B5", label: "CC2", type: "control", note: "Configuration channel" },
          { number: "B6", label: "D+", type: "usb", note: "USB 2.0 data" },
          { number: "B7", label: "D−", type: "usb", note: "USB 2.0 data" },
          { number: "B8", label: "SBU2", type: "control", note: "Sideband use" },
          { number: "B9", label: "VBUS", type: "power", note: "5 V–20 V" },
          { number: "B12", label: "GND", type: "ground", note: "Ground" },
        ],
      },
    },
    {
      id: "pico",
      name: "Raspberry Pi Pico",
      tagline: "RP2040 40-pin header",
      config: {
        title: "Raspberry Pi Pico",
        subtitle: "RP2040 / 40-pin castellated header / 3.3 V logic",
        revision: "1.0",
        notes:
          "Pico, Pico H and Pico W header pinout. GP25 is the on-board LED and is not brought out to a header pin. Check the exact board revision for ADC and power differences.",
        theme: "blueprint",
        size: "a4",
        layout: "dual",
        splitMode: "half",
        rightOrder: "bottom-up",
        showGrid: true,
        showLegend: true,
        pins: [
          { number: "1", label: "GP0", type: "gpio", note: "UART0 TX · I²C0 SDA" },
          { number: "2", label: "GP1", type: "gpio", note: "UART0 RX · I²C0 SCL" },
          { number: "3", label: "GND", type: "ground", note: "Ground" },
          { number: "4", label: "GP2", type: "gpio", note: "I²C1 SDA · SPI0 SCK" },
          { number: "5", label: "GP3", type: "gpio", note: "I²C1 SCL · SPI0 TX" },
          { number: "6", label: "GP4", type: "gpio", note: "UART1 TX · I²C0 SDA" },
          { number: "7", label: "GP5", type: "gpio", note: "UART1 RX · I²C0 SCL" },
          { number: "8", label: "GND", type: "ground", note: "Ground" },
          { number: "9", label: "GP6", type: "gpio", note: "I²C1 SDA · SPI0 SCK" },
          { number: "10", label: "GP7", type: "gpio", note: "I²C1 SCL · SPI0 TX" },
          { number: "11", label: "GP8", type: "gpio", note: "UART1 TX · SPI1 RX" },
          { number: "12", label: "GP9", type: "gpio", note: "UART1 RX · SPI1 CSn" },
          { number: "13", label: "GND", type: "ground", note: "Ground" },
          { number: "14", label: "GP10", type: "gpio", note: "I²C1 SDA · SPI1 SCK" },
          { number: "15", label: "GP11", type: "gpio", note: "I²C1 SCL · SPI1 TX" },
          { number: "16", label: "GP12", type: "gpio", note: "UART0 TX · SPI1 RX" },
          { number: "17", label: "GP13", type: "gpio", note: "UART0 RX · SPI1 CSn" },
          { number: "18", label: "GND", type: "ground", note: "Ground" },
          { number: "19", label: "GP14", type: "gpio", note: "UART0 TX · SPI1 SCK" },
          { number: "20", label: "GP15", type: "gpio", note: "UART0 RX · SPI1 TX" },
          { number: "21", label: "GP16", type: "gpio", note: "UART0 TX · SPI1 RX" },
          { number: "22", label: "GP17", type: "gpio", note: "UART0 RX · SPI1 CSn" },
          { number: "23", label: "GND", type: "ground", note: "Ground" },
          { number: "24", label: "GP18", type: "gpio", note: "I²C1 SDA · SPI0 SCK" },
          { number: "25", label: "GP19", type: "gpio", note: "I²C1 SCL · SPI0 TX" },
          { number: "26", label: "GP20", type: "gpio", note: "I²C0 SDA · SPI0 RX" },
          { number: "27", label: "GP21", type: "gpio", note: "I²C0 SCL · SPI0 CSn" },
          { number: "28", label: "GND", type: "ground", note: "Ground" },
          { number: "29", label: "GP22", type: "gpio", note: "Digital GPIO" },
          { number: "30", label: "RUN", type: "control", note: "Reset (active low)" },
          { number: "31", label: "GP26 / ADC0", type: "analog", note: "12-bit ADC" },
          { number: "32", label: "GP27 / ADC1", type: "analog", note: "12-bit ADC" },
          { number: "33", label: "GND / AGND", type: "ground", note: "Analog ground" },
          { number: "34", label: "GP28 / ADC2", type: "analog", note: "12-bit ADC" },
          { number: "35", label: "ADC_VREF", type: "analog", note: "ADC reference" },
          { number: "36", label: "3V3(OUT)", type: "power", note: "Regulator output" },
          { number: "37", label: "3V3_EN", type: "control", note: "Regulator enable" },
          { number: "38", label: "GND", type: "ground", note: "Ground" },
          { number: "39", label: "VSYS", type: "power", note: "1.8–5.5 V input" },
          { number: "40", label: "VBUS", type: "power", note: "USB 5 V" },
        ],
      },
    },
    {
      id: "swd-10",
      name: "ARM 10-pin SWD",
      tagline: "Cortex debug / odd-even",
      config: {
        title: "ARM 10-pin Debug",
        subtitle: "Cortex-M SWD / 0.05 in pitch / 2×5",
        revision: "A",
        notes:
          "Standard ARM 10-pin debug connector. Verify target I/O voltage on pin 1 and reset polarity before connecting a probe. Pin 7 is the keying notch.",
        theme: "terminal",
        size: "a4",
        layout: "dual",
        splitMode: "odd-even",
        rightOrder: "top-down",
        showGrid: true,
        showLegend: true,
        pins: [
          { number: "1", label: "VTref", type: "power", note: "Target I/O voltage" },
          { number: "2", label: "SWDIO", type: "control", note: "Data / TMS" },
          { number: "3", label: "GND", type: "ground", note: "Ground" },
          { number: "4", label: "SWCLK", type: "control", note: "Clock / TCK" },
          { number: "5", label: "GND", type: "ground", note: "Ground" },
          { number: "6", label: "SWO", type: "control", note: "Trace / TDO" },
          { number: "7", label: "KEY", type: "nc", note: "Keying notch" },
          { number: "8", label: "NC / TDI", type: "nc", note: "Optional JTAG" },
          { number: "9", label: "GNDDetect", type: "ground", note: "Ground detect" },
          { number: "10", label: "RESET", type: "control", note: "Target reset" },
        ],
      },
    },
    {
      id: "qwiic",
      name: "Qwiic / STEMMA QT",
      tagline: "4-pin JST-SH I²C",
      config: {
        title: "Qwiic / STEMMA QT",
        subtitle: "4-pin JST-SH 1.0 mm / I²C / 3.3 V",
        revision: "A",
        notes:
          "Standard Qwiic / STEMMA QT pinout. Pin 1 is GND. Verify cable orientation and never reverse power; some host boards use 5 V instead of 3.3 V.",
        theme: "paper",
        size: "a4",
        layout: "single",
        splitMode: "half",
        rightOrder: "top-down",
        showGrid: true,
        showLegend: true,
        pins: [
          { number: "1", label: "GND", type: "ground", note: "Ground" },
          { number: "2", label: "3V3", type: "power", note: "3.3 V supply" },
          { number: "3", label: "SDA", type: "i2c", note: "I²C data" },
          { number: "4", label: "SCL", type: "i2c", note: "I²C clock" },
        ],
      },
    },
  ];

  function getPreset(id) {
    return presets.find((preset) => preset.id === id) || presets[0];
  }

  return { presets, getPreset };
});

