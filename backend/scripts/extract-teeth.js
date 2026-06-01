const fs = require('fs');
const path = require('path');

// 读取SVG文件
const svgPath = path.join(__dirname, '../牙.svg');
if (!fs.existsSync(svgPath)) {
  console.error('错误: 找不到 backend/牙.svg 文件');
  process.exit(1);
}
const svgContent = fs.readFileSync(svgPath, 'utf-8');

// 创建输出目录
const outputDir = path.join(__dirname, '../teeth');
if (fs.existsSync(outputDir)) {
  // 清理旧文件
  fs.rmSync(outputDir, { recursive: true, force: true });
}
fs.mkdirSync(outputDir, { recursive: true });

// 提取viewBox
const viewBoxMatch = svgContent.match(/viewBox="([^"]+)"/);
const viewBox = viewBoxMatch ? viewBoxMatch[1] : '0 0 29700 21000';

// 匹配所有牙齿组 <g id="_xxxxx">...</g>
// 注意：这里假设牙齿的ID格式为 _数字
const toothRegex = /<g id="(_\d+)">([\s\S]*?)<\/g>/g;
let match;
const teeth = [];

console.log('正在解析 SVG...');

while ((match = toothRegex.exec(svgContent)) !== null) {
  const toothId = match[1];
  const toothContent = match[2];
  
  // 提取所有path
  const paths = toothContent.match(/<path[^>]*>/g);
  if (!paths) continue;
  
  let allPaths = '';
  let totalX = 0;
  let totalY = 0;
  let pointCount = 0;

  paths.forEach(p => {
    // 提取d属性
    const dMatch = p.match(/d="([^"]+)"/);
    if (dMatch) {
      const d = dMatch[1];
      // 提取第一个移动指令 M x y 作为参考点
      const mMatch = d.match(/M\s*([\d\.]+)\s+([\d\.]+)/);
      if (mMatch) {
        totalX += parseFloat(mMatch[1]);
        totalY += parseFloat(mMatch[2]);
        pointCount++;
      }
      // 创建只有轮廓的path (保留原有逻辑)
      allPaths += `   <path d="${d}" fill="none" stroke="#000" stroke-width="20"/>\n`;
    }
  });

  if (pointCount > 0) {
    teeth.push({
      id: toothId,
      content: allPaths,
      cx: totalX / pointCount,
      cy: totalY / pointCount
    });
  }
}

console.log(`找到 ${teeth.length} 颗牙齿。`);

if (teeth.length !== 32) {
  console.warn('警告: 找到的牙齿数量不是 32 颗，排序可能会出错。');
}

// 排序逻辑
// 1. 按 Y 坐标排序，分离上下排
teeth.sort((a, b) => a.cy - b.cy);

// 假设前一半是上排，后一半是下排
const midIndex = Math.floor(teeth.length / 2);
const upperTeeth = teeth.slice(0, midIndex);
const lowerTeeth = teeth.slice(midIndex);

console.log(`上排: ${upperTeeth.length} 颗, 下排: ${lowerTeeth.length} 颗`);

// 2. 按 X 坐标排序 (从小到大 = 从左到右)
upperTeeth.sort((a, b) => a.cx - b.cx);
lowerTeeth.sort((a, b) => a.cx - b.cx);

// 生成单独文件
const count = Math.min(upperTeeth.length, lowerTeeth.length);

for (let i = 0; i < count; i++) {
  const top = upperTeeth[i];
  const bottom = lowerTeeth[i];
  
  // 序号从1开始
  const index = i + 1;
  
  // 1. 生成上牙文件
  const topFilename = `上左${index}.svg`;
  const topSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="297mm" height="210mm">
 <g id="group_upper_${index}">
  <!-- 上牙 ${top.id} -->
  <g id="${top.id}">
${top.content}  </g>
 </g>
</svg>`;

  fs.writeFileSync(path.join(outputDir, topFilename), topSvg);
  console.log(`已生成: ${topFilename}`);

  // 2. 生成下牙文件
  const bottomFilename = `下左${index}.svg`;
  const bottomSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="297mm" height="210mm">
 <g id="group_lower_${index}">
  <!-- 下牙 ${bottom.id} -->
  <g id="${bottom.id}">
${bottom.content}  </g>
 </g>
</svg>`;

  fs.writeFileSync(path.join(outputDir, bottomFilename), bottomSvg);
  console.log(`已生成: ${bottomFilename}`);
}

console.log(`\n处理完成，共生成 ${count * 2} 个文件。`);
