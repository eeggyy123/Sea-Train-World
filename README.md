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
