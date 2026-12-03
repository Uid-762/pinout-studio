<div align="center">
  <h1>Pinout Studio</h1>
  <p><strong>做一张能打印的引脚卡，而不是截一张数据手册。</strong></p>
  <p>浏览器里运行的硬件 Pinout 卡片设计器。无安装、无账号、无后端。</p>
  <p><a href="README.md">English</a></p>
</div>

![Pinout Studio 编辑 Raspberry Pi Pico 引脚卡](assets/screenshot-pico.png)

## 为什么做这个

引脚图经常以数据手册截图、白板照片、Excel 截图的形式流传：看不清、不能版本管理，
而且最容易漏掉一句关键话——**Pin 1 是 GND，别接反**。

Pinout Studio 把一小段 JSON 变成可打印、可提交、可分享的 SVG 卡片：

- 输入时实时预览 SVG
- 双列 / 单列 / 奇偶分列 / 右侧从下往上编号
- 电源、地、GPIO、I²C、SPI、UART、USB 等类型自动配色
- A4 / A5 / A3 横向卡片
- 三种主题：Paper、Blueprint、Terminal
- 导出 SVG、2× PNG、JSON、打印 PDF、分享链接
- 内置 USB-C、Pico、ARM SWD、Qwiic 示例

## 快速开始

```bash
python -m http.server 8080
```

打开 <http://localhost:8080>。也可以直接用浏览器打开 `index.html`，但用本地
服务器可以避免 file:// 下的剪贴板和存储限制。

预设也可以通过 URL 打开：

```text
?preset=pico
?preset=usb-c-16p
?preset=swd-10
?preset=qwiic
```

## JSON 格式

```json
{
  "title": "Battery Monitor",
  "subtitle": "JST-SH 4-pin / I²C / 3.3 V",
  "revision": "B",
  "notes": "Pin 1 is ground.",
  "theme": "paper",
  "size": "a4",
  "layout": "single",
  "splitMode": "half",
  "rightOrder": "top-down",
  "showGrid": true,
  "showLegend": true,
  "pins": [
    { "number": "1", "label": "GND", "type": "ground", "note": "Ground" },
    { "number": "2", "label": "3V3", "type": "power", "note": "3.3 V" }
  ]
}
```

`theme`: `paper` / `blueprint` / `terminal`  
`size`: `a4` / `a5` / `a3`  
`layout`: `auto` / `dual` / `single`  
`splitMode`: `half` / `odd-even`  
`rightOrder`: `bottom-up` / `top-down`

## 开发

```bash
npm test
python -m http.server 8080
```

项目没有任何运行时依赖。`src/core.js` 是模型、布局和 SVG 渲染器，
`src/app.js` 是界面，`src/presets.js` 是预设库。

## 注意

- 所有数据都在浏览器本地处理，分享链接放在 URL hash 里，不上传服务器。
- 预设只是起点，不是数据手册替代品。接线前一定核对 Pin 1、电压和连接器方向。

## License

MIT，见 [LICENSE](LICENSE)。

