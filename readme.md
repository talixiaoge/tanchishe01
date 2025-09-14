# 贪吃蛇游戏 (Snake Game)

## 项目概述
一个基于HTML5 Canvas的贪吃蛇游戏，支持桌面和移动设备，具有现代化的UI设计和完整的游戏功能。

## 功能特性
- 🎮 完整的贪吃蛇游戏玩法
- 🎨 现代化的响应式UI设计
- 📱 移动端触摸控制和屏幕按钮
- 🔊 音效系统（吃食物、游戏结束、移动音效）
- ⚡ 可调节游戏速度（慢、正常、快）
- 🏆 最高分记录（使用localStorage存储）
- ⏯️ 暂停/继续功能
- 🎯 随机颜色的食物

## 安装和使用

### 方法一：直接打开（推荐）
1. 双击 `index.html` 文件在浏览器中打开

### 方法二：使用Node.js服务器
1. 确保已安装Node.js
2. 在终端运行：`node server.js`
3. 打开浏览器访问：`http://localhost:3000`

## 控制方式
- **键盘**：方向键控制移动，空格键暂停，M键切换音效
- **触摸屏**：在游戏区域滑动控制方向
- **屏幕按钮**：移动端显示方向控制按钮

## 技术栈
- HTML5 Canvas
- CSS3 (响应式设计)
- JavaScript (ES6+)
- Node.js (可选服务器)

## 开发环境
- 现代浏览器（Chrome、Firefox、Safari、Edge）
- Node.js 12+（如需使用服务器）

## 文件结构
```
tanchishe/
├── index.html      # 主页面
├── style.css       # 样式文件
├── game.js         # 游戏逻辑
├── server.js       # Node.js服务器
└── readme.md       # 项目说明
```

## 许可证
MIT License