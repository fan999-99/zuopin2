# FAN 樊文财 · 作品集2

静态网站，`index.html` 在根目录，所有路径都是相对路径，可以直接放到 GitHub Pages（已带 `.nojekyll`）。

- `index.html`：页面结构和样式
- `app.js`：交互（首页同心圆靶场、跟着鼠标冒出的作品卡、作品索引预览、作品墙、作品页、名片翻面、FAN 鼠标）
- `data.js`：作品和简历文字（取自「FAN的折屋」原配置）
- `img/t/`：小图（720px，webp）；`img/w/`：大图（1600px，webp；视频封面另有 jpg）
- `video/`：三段宣传视频（1280px H.264）
- `interactive/bose-anjing.html`：Bose 互动页
- `fonts/`：标题字体子集（Archivo Black、思源黑体 Black 子集）

改了标题文字后，如果出现新字，需要重新做 `fonts/hei.woff2` 子集，不然新字会用系统黑体显示。
