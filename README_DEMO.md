# Ad Management Platform Demo

## 如何运行Demo

### 方法1：使用启动脚本（推荐）

**Mac/Linux:**
```bash
./start-server.sh
```

**Windows:**
```bash
start-server.bat
```

然后在浏览器中打开: http://localhost:8000

### 方法2：手动启动服务器

如果启动脚本无法运行，可以手动执行以下命令：

**使用Python 3:**
```bash
cd out
python3 -m http.server 8000
```

**使用Python 2:**
```bash
cd out
python -m SimpleHTTPServer 8000
```

**使用Node.js (需要先安装serve包):**
```bash
cd out
npx serve -p 8000
```

### 方法3：直接打开（有限支持）

直接双击 `out/index.html` 文件，但由于浏览器安全限制，某些功能可能无法正常使用。

**强烈建议使用方法1或方法2来获得最佳体验。**

## 系统要求

- 现代浏览器（Chrome、Firefox、Safari、Edge）
- Python 3 或 Node.js（如果使用本地服务器）

## 常见问题

**Q: 为什么不能直接双击HTML文件？**
A: Next.js静态导出使用HTTP服务器来正确加载资源。直接双击会导致CSS和JavaScript无法正确加载。

**Q: 如何停止服务器？**
A: 在运行服务器的终端窗口中按 Ctrl+C

**Q: 修改了代码后如何更新demo？**
A: 运行 `npm run build` 重新生成静态文件，然后刷新浏览器即可。

## 功能说明

- ✅ Campaigns列表页（支持平台、状态、Location筛选）
- ✅ Campaign详情页（40个campaign详情）
- ✅ Ad Groups管理
- ✅ Ads管理
- ✅ 性能趋势图表（日/周/月维度）
- ✅ 操作历史记录
- ✅ 实时Alerts预警
- ✅ 完整的交互功能
