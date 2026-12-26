# Nanyi Jiang

静态个人网站，无需安装依赖或构建。About 包含人物、星星、简介和 News。Works 暂时只显示居中的 Coming soon。

## 上传到 GitHub Pages

1. 解压后把本目录内的全部文件和 assets 文件夹上传到仓库根目录，保持目录结构。确保打开仓库就能看到 index.html。
2. 提交到 main 分支。在 Settings → Pages 中选择 Deploy from a branch，选择 main 和 /(root)，点击 Save。
3. 部署完成后，从 Pages 打开网址，检查 About、Works 和个人链接。

[GitHub Pages 发布设置说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 日常修改

- index.html 包含导航、简介、链接、News 和 Works。默认展示前 5 条，超过 5 条时自动显示展开箭头。更新 News 时复制现有新闻条目，修改日期、文字和链接。
- styles.css 控制字体、布局、星星位置和移动端样式。
- main.js 处理页面切换、星星互动和眼睛跟随。眼睛定位依赖原图尺寸，更换人物时需调整坐标。
- assets/portrait-fast.png 是人物原图。
- assets/dm-mono.ttf 是本地字体，请一并保留字体许可证 assets/OFL.txt。

## 本地检查

在本目录运行 `python3 -m http.server 8000 --bind 127.0.0.1`，访问 http://127.0.0.1:8000/ 。按 Ctrl+C 停止。直接双击源文件时，浏览器可能限制读取人物像素，影响眼睛跟随。
