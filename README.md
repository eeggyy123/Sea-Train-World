<div align="center">

# 潮汐铁道 · TIDEBOUND

**在落日里上车，等海面亮起一座小镇。**

[**登上列车**](https://eeggyy123.github.io/Sea-Train-World/tidebound/)　·　[**放映短片 〈00:48〉**](https://eeggyy123.github.io/Sea-Train-World/tidebound/?film=1)　·　[**飞往云上之城**](https://eeggyy123.github.io/Sea-Train-World/tidebound/?station=3&view=7&time=5.9)　·　[**第六站台**](https://eeggyy123.github.io/Sea-Train-World/)

[![点击放映《潮汐铁道》｜蓝白列车迎着晚霞驶过海上弯桥，远处是帆船和灯塔](images/tidebound/dawn.webp)](https://eeggyy123.github.io/Sea-Train-World/tidebound/?film=1)

<sub>点击封面放映，点右上角扬声器开启配乐。下方每一张照片都能带你回到沿途的机位。</sub>

</div>

## 01　落日灯塔　·　00:00

第一眼看灯塔，第二眼看桥下。把视线放到贴近海面的地方，等车头从头顶掠过，车窗、桥墩和晚霞会在水面上碎成三种颜色。

[![从水面仰望海上列车与桥墩间的落日](images/tidebound/bridge.webp)](https://eeggyy123.github.io/Sea-Train-World/tidebound/?station=1&view=1&time=5)

## 02　风车群岛　·　00:12

[![蓝白车厢与风车并行，白帆从小岛边经过](images/tidebound/isle.webp)](https://eeggyy123.github.io/Sea-Train-World/tidebound/?station=2&view=3&time=1.7)

先和列车并排走一段，再把镜头移到车顶上方。铁轨在前方拐弯，云的倒影恰好填满两座岛之间的海峡。

| 沿着铁轨看向风车 | 回头看浮岛和飞艇 |
| :---: | :---: |
| [![车顶视角下的白云和弯轨](images/tidebound/cloud.webp)](https://eeggyy123.github.io/Sea-Train-World/tidebound/?station=2&view=4&time=7.5) | [![列车从浮岛之间穿过](images/tidebound/air.webp)](https://eeggyy123.github.io/Sea-Train-World/tidebound/?station=3&view=6&time=9.2) |

## 03　云上之城　·　00:24

[![古树覆盖着浮空城，瀑布从拱廊下方落入海中](images/tidebound/castle.webp)](https://eeggyy123.github.io/Sea-Train-World/tidebound/?station=3&view=7&time=5.9)

**试着把列车停在空中花园下面。** 按空格暂停，再按 **F** 离开跟车镜头。按住 **E** 沿瀑布上升，从石拱廊一直飞到树冠。即便时间停住，你仍可以绕着浮岛寻找拍摄角度。

## 04　星灯水镇　·　00:36

[![夜色中亮着暖黄车窗的列车驶过水镇](images/tidebound/night.webp)](https://eeggyy123.github.io/Sea-Train-World/tidebound/?station=4&view=0&time=9.6)

入夜，先亮起来的是岸上的窗，接着是水里的另一排窗。换到列车前方，等朱红色的门框住远处的天空，按 **P** 留下这一帧。

[![夜车沿灯火通明的水街穿过朱红色鸟居](images/tidebound/gate.webp)](https://eeggyy123.github.io/Sea-Train-World/tidebound/?station=4&view=4&time=5.3)

## 自己掌镜

| 想做什么 | 操作 |
| --- | --- |
| 换站、换机位 | 数字 **1–4** 选站，**[** 和 **]** 切换九个机位 |
| 环顾与缩放 | 拖动画面，滚轮或双指缩放 |
| 飞出列车 | **F** 进入或返回，**WASD** 移动，**Q / E** 下降或上升，按住 **Shift** 加速 |
| 保存风景 | **空格** 暂停，**H** 收起界面，**P** 拍照 |
| 调整节奏 | **M** 开关配乐，**?** 打开旅行指南，设置速度与画质 |

手机上点站名或机位即可切换。进入自由飞行后，左侧摇杆控制方向，右侧加减键控制高度。

## 这趟旅程如何运行

[场景与相机](public/tidebound/world.js) 用同一条曲线定位桥梁、轨道和车厢。短片把四站编成十二个镜头，每四秒换一次视角。进入 [互动版](https://eeggyy123.github.io/Sea-Train-World/tidebound/) 后，可以随时离开预设路线。

[渲染器](public/tidebound/engine.js) 优先使用 WebGL 2，也提供 [软件绘制](public/tidebound/raster.js) 和视频回放。视频回放可选站和拖动进度，自由飞行需要实时渲染。

在仓库根目录运行 `python3 -m http.server 8000 --directory public`，访问 [本地潮汐铁道](http://localhost:8000/tidebound/)。下面是同一仓库中另一段可以走进车厢的旅程。

---

# 第六站台 · 水上列车

> 下一站，海的另一边。留在窗边，听一会儿风。

[乘上列车](https://eeggyy123.github.io/Sea-Train-World/)

独立的 Three.js / WebGPU 海上列车世界，灵感来自《千与千寻》。云、海面、车厢、岛屿和声音均由代码生成，不请求外部图片、模型、字体或音频。

## 一张不必着急的车票

- **窗边 / 车厢 / 海上**：切换观察位置，拖动环顾，滚轮调整视野。
- **沉浸欣赏**：收起操作界面，按 Esc 回到旅程。
- **拍照模式**：暂停时间、调整曝光、显示构图线，保存当前画面的 PNG。
- **跟随镜头 / 暮色 / 列车声音**：自由选择旅行节奏；声音需点击开启。

推荐使用开启硬件加速的新版 Chrome 或 Edge。设备、驱动及浏览器需要支持 WebGPU；遇到提示可更新浏览器后重试。照片按当前画布分辨率导出。

## 本地出发

```sh
npm ci
npm run dev
```

`npm test` 运行旅程逻辑测试；`npm run build` 生成 `dist/index.html`，依赖内嵌，可放到任何 HTTPS 静态服务器。推送 main 后 GitHub Actions 自动发布 GitHub Pages。

**访问说明：** GitHub Pages 在中国大陆部分网络可能慢或无法连接；本项目无法保证所有网络可达。可将同一份 dist 部署到香港静态服务器并绑定自有域名，或部署到完成备案的境内托管服务。

## 致谢

云层噪声与相关渲染方法参考并改编自 [StarKnightt / golden-line](https://github.com/StarKnightt/golden-line)，保留其 [MIT 许可](LICENSE.golden-line)。这是非官方的电影致敬创作，与吉卜力工作室无关联。
