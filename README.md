# Google Maps IATA

点击 Google 地图网页版中的机场，在详情标题后显示 IATA 三字码。名称与代码之间留一个空格，代码为普通文本。脚本不修改搜索框、地图底图或 Google 地图的公开数据。

**[安装油猴脚本](https://raw.githubusercontent.com/5H7H/GoogleMaps-IATA/main/GoogleMaps-IATA/GoogleMaps-IATA.user.js)** · [在日文版地图查看羽田空港](https://www.google.com/maps/search/?api=1&query=羽田空港&hl=ja)

| 地图原名 | 启用后 |
| --- | --- |
| 羽田空港 | 羽田空港 (HND) |
| 成田国際空港 | 成田国際空港 (NRT) |
| 上海浦东国际机场 | 上海浦东国际机场 (PVG) |
| San Francisco International Airport | San Francisco International Airport (SFO) |

## 安装和更新

1. 在电脑浏览器中安装并启用 [Tampermonkey](https://www.tampermonkey.net/)。
2. 点击上方的安装链接，在油猴中确认安装或更新。
3. 刷新已打开的 Google 地图，点击机场查看详情。

如果浏览器直接显示源码，复制完整内容到油猴编辑器，保存后刷新地图。已有旧版时，直接覆盖原脚本即可。

## 识别与隐私

脚本根据地点分类和机场名称匹配代码，必要时使用地图网址中所选地点的坐标。内置 8,798 条机场记录，来源为 [OurAirports 公共领域数据](https://ourairports.com/data/)。识别在浏览器本地完成，无需 API 密钥，脚本不会向外部服务发送地点信息。

无三字码、地点分类无法识别或附近机场过于密集时，代码可能缺失或匹配不准。Google 地图改变页面结构后也可能需要更新脚本。支持的网址见脚本开头的 `@match`。

## 开发与测试

- 编辑 `src/script.js` 修改逻辑或补充 `aliases` 中的机场别名。
- 从 OurAirports 下载 `airports.csv`，在仓库根目录用 PowerShell 7 运行 `./src/build.ps1 -Csv ./airports.csv`。生成的脚本位于 `GoogleMaps-IATA/GoogleMaps-IATA.user.js`。
- 用本地 HTTP 服务打开 `tests/maps.html`，可检查机场切换、重复渲染、已有代码、纯文本显示和非机场地点等情况。

## English

[Install with Tampermonkey](https://raw.githubusercontent.com/5H7H/GoogleMaps-IATA/main/GoogleMaps-IATA/GoogleMaps-IATA.user.js), reload Google Maps on desktop, and select an airport. Its IATA code appears as plain text beside the place name. Airport matching runs locally.

## 日本語

[Tampermonkey にインストール](https://raw.githubusercontent.com/5H7H/GoogleMaps-IATA/main/GoogleMaps-IATA/GoogleMaps-IATA.user.js)して、パソコン版 Google マップを再読み込みしてください。空港を選択すると、詳細パネルに「羽田空港 (HND)」のように表示されます。
