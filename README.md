# 《喜鹊谋杀案》纸艺立体书

一段 36 秒的纸艺定格动画，做成可以打开、合上、环视的立体书网页。三件套全部用 three.js 现场搭出来，没有视频文件。

![开场](preview/01-open.jpg)

> 一只喜鹊，是无端的忧愁；两只喜鹊，是小小的欢喜……七只喜鹊，藏着一个秘密。而这个秘密，永远不说。

## 在线观看

https://featon0526.github.io/magpie-murders/

拖动环视，滚轮推拉，点击画面把整本书压平再展开。

## 本地运行

ES module 走 `file://` 会被 CORS 拦死，必须起一个本地服务器：

```bash
python serve.py 4193
# 打开 http://127.0.0.1:4193
```

Windows 上直接双击 `start.cmd` 也行。

## 结构

| 文件 | 作用 |
|---|---|
| `index.html` | 页面外壳：标题卡、字幕条、三个按钮 |
| `scene.js` | 整个纸艺世界与影片时间线（约 1000 行） |
| `harness.js` | 立体书舞台：卡片、铰链、灯光、镜头、时间轴 |
| `lib/` | paperkit 纸张材质、2D 印刷、3D 折叠、纸屑生命 |
| `vendor/` | three.js r187（`three.module.js` + `three.core.js` 两个都要） |
| `serve.py` / `start.cmd` | 本地静态服务 |
| `shot.py` | Playwright 确定性截帧，`python shot.py 2.0 20.0` → `frames/` |

## 世界

教堂（中殿 + 尖塔）、庄园、四栋村舍、酒馆「THE MAGPIE」、弯曲的村道与庄园车道、前院粉笔人形、侦探、红电话亭、墓碑、紫杉与橡树、树篱、干砌石墙。全部由平面纸卡折出来：厚纸、哑光、单侧主光、世界色阴影，切口是深线加受光高光。

## 时间线

| 时间 | 内容 |
|---|---|
| 1.2 s | 标题卡浮起 |
| 4–30 s | 八行童谣字幕，七只喜鹊按行依次飞入、落在前景草地 |
| 30–36 s | 转黄昏，窗子亮起，烟囱冒烟 |

## 依赖

three.js r187（MIT）。纸张材质与立体书机制来自 [papercraft](https://github.com/xikhar/papercraft)（MIT）。
