# PDF.js 集成说明

## 当前配置

本项目使用 **CDN方式** 加载PDF.js库，无需本地下载文件。

- **PDF.js版本**：3.11.174
- **CDN地址**：https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/
- **加载文件**：
  - pdf.min.js（核心库）
  - pdf.worker.min.js（Worker线程）

## 优点

✅ 无需下载大文件（约2MB）  
✅ 自动使用最新稳定版本  
✅ CDN加速，加载速度快  
✅ 减少APP体积  

## 注意事项

⚠️ 需要网络连接才能加载PDF.js库  
⚠️ 首次加载可能需要几秒钟  
⚠️ 如果CDN不可访问，PDF预览将失败  

## 本地集成方案（可选）

如果需要离线使用或CDN不稳定，可以下载PDF.js到本地：

### 步骤1：下载PDF.js

访问官方GitHub Release页面：
https://github.com/mozilla/pdf.js/releases

下载 `pdfjs-3.11.174-dist.zip` 或更高版本

### 步骤2：解压文件

将下载的zip文件解压，得到以下目录结构：
```
pdfjs-dist/
├── build/
│   ├── pdf.js
│   ├── pdf.min.js
│   ├── pdf.worker.js
│   └── pdf.worker.min.js
└── web/
    ├── viewer.html
    ├── viewer.js
    ├── viewer.css
    └── images/
```

### 步骤3：复制文件到项目

将 `build` 目录复制到 `worker/src/static/pdfjs/` 下：
```
worker/src/static/pdfjs/
├── build/
│   ├── pdf.min.js
│   └── pdf.worker.min.js
├── viewer.html
└── README.md
```

### 步骤4：修改viewer.html

将 `viewer.html` 中的CDN引用改为本地文件：

**修改前**：
```html
<script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
```

**修改后**：
```html
<script src="./build/pdf.min.js"></script>
```

**修改前**：
```javascript
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
```

**修改后**：
```javascript
pdfjsLib.GlobalWorkerOptions.workerSrc = './build/pdf.worker.min.js';
```

### 步骤5：重新编译项目

```bash
npm run dev:app
# 或
npm run build:app
```

## 文件大小参考

- `pdf.min.js`：约 800KB
- `pdf.worker.min.js`：约 1.2MB
- **总计**：约 2MB

## 版本更新

如需更新PDF.js版本：

1. 访问 https://github.com/mozilla/pdf.js/releases
2. 下载最新版本
3. 替换 `build` 目录下的文件
4. 更新 `viewer.html` 中的版本号（如果使用CDN）

## 故障排查

### 问题1：PDF无法加载

**可能原因**：
- 网络连接问题
- CDN不可访问
- PDF文件URL无效

**解决方案**：
- 检查网络连接
- 切换到本地集成方案
- 验证PDF URL是否正确

### 问题2：加载速度慢

**可能原因**：
- CDN速度慢
- PDF文件过大

**解决方案**：
- 使用本地集成方案
- 优化PDF文件大小
- 添加缓存机制

### 问题3：某些PDF无法渲染

**可能原因**：
- PDF文件损坏
- PDF版本过高
- 包含不支持的特性

**解决方案**：
- 使用PDF工具修复文件
- 重新生成PDF
- 更新PDF.js到最新版本

## 技术支持

- PDF.js官方文档：https://mozilla.github.io/pdf.js/
- GitHub Issues：https://github.com/mozilla/pdf.js/issues
- API文档：https://mozilla.github.io/pdf.js/api/

## 许可证

PDF.js 使用 Apache License 2.0 开源许可证。

