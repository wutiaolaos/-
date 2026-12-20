# NOEMA — ART BEYOND FORM | V8.0

NOEMA 数字艺术展馆 · GitHub Pages / 静态服务器源码导出。
基于 V8 已发布版本（2026-12-19），保持原有设计、作品、交互及 KINETIC MATTER 实时三维物理装置。

## 在电脑上预览

解压整个项目，在包含 index.html 的目录打开终端。若已安装 Python 3：

```sh
python -m http.server 8000
```

在 Chrome、Edge 或其他现代浏览器打开 http://localhost:8000/ 。
Windows 也可使用 `py -m http.server 8000`。不要直接双击 index.html 运行完整版本，
ES Module 的本地 file:// 安全策略可能阻止三维模块加载。轻量版入口为 /lite/。

## 部署至 GitHub Pages

1. 在 GitHub 创建你自己的仓库（或者选择已存在的专用空仓库）。
2. 将本目录的全部内容按原有目录层级提交（index.html、.nojekyll、kinetic/、images/、fonts/ 等应位于仓库根目录）。
3. 仓库 Settings → Pages → Build and deployment，选择 Deploy from a branch，选择 main 分支、/(root)，保存。
4. 等待 Pages 显示已发布的 URL 后，打开正式站验证首页、作品详情、KINETIC MATTER、轻量版和资源加载。
   对于普通项目仓库，地址一般为 https://用户名.github.io/仓库名/；以 GitHub 显示的实际 URL 为准。

已登录 GitHub 且目标仓库为空时，也可在项目根目录使用 Git：
```sh
git init
git add .
git commit -m "Publish NOEMA V8"
git branch -M main
git remote add origin https://github.com/USERNAME/REPOSITORY.git
git push -u origin main
```
替换 USERNAME 和 REPOSITORY。若仓库已有内容，请先 clone 并合并文件，不要强制覆盖或使用 force push。
GitHub Pages 的可用性及公开范围取决于仓库与账户设置。

## 代码结构

- index.html — 主站
- style.css / edition.css — 主视觉与版式
- gallery.js / matter.js / orbit.js / exhibit.js / nave.js / edition.js — 作品、交互、动画和展厅
- kinetic/ — KINETIC MATTER，Three.js + Cannon-es + GSAP ScrollTrigger（依赖已随文件打包）
- images/ / fonts/ / bio/ — 图像、字体和展厅资源
- lite/index.html — 静态轻量展馆
- silence.html — 备用页面

本导出不需要 npm 安装或构建，部署时保留完整文件层级。所有相对路径适用于 GitHub Pages 子目录。
分享按钮已改为复制本站实际访问目录。保留第三方字体与库的原许可证和声明（见各目录 LICENSE 或版本文件）。
WebGL 效果需现代浏览器及支持 GPU；减少动态效果或不支持时提供静态/轻量方案。
原 ChatGPT Sites 站点未被修改、删除或停止。
