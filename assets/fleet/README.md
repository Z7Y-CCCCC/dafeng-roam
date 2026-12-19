# 大丰漫游 · 车辆资源与复现

以下是 Mint 发布的三个通用 3D 车模，并非根据路面真实车牌或居民车辆制作的副本。各资源页标为 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)；可以改作、用于游戏和再分发。保留原始 GLB 及 SHA-256 供复核，未将名称作为任何形式的品牌授权或背书。

| 来源页 | 本地 GLB 与下载链接 | SHA-256 |
| --- | --- | --- |
| [Compact SUV](https://mint.gg/free-3d-models/compact-suv) | [compact-suv.glb](https://mint.gg/free-3d-models/download/compact-suv) | `579ca1c187ef3106260539f3489b830ac6ef269950f142743cf3433407a0cadf` |
| [Silver Sedan Car](https://mint.gg/free-3d-models/silver-sedan-car) | [silver-sedan-car.glb](https://mint.gg/free-3d-models/download/silver-sedan-car) | `2d8ddf500d0c52fba30eb434afc0cf8d1efec6136ce9acc344c4c94a64041e63` |
| [Green Electric Hatchback](https://mint.gg/free-3d-models/green-electric-hatchback) | [green-electric-hatchback.glb](https://mint.gg/free-3d-models/download/green-electric-hatchback) | `bbe23543113d8a72f920806dfffd4f3c72079cd51995a62d5df3f4eaaef946e5` |
| [Red Sport Bike Motorcycle](https://mint.gg/free-3d-models/red-sport-bike-motorcycle) | [red-sport-bike-motorcycle.glb](https://mint.gg/free-3d-models/download/red-sport-bike-motorcycle) | `58bf70117e5826e846770b45d4802a38106cf319bcbc045d3d918d5a3ed6653d` |
| [City Commuter Bicycle](https://mint.gg/free-3d-models/city-commuter-bicycle) | [city-commuter-bicycle.glb](https://mint.gg/free-3d-models/download/city-commuter-bicycle) | `ee6b397d28170c0bd067be0b088a09b2e37a1e7f39fd495b2adeb9dc90a5f4ed` |

## 从本地原件重新生成

在项目根目录安装项目依赖，之后依次运行：

```powershell
npm ci --prefix assets/traveller/tooling --ignore-scripts
node assets/fleet/scan.cjs
node assets/fleet/pack.cjs
node assets/fleet/packTwoWheel.cjs
```

- `scan.cjs` 按位置焊接建立连通关系，读取每车一个车身、四个轮胎网格区，不改变原件。
- `pack.cjs` 将轴距、轮距及轮胎半径换算为游戏米制坐标。以车身和车轮中心分别拟合；玩家车轴距 2.739 米，车长 4.325 米，轮胎半径 0.348 米。源模型的车头从 +Z 转到 -Z，UV 和切分法线保留。转换保留 2048² 反照率和法线图，车漆和灯饰用自编材质覆盖。输出为 `src/fleet.asset.js`，无运行时下载。
- 网格简化复用人物构建工具中的 meshoptimizer 0.24（MIT）。全模约 1.9 万个三角形，中模约 6100 个。远模重新焊接 UV 缝并从源图逐顶点取色，约 950–970 个三角形；使用现有 jpeg-js（BSD）读取原纹理。原模型未带转向和红白车灯动画，灯组图形、车牌、车漆重着色、运动驱动和渲染距离策略为本项目添加。
- `src/fleetRig.js` 以 InstancedMesh 在街区内部按车型合并停放车，3 档 LOD 共用源几何；街区离场时单独释放实例变换。驾驶和临近车流使用车轮的实际轴心。自车前轮按内外转弯半径分开转向，路人车从实际行进距离和路线曲率估计轮转与方向。
- `src/fleetSurface.js` 使用城市在天空材质中已加载的同一张云图和昼夜参数，外漆、玻璃、亮饰与灯组不需要额外相机。牌面“苏J·漫游”等是虚构的游览字样，不录入现实车辆信息。
- `packTwoWheel.cjs` 另将运动摩托与通勤自行车归一到车头 -Z、底面 y=0 的米制坐标，分别输出约 7,336 / 6,019 三角的 Int16/Int8/Uint16 离线网格与 640px JPEG 反照率到 `src/twoWheel.asset.js`。

## 验证

`node qa/fleetOrtho.cjs` 在 qa 下输出原模型的 10 厘米网格正交检查图。`node qa/fleetRig.cjs fleetRig` 与 `node qa/bikeDynamics.cjs bikeDynamics` 在 Chromium 离线模式下运行成品。可用 `GAME_FILE` 指定待测单文件。测试包括车型和贴图来源、车轮接地高度和轴距、真实按键转向与倒车、近远模型、街区切换、刹车灯和倒车灯、骑行与车身路沿约束。
