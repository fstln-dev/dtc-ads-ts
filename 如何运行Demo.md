# Ad Management Platform Demo - 快速开始

## 🚀 最简单的方式（推荐）

### Windows用户：
双击运行：**`启动演示服务器.bat`**

### Mac/Linux用户：
双击运行：**`启动演示服务器.command`**

浏览器会自动打开 http://localhost:8000

---

## 📦 如何分享给其他人

直接把整个项目文件夹（包括 `out` 文件夹和启动脚本）压缩发送给接收者。

接收者解压后，只需：
1. 双击 **`启动演示服务器.bat`** (Windows) 或 **`启动演示服务器.command`** (Mac)
2. 等待浏览器自动打开
3. 开始使用demo！

---

## ⚙️ 系统要求

- Windows / Mac / Linux
- Python 3（大多数Mac/Linux系统已预装）
- 或 Node.js

如果没有Python，启动脚本会提示下载安装。

---

## 🛑 停止服务器

在运行服务器的窗口中按 `Ctrl + C`

---

## 📝 功能列表

- ✅ Campaigns列表页（支持筛选、分页）
- ✅ 40个Campaign详情页
- ✅ Ad Groups管理
- ✅ Ads管理
- ✅ 性能趋势图表（支持日/周/月切换）
- ✅ 操作历史时间线
- ✅ 实时Alerts预警系统
- ✅ 完整的交互功能

---

## ❓ 常见问题

**Q: 为什么不能直接双击HTML文件？**
A: Next.js静态导出需要HTTP服务器来正确加载资源文件（CSS、JavaScript等）。启动脚本会自动处理这个问题。

**Q: 没有Python怎么办？**
A: 大多数Mac/Linux系统已预装Python 3。Windows用户可以从 https://www.python.org/downloads/ 免费下载安装。

**Q: 占用端口8000怎么办？**
A: 打开启动脚本文件，将 `8000` 改为其他端口号（如 `8080`）。
