<p align="center"><a href="https://mturacode.github.io/firstthree/"><img src="docs/film.webp" alt="A 3D film: a woman stares at you, You have 3 seconds. Then they scroll. So plan the opening." width="100%"></a></p>

<h1 align="center">firstthree</h1>

<p align="center"><a href="README.md">English</a> · <a href="https://mturacode.github.io/firstthree/">打开</a></p>

拍之前，先看到你的片子。拍之后，看到观众在哪个镜头离开。

<p align="center"><img src="docs/make.png" alt="编辑器" width="820"></p>

- **拍之前**：选人物、地点和物品，写下台词，就会变成一段 3D 小片子，有真实的运镜，每个镜头的时间按台词计算，可以保存为视频。它还会告诉你：观众第几秒知道能得到什么、静音时前 3 秒是否说清了、台词来不来得及说。
- **变成实拍**：每个 3D 画面都能变成同样构图、姿势和光线的照片，照片还能变成视频。用你自己的 OpenAI（图片）或 fal（视频）密钥，直接从浏览器发给服务商，不会保存。
- **拍之后**：拖入视频，自动切成镜头（不上传）。输入留存曲线上的几个点（如 `0:100 1:82 3:61`），真正的流失点会对应到镜头和台词。

```sh
# Claude Code, 在对话里输入
/plugin marketplace add mturacode/firstthree
/plugin install firstthree@firstthree

# Codex
codex plugin marketplace add mturacode/firstthree
codex plugin add firstthree@firstthree
```

> 给我家面包店的新面包做一个 20 秒的片子。

**效果**：1000 名观众、10% 的人在同一秒离开时，88% 能找到；平滑的曲线上误报 0.5%（模拟数据）。30 条合成视频的 145 个剪辑点找到 142 个。

它说明什么时候离开，不说明为什么，也不预测播放量。完整说明见 [English README](README.md)。MIT 许可。
