/**
 * 检查报告图片生成器 - 美化版
 * 生成单张长图报告：封面页 + 治疗前后照片对比页 + 检查报告正文页
 */

const { createCanvas, loadImage } = require('canvas');
const path = require('path');
const fs = require('fs').promises;
const axios = require('axios');

// 报告尺寸配置（像素，适合A4打印）
const REPORT_WIDTH = 794;  // A4宽度 210mm -> 794px @96dpi
const REPORT_HEIGHT = 1123; // A4高度 297mm -> 1123px @96dpi
const TOTAL_HEIGHT = REPORT_HEIGHT * 5; // 五页拼接总高度（封面+检查报告+异常页+对比页+尾页）
const PADDING = 50; // 标准页边距

// 现代化医疗配色体系
const COLORS = {
  primary: '#1890FF',
  primaryDark: '#096DD9',
  primaryLight: '#E6F7FF',
  success: '#52C41A',
  warning: '#FAAD14',
  danger: '#FF4D4F',
  textMain: '#1F2329',
  textSecond: '#4E5969',
  textLight: '#86909C',
  white: '#FFFFFF',
  bg: '#F5F7FA',
  line: '#E5E6EB',
  cardShadow: 'rgba(0, 0, 0, 0.06)',
  teethNormal: '#FFFFFF',
  teethMissing: '#1890FF',
  teethAbnormal: '#FF4D4F',
  teethTreated: '#69C0FF'
};

/**
 * 下载图片并返回 Buffer
 */
async function downloadImage(url, baseUrl) {
  if (!url) return null;
  try {
    const fullUrl = url.startsWith('http') ? url : `${baseUrl}${url.startsWith('/') ? '' : '/'}${url}`;
    const response = await axios.get(fullUrl, { responseType: 'arraybuffer', timeout: 10000 });
    return Buffer.from(response.data);
  } catch (error) {
    console.error('下载图片失败:', url, error.message);
    return null;
  }
}

/**
 * 格式化日期
 */
function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
}

/**
 * 绘制圆角路径
 */
function roundRectPath(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

/**
 * 绘制带阴影的卡片背景
 */
function drawCard(ctx, x, y, width, height, radius = 12) {
  ctx.save();
  ctx.shadowColor = COLORS.cardShadow;
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 8;
  ctx.shadowOffsetX = 0;
  ctx.fillStyle = COLORS.white;
  roundRectPath(ctx, x, y, width, height, radius);
  ctx.fill();
  ctx.restore();
}

/**
 * 绘制标签/徽章
 */
function drawBadge(ctx, text, x, y, bgColor, textColor = '#FFFFFF') {
  ctx.font = 'bold 12px "Microsoft YaHei", sans-serif';
  const paddingX = 12;
  const metrics = ctx.measureText(text);
  const width = metrics.width + paddingX * 2;
  const height = 24;
  
  ctx.fillStyle = bgColor;
  roundRectPath(ctx, x, y, width, height, height / 2);
  ctx.fill();
  
  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + width / 2, y + height / 2);
}

// 牙位与文件名映射表
const TOOTH_FILE_MAP = {
  '18': '上左1.svg', '17': '上左2.svg', '16': '上左3.svg', '15': '上左4.svg',
  '14': '上左5.svg', '13': '上左6.svg', '12': '上左7.svg', '11': '上左8.svg',
  '21': '上左9.svg', '22': '上左10.svg', '23': '上左11.svg', '24': '上左12.svg',
  '25': '上左13.svg', '26': '上左14.svg', '27': '上左15.svg', '28': '上左16.svg',
  '48': '下左1.svg', '47': '下左2.svg', '46': '下左3.svg', '45': '下左4.svg',
  '44': '下左5.svg', '43': '下左6.svg', '42': '下左7.svg', '41': '下左8.svg',
  '31': '下左9.svg', '32': '下左10.svg', '33': '下左11.svg', '34': '下左12.svg',
  '35': '下左13.svg', '36': '下左14.svg', '37': '下左15.svg', '38': '下左16.svg'
};

/**
 * 读取并处理 SVG 牙齿图片
 */
async function loadAndColorSVG(toothNum, status) {
  const filename = TOOTH_FILE_MAP[toothNum];
  if (!filename) return null;

  const filePath = path.join(__dirname, '../../teeth', filename);
  
  try {
    let svgContent = await fs.readFile(filePath, 'utf-8');

    const statusStyle = {
      normal:   { fill: COLORS.teethNormal,   stroke: COLORS.primaryDark },
      missing:  { fill: COLORS.teethMissing,  stroke: COLORS.teethMissing },
      abnormal: { fill: COLORS.teethAbnormal, stroke: COLORS.teethAbnormal },
      treated:  { fill: COLORS.teethTreated,  stroke: COLORS.teethTreated }
    };

    const style = statusStyle[status] || statusStyle.normal;

    svgContent = svgContent.replace(/fill="none"/g, `fill="${style.fill}"`);
    svgContent = svgContent.replace(/stroke="#000"/g, `stroke="${style.stroke}"`);
    svgContent = svgContent.replace(/stroke-width="20"/g, 'stroke-width="30"');

    return await loadImage(Buffer.from(svgContent));
  } catch (error) {
    console.error(`加载牙齿SVG失败: ${toothNum} (${filename})`, error.message);
    return null;
  }
}


/**
 * 绘制封面页
 * @param {CanvasRenderingContext2D} ctx - 画布上下文
 * @param {number} yOffset - Y轴偏移量
 * @param {Object} data - 报告数据
 */
async function drawCoverPage(ctx, yOffset, data) {
  const centerX = REPORT_WIDTH / 2;
  
  // 1. 白色背景
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, yOffset, REPORT_WIDTH, REPORT_HEIGHT);

  // 2. 右上角点阵装饰
  ctx.fillStyle = '#E0E0E0';
  const dotStartX = REPORT_WIDTH - 200;
  const dotStartY = yOffset + 30;
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 12; col++) {
      const x = dotStartX + col * 15;
      const y = dotStartY + row * 15;
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 3. 左上角门诊LOGO文字
  ctx.fillStyle = '#666666';
  ctx.font = '20px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('门诊LOGO', PADDING, yOffset + 60);

  // 4. 大标题
  ctx.fillStyle = '#1F2329';
  ctx.font = 'bold 42px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('口腔健康评估报告', PADDING, yOffset + 160);

  // 5. 左下角流线装饰
  ctx.strokeStyle = '#D0D0D0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  // 绘制多条流线
  for (let i = 0; i < 6; i++) {
    const offsetY = i * 12;
    ctx.moveTo(0, yOffset + 650 + offsetY);
    ctx.bezierCurveTo(
      80, yOffset + 700 + offsetY,
      120, yOffset + 850 + offsetY,
      60, yOffset + 950 + offsetY
    );
  }
  ctx.stroke();

  // 6. 右侧牙齿图示区域（简化版3D效果）
  const toothCenterX = REPORT_WIDTH - 200;
  const toothCenterY = yOffset + 520;
  
  // 底座椭圆（渐变蓝色）
  const baseGradient = ctx.createLinearGradient(toothCenterX - 120, toothCenterY + 100, toothCenterX + 120, toothCenterY + 140);
  baseGradient.addColorStop(0, '#5B9BD5');
  baseGradient.addColorStop(1, '#2E75B6');
  ctx.fillStyle = baseGradient;
  ctx.beginPath();
  ctx.ellipse(toothCenterX, toothCenterY + 120, 120, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  
  // 底座上层
  ctx.fillStyle = '#7EB6E8';
  ctx.beginPath();
  ctx.ellipse(toothCenterX, toothCenterY + 100, 100, 25, 0, 0, Math.PI * 2);
  ctx.fill();

  // 牙齿主体（简化绘制）
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#B8D4E8';
  ctx.lineWidth = 2;
  
  // 牙冠
  ctx.beginPath();
  ctx.moveTo(toothCenterX - 50, toothCenterY);
  ctx.quadraticCurveTo(toothCenterX - 60, toothCenterY - 80, toothCenterX - 30, toothCenterY - 100);
  ctx.quadraticCurveTo(toothCenterX, toothCenterY - 120, toothCenterX + 30, toothCenterY - 100);
  ctx.quadraticCurveTo(toothCenterX + 60, toothCenterY - 80, toothCenterX + 50, toothCenterY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  
  // 牙根
  ctx.beginPath();
  ctx.moveTo(toothCenterX - 40, toothCenterY);
  ctx.quadraticCurveTo(toothCenterX - 35, toothCenterY + 60, toothCenterX - 25, toothCenterY + 90);
  ctx.lineTo(toothCenterX - 10, toothCenterY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  
  ctx.beginPath();
  ctx.moveTo(toothCenterX + 10, toothCenterY);
  ctx.lineTo(toothCenterX + 25, toothCenterY + 90);
  ctx.quadraticCurveTo(toothCenterX + 35, toothCenterY + 60, toothCenterX + 40, toothCenterY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 环绕光环
  ctx.strokeStyle = 'rgba(100, 180, 230, 0.5)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(toothCenterX, toothCenterY - 20, 80, 60, -0.3, 0, Math.PI * 2);
  ctx.stroke();
  
  ctx.beginPath();
  ctx.ellipse(toothCenterX, toothCenterY - 20, 90, 70, 0.3, 0, Math.PI * 2);
  ctx.stroke();

  // 7. 底部姓名卡片
  const nameCardY = yOffset + REPORT_HEIGHT - 180;
  const nameCardWidth = 280;
  const nameCardHeight = 44;
  const nameCardX = centerX - nameCardWidth / 2;
  
  // 卡片背景
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#E0E0E0';
  ctx.lineWidth = 1;
  roundRectPath(ctx, nameCardX, nameCardY, nameCardWidth, nameCardHeight, 22);
  ctx.fill();
  ctx.stroke();
  
  // 姓名文字
  ctx.fillStyle = '#666666';
  ctx.font = '16px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`姓名：${data.customerName}`, centerX, nameCardY + 28);

  // 8. 底部机构名称按钮
  const btnY = nameCardY + 60;
  const btnWidth = 320;
  const btnHeight = 48;
  const btnX = centerX - btnWidth / 2;
  
  // 渐变背景
  const btnGradient = ctx.createLinearGradient(btnX, btnY, btnX + btnWidth, btnY);
  btnGradient.addColorStop(0, '#1890FF');
  btnGradient.addColorStop(1, '#40A9FF');
  ctx.fillStyle = btnGradient;
  roundRectPath(ctx, btnX, btnY, btnWidth, btnHeight, 24);
  ctx.fill();
  
  // 机构名称
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 18px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(data.storeName || '专业口腔诊疗中心', centerX, btnY + 30);
}


/**
 * 绘制照片对比页
 * @param {CanvasRenderingContext2D} ctx - 画布上下文
 * @param {number} yOffset - Y轴偏移量
 * @param {Object} data - 报告数据
 * @param {string} baseUrl - 图片基础URL
 */
async function drawComparisonPage(ctx, yOffset, data, baseUrl) {
  // 背景
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, yOffset, REPORT_WIDTH, REPORT_HEIGHT);

  // 顶部Header
  ctx.fillStyle = COLORS.white;
  ctx.shadowColor = 'rgba(0,0,0,0.05)';
  ctx.shadowBlur = 10;
  ctx.fillRect(0, yOffset, REPORT_WIDTH, 100);
  ctx.shadowBlur = 0;

  // 标题
  ctx.fillStyle = COLORS.primary;
  ctx.fillRect(PADDING, yOffset + 35, 6, 30);
  ctx.fillStyle = COLORS.textMain;
  ctx.font = 'bold 28px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('治疗前后影像对比', PADDING + 20, yOffset + 60);

  // 客户信息小字
  ctx.fillStyle = COLORS.textLight;
  ctx.font = '14px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${data.customerName} | ${formatDate(data.examinationDate)}`, REPORT_WIDTH - PADDING, yOffset + 60);

  // 照片列表配置
  const photoTypes = ['正向位', '上牙列', '下牙列', '补牙像', '龋齿像'];
  const cardWidth = REPORT_WIDTH - PADDING * 2;
  const cardHeight = 150;
  const startY = yOffset + 120;
  const gap = 12;
  const imgSize = 120;

  for (let i = 0; i < 5; i++) {
    const y = startY + i * (cardHeight + gap);
    
    drawCard(ctx, PADDING, y, cardWidth, cardHeight, 10);

    // 标题标签
    ctx.fillStyle = COLORS.primaryLight;
    roundRectPath(ctx, PADDING + 20, y + 20, 80, 26, 4);
    ctx.fill();
    ctx.fillStyle = COLORS.primary;
    ctx.font = 'bold 14px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(photoTypes[i], PADDING + 60, y + 38);

    const centerX = REPORT_WIDTH / 2;
    const beforeX = centerX - imgSize - 60;
    const imgY = y + 20;
    
    // 治疗前标签
    ctx.fillStyle = COLORS.textSecond;
    ctx.font = '14px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('治疗前', beforeX + imgSize / 2, imgY + imgSize + 20);

    // 治疗前图片
    ctx.save();
    roundRectPath(ctx, beforeX, imgY, imgSize, imgSize, 8);
    ctx.clip();
    
    let hasBeforeImg = false;
    if (data.beforePhotos && data.beforePhotos[i]) {
      try {
        const buffer = await downloadImage(data.beforePhotos[i].url || data.beforePhotos[i], baseUrl);
        if (buffer) {
          const img = await loadImage(buffer);
          ctx.drawImage(img, beforeX, imgY, imgSize, imgSize);
          hasBeforeImg = true;
        }
      } catch(e) {}
    }
    if (!hasBeforeImg) {
      ctx.fillStyle = '#F5F5F5';
      ctx.fillRect(beforeX, imgY, imgSize, imgSize);
      ctx.fillStyle = '#CCCCCC';
      ctx.font = '12px Arial';
      ctx.fillText('无影像', beforeX + imgSize / 2, imgY + imgSize / 2);
    }
    ctx.restore();
    
    ctx.strokeStyle = '#E8E8E8';
    ctx.lineWidth = 1;
    roundRectPath(ctx, beforeX, imgY, imgSize, imgSize, 8);
    ctx.stroke();

    // 箭头
    ctx.fillStyle = COLORS.primary;
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('→', centerX, imgY + imgSize / 2);

    // 治疗后图片区域
    const afterX = centerX + 60;
    
    ctx.fillStyle = COLORS.textSecond;
    ctx.font = '14px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('治疗后', afterX + imgSize / 2, imgY + imgSize + 20);

    ctx.save();
    roundRectPath(ctx, afterX, imgY, imgSize, imgSize, 8);
    ctx.clip();
    
    let hasAfterImg = false;
    if (data.afterPhotos && data.afterPhotos[i]) {
      try {
        const buffer = await downloadImage(data.afterPhotos[i].url || data.afterPhotos[i], baseUrl);
        if (buffer) {
          const img = await loadImage(buffer);
          ctx.drawImage(img, afterX, imgY, imgSize, imgSize);
          hasAfterImg = true;
        }
      } catch(e) {}
    }
    if (!hasAfterImg) {
      ctx.fillStyle = '#F5F5F5';
      ctx.fillRect(afterX, imgY, imgSize, imgSize);
      ctx.fillStyle = '#CCCCCC';
      ctx.font = '12px Arial';
      ctx.fillText('无影像', afterX + imgSize / 2, imgY + imgSize / 2);
    }
    ctx.restore();
    
    ctx.strokeStyle = '#E8E8E8';
    ctx.lineWidth = 1;
    roundRectPath(ctx, afterX, imgY, imgSize, imgSize, 8);
    ctx.stroke();
  }

  // 医师建议卡片（移动到此页底部）
  const adviceY = startY + 5 * (cardHeight + gap) + 8;
  const adviceH = yOffset + REPORT_HEIGHT - adviceY - 30;
  drawCard(ctx, PADDING, adviceY, REPORT_WIDTH - PADDING * 2, adviceH);

  ctx.fillStyle = COLORS.primary;
  ctx.fillRect(PADDING + 15, adviceY + 20, 4, 24);

  ctx.fillStyle = COLORS.textMain;
  ctx.font = 'bold 18px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('医师诊断建议', PADDING + 30, adviceY + 40);

  ctx.fillStyle = COLORS.textSecond;
  ctx.font = '14px "Microsoft YaHei", sans-serif';
  const advice = data.doctorAdvice || '口腔状况良好，请继续保持。';
  
  const maxLineW = REPORT_WIDTH - PADDING * 2 - 60;
  let line = '';
  let adviceLineY = adviceY + 70;
  for (let i = 0; i < advice.length; i++) {
    const testLine = line + advice[i];
    if (ctx.measureText(testLine).width > maxLineW && i > 0) {
      ctx.fillText(line, PADDING + 30, adviceLineY);
      line = advice[i];
      adviceLineY += 24;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line, PADDING + 30, adviceLineY);
}


/**
 * 绘制报告正文页
 * @param {CanvasRenderingContext2D} ctx - 画布上下文
 * @param {number} yOffset - Y轴偏移量
 * @param {Object} data - 报告数据
 */
async function drawReportPage(ctx, yOffset, data) {
  // 背景
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, yOffset, REPORT_WIDTH, REPORT_HEIGHT);

  // 1. 顶部个人信息卡片
  const headerY = yOffset + 30;
  const headerH = 130;
  drawCard(ctx, PADDING, headerY, REPORT_WIDTH - PADDING * 2, headerH);
  
  const contentX = PADDING + 40;
  const contentY = headerY + 40;
  
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  
  ctx.fillStyle = COLORS.textMain;
  ctx.font = 'bold 26px "Microsoft YaHei", sans-serif';
  const nameText = data.customerName || '客户';
  const nameMetrics = ctx.measureText(nameText);
  ctx.fillText(nameText, contentX, contentY);
  
  const genderX = contentX + nameMetrics.width + 15;
  const genderText = data.customerGender || '未知';
  drawBadge(ctx, genderText, genderX, contentY - 12, COLORS.primaryLight, COLORS.primary);
  
  const badgeW = ctx.measureText(genderText).width + 24;
  const ageX = genderX + badgeW + 20;
  ctx.fillStyle = COLORS.textLight;
  ctx.font = '16px "Microsoft YaHei", sans-serif';
  ctx.fillText(`${data.customerAge || '--'}岁`, ageX, contentY);

  const lineY = contentY + 35;
  ctx.strokeStyle = '#F5F5F5';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(contentX, lineY);
  ctx.lineTo(REPORT_WIDTH - PADDING - 40, lineY);
  ctx.stroke();
  
  const infoY = lineY + 35;
  ctx.font = '14px "Microsoft YaHei", sans-serif';
  ctx.fillStyle = COLORS.textSecond;
  
  const col1 = contentX + 60;
  const col2 = contentX + 300;
  const col3 = contentX + 540;
  
  ctx.fillText(`检查时间：${formatDate(data.examinationDate)}`, col1, infoY);
  ctx.fillText(`机构：${data.storeName || '未填写'}`, col2, infoY);
  
  let complaint = data.chiefComplaint || '常规检查';
  if (complaint.length > 12) complaint = complaint.substring(0, 12) + '...';
  ctx.fillText(`主诉：${complaint}`, col3, infoY);

  // 2. 评分卡片
  const ratingY = headerY + headerH + 20;
  const ratingH = 120;
  drawCard(ctx, PADDING, ratingY, REPORT_WIDTH - PADDING * 2, ratingH);
  
  ctx.fillStyle = COLORS.textMain;
  ctx.font = 'bold 18px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('检查评分', PADDING + 40, ratingY + 40);

  const levels = ['注意', '及格', '良好', '健康'];
  const levelColors = [COLORS.danger, COLORS.warning, '#52C41A', COLORS.primary];
  
  const barX = PADDING + 40;
  const barY = ratingY + 65;
  const barGap = 15;
  const totalBarW = REPORT_WIDTH - PADDING * 2 - 80;
  const blockW = (totalBarW - barGap * (levels.length - 1)) / levels.length;
  const blockH = 35;

  levels.forEach((level, i) => {
    const bx = barX + (blockW + barGap) * i;
    const isActive = level === data.rating;
    
    ctx.fillStyle = isActive ? levelColors[i] : '#F5F7FA';
    roundRectPath(ctx, bx, barY, blockW, blockH, 6);
    ctx.fill();
    
    ctx.fillStyle = isActive ? COLORS.white : COLORS.textSecond;
    ctx.font = isActive ? 'bold 16px "Microsoft YaHei"' : '14px "Microsoft YaHei"';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(level, bx + blockW / 2, barY + blockH / 2);
  });

  // 3. 统计数据卡片
  const statsY = ratingY + ratingH + 20;
  const statCardW = (REPORT_WIDTH - PADDING * 2 - 20) / 3;
  
  const stats = [
    { label: '现有牙齿', val: data.teethStats.currentTeeth, color: COLORS.primary },
    { label: '缺失牙齿', val: data.teethStats.missingCount, color: COLORS.teethMissing },
    { label: '需要治疗', val: data.teethStats.damagedCount, color: COLORS.danger },
  ];

  stats.forEach((stat, i) => {
    const sx = PADDING + i * (statCardW + 10);
    drawCard(ctx, sx, statsY, statCardW, 90);
    
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.textLight;
    ctx.font = '14px "Microsoft YaHei", sans-serif';
    ctx.fillText(stat.label, sx + statCardW/2, statsY + 30);
    
    ctx.fillStyle = stat.color;
    ctx.font = 'bold 32px Arial';
    ctx.fillText(stat.val, sx + statCardW/2, statsY + 70);
  });

  // 4. 牙齿图示区
  const teethY = statsY + 110;
  const teethH = 420;
  drawCard(ctx, PADDING, teethY, REPORT_WIDTH - PADDING * 2, teethH);
  
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.textMain;
  ctx.font = 'bold 16px "Microsoft YaHei", sans-serif';
  ctx.fillText('全口牙位图', PADDING + 40, teethY + 40);
  
  // 图例
  const legendX = PADDING + 160;
  const legendY = teethY + 35;
  const legendItems = [
    { l: '正常', c: COLORS.teethNormal, b: COLORS.textLight },
    { l: '缺失', c: COLORS.teethMissing, b: COLORS.teethMissing },
    { l: '异常', c: COLORS.teethAbnormal, b: COLORS.teethAbnormal }
  ];
  
  legendItems.forEach((item, i) => {
    const lx = legendX + i * 80;
    ctx.fillStyle = item.c;
    ctx.strokeStyle = item.b === COLORS.textLight ? '#DDD' : item.b;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(lx, legendY, 6, 0, Math.PI*2);
    ctx.fill();
    ctx.stroke();
    
    ctx.fillStyle = COLORS.textSecond;
    ctx.font = '12px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(item.l, lx + 12, legendY + 4);
  });

  // 绘制牙齿
  const containerW = REPORT_WIDTH - PADDING * 2 - 40;
  const containerH = teethH - 80;
  const containerX = PADDING + 20;
  const containerY = teethY + 70;

  const svgW = 29700;
  const svgH = 21000;
  const baseScale = Math.min(containerW / svgW, containerH / svgH);
  const zoomFactor = 2.5;
  const scale = baseScale * zoomFactor;

  const drawW = svgW * scale;
  const drawH = svgH * scale;
  const drawX = containerX + (containerW - drawW) / 2;
  const drawY = containerY + (containerH - drawH) / 2;

  const allTeethNums = Object.keys(TOOTH_FILE_MAP);
  
  const toothImages = await Promise.all(
    allTeethNums.map(async (num) => {
      const mark = data.teethMarks[num] || { status: 'normal' };
      const img = await loadAndColorSVG(num, mark.status);
      return { img };
    })
  );

  ctx.save();
  ctx.beginPath();
  ctx.rect(containerX, containerY, containerW, containerH);
  ctx.clip();

  toothImages.forEach(({ img }) => {
    if (img) {
      ctx.drawImage(img, drawX, drawY, drawW, drawH);
    }
  });
  ctx.restore();
  
  // 十字线分割
  ctx.strokeStyle = '#EEE';
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(REPORT_WIDTH / 2, containerY);
  ctx.lineTo(REPORT_WIDTH / 2, containerY + containerH);
  const visualCenterY = containerY + containerH / 2;
  ctx.moveTo(containerX, visualCenterY);
  ctx.lineTo(containerX + containerW, visualCenterY);
  ctx.stroke();
  ctx.setLineDash([]);

  // 底部Footer
  ctx.fillStyle = COLORS.textLight;
  ctx.font = '12px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('本报告由系统自动生成 · 仅供临床参考', REPORT_WIDTH / 2, yOffset + REPORT_HEIGHT - 20);
}


/**
 * 绘制异常页
 * @param {CanvasRenderingContext2D} ctx - 画布上下文
 * @param {number} yOffset - Y轴偏移量
 * @param {Object} data - 报告数据
 * @param {string} baseUrl - 图片基础URL
 */
async function drawAbnormalPage(ctx, yOffset, data, baseUrl) {
  // 背景
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, yOffset, REPORT_WIDTH, REPORT_HEIGHT);

  // 顶部Header
  ctx.fillStyle = COLORS.white;
  ctx.shadowColor = 'rgba(0,0,0,0.05)';
  ctx.shadowBlur = 10;
  ctx.fillRect(0, yOffset, REPORT_WIDTH, 100);
  ctx.shadowBlur = 0;

  // 标题
  ctx.fillStyle = COLORS.primary;
  ctx.fillRect(PADDING, yOffset + 35, 6, 30);
  ctx.fillStyle = COLORS.textMain;
  ctx.font = 'bold 28px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('以下口腔问题需要注意', PADDING + 20, yOffset + 60);

  // 客户信息小字
  ctx.fillStyle = COLORS.textLight;
  ctx.font = '14px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${data.customerName} | ${formatDate(data.examinationDate)}`, REPORT_WIDTH - PADDING, yOffset + 60);

  // 获取异常原因统计
  const abnormalReasons = data.teethStats.abnormalReasons || [];

  const cardWidth = REPORT_WIDTH - PADDING * 2;
  let currentY = yOffset + 120;
  
  // 异常原因颜色列表（循环使用）
  const reasonColors = [
    '#00CED1', // 青色
    '#FFD700', // 金色
    '#32CD32', // 绿色
    '#FF6B6B', // 红色
    '#9370DB', // 紫色
    '#FF8C00', // 橙色
    '#20B2AA', // 浅海绿
    '#FF69B4', // 粉色
  ];
  
  // 为每个异常原因分配颜色
  const reasonColorMap = {};
  abnormalReasons.forEach((item, index) => {
    reasonColorMap[item.reason] = reasonColors[index % reasonColors.length];
  });
  
  if (abnormalReasons.length === 0) {
    // 无异常情况
    const emptyCardH = 100;
    drawCard(ctx, PADDING, currentY, cardWidth, emptyCardH, 10);
    ctx.fillStyle = COLORS.textLight;
    ctx.font = '16px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('暂无异常信息', REPORT_WIDTH / 2, currentY + emptyCardH / 2);
  } else {
    // 异常原因列表卡片（美化版：彩色圆点 + 名称 + 颗数）
    const reasonListH = 50;
    drawCard(ctx, PADDING, currentY, cardWidth, reasonListH, 10);
    
    // 横向排列所有异常原因
    ctx.font = '16px "Microsoft YaHei", sans-serif';
    let reasonX = PADDING + 25;
    const reasonY = currentY + 32;
    
    for (let i = 0; i < abnormalReasons.length; i++) {
      const item = abnormalReasons[i];
      const color = reasonColorMap[item.reason];
      
      // 彩色圆点
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(reasonX, reasonY - 4, 5, 0, Math.PI * 2);
      ctx.fill();
      reasonX += 12;
      
      // 异常原因名称（使用对应颜色）
      ctx.fillStyle = color;
      ctx.textAlign = 'left';
      const reasonText = `${item.reason} ${item.count}颗`;
      ctx.fillText(reasonText, reasonX, reasonY);
      reasonX += ctx.measureText(reasonText).width + 30;
    }
    
    currentY += reasonListH + 20;

    // 收集所有图片及其对应的异常原因
    const allImages = [];
    for (const reasonItem of abnormalReasons) {
      if (reasonItem.images && reasonItem.images.length > 0) {
        for (const imgUrl of reasonItem.images) {
          allImages.push({ url: imgUrl, reason: reasonItem.reason });
        }
      }
    }

    // 图片区域卡片
    if (allImages.length > 0) {
      const imgSize = 160;
      const imgGap = 20;
      const imgsPerRow = 4;
      const rowCount = Math.ceil(allImages.length / imgsPerRow);
      const imgCardH = rowCount * (imgSize + 40) + 30;
      
      drawCard(ctx, PADDING, currentY, cardWidth, imgCardH, 10);
      
      const imgStartX = PADDING + 20;
      const imgStartY = currentY + 20;
      
      for (let i = 0; i < allImages.length; i++) {
        const row = Math.floor(i / imgsPerRow);
        const col = i % imgsPerRow;
        const imgX = imgStartX + col * (imgSize + imgGap);
        const imgY = imgStartY + row * (imgSize + 40);
        
        // 检查是否超出页面
        if (imgY + imgSize > yOffset + REPORT_HEIGHT - 50) {
          break;
        }
        
        // 绘制图片
        ctx.save();
        roundRectPath(ctx, imgX, imgY, imgSize, imgSize, 8);
        ctx.clip();
        
        try {
          const buffer = await downloadImage(allImages[i].url, baseUrl);
          if (buffer) {
            const img = await loadImage(buffer);
            // 保持图片比例，居中裁剪
            const imgRatio = img.width / img.height;
            let drawW = imgSize;
            let drawH = imgSize;
            let drawX = imgX;
            let drawY = imgY;
            
            if (imgRatio > 1) {
              drawW = imgSize * imgRatio;
              drawX = imgX - (drawW - imgSize) / 2;
            } else {
              drawH = imgSize / imgRatio;
              drawY = imgY - (drawH - imgSize) / 2;
            }
            
            ctx.drawImage(img, drawX, drawY, drawW, drawH);
          } else {
            ctx.fillStyle = '#F5F5F5';
            ctx.fillRect(imgX, imgY, imgSize, imgSize);
          }
        } catch (e) {
          ctx.fillStyle = '#F5F5F5';
          ctx.fillRect(imgX, imgY, imgSize, imgSize);
        }
        ctx.restore();
        
        // 图片边框
        ctx.strokeStyle = '#E8E8E8';
        ctx.lineWidth = 1;
        roundRectPath(ctx, imgX, imgY, imgSize, imgSize, 8);
        ctx.stroke();
        
        // 右上角异常原因标签（使用对应颜色）
        const labelText = allImages[i].reason;
        const labelColor = reasonColorMap[labelText] || COLORS.danger;
        ctx.font = '12px "Microsoft YaHei", sans-serif';
        const labelW = ctx.measureText(labelText).width + 20;
        const labelH = 24;
        const labelX = imgX + imgSize - labelW - 8;
        const labelY = imgY + 8;
        
        // 标签背景（使用对应颜色）
        ctx.fillStyle = labelColor;
        roundRectPath(ctx, labelX, labelY, labelW, labelH, 6);
        ctx.fill();
        
        // 判断背景颜色亮度，决定文字颜色
        // 浅色背景（如黄色、浅绿）用深色文字，深色背景用白色文字
        const isLightColor = (color) => {
          const hex = color.replace('#', '');
          const r = parseInt(hex.substr(0, 2), 16);
          const g = parseInt(hex.substr(2, 2), 16);
          const b = parseInt(hex.substr(4, 2), 16);
          // 计算亮度
          const brightness = (r * 299 + g * 587 + b * 114) / 1000;
          return brightness > 160;
        };
        
        // 标签文字
        ctx.fillStyle = isLightColor(labelColor) ? '#333333' : '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(labelText, labelX + labelW / 2, labelY + labelH / 2);
        ctx.textBaseline = 'alphabetic'; // 恢复默认
      }
    } else {
      // 无图片情况
      const noImgCardH = 80;
      drawCard(ctx, PADDING, currentY, cardWidth, noImgCardH, 10);
      ctx.fillStyle = COLORS.textLight;
      ctx.font = '14px "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('暂无异常图片', REPORT_WIDTH / 2, currentY + noImgCardH / 2);
    }
  }

  // 底部Footer
  ctx.fillStyle = COLORS.textLight;
  ctx.font = '12px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('本报告由系统自动生成 · 仅供临床参考', REPORT_WIDTH / 2, yOffset + REPORT_HEIGHT - 20);
}


/**
 * 绘制尾页（固定图片）
 * @param {CanvasRenderingContext2D} ctx - 画布上下文
 * @param {number} yOffset - Y轴偏移量
 */
async function drawFooterPage(ctx, yOffset) {
  // 白色背景
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, yOffset, REPORT_WIDTH, REPORT_HEIGHT);

  try {
    // 加载尾部固定图片
    const footerImagePath = path.join(__dirname, '../../weibu.png');
    const footerImage = await loadImage(footerImagePath);
    
    // 计算图片绘制尺寸（保持宽高比，适应页面宽度）
    const imgRatio = footerImage.height / footerImage.width;
    const drawWidth = REPORT_WIDTH;
    const drawHeight = drawWidth * imgRatio;
    
    // 如果图片高度超过页面高度，则按页面高度缩放
    if (drawHeight > REPORT_HEIGHT) {
      const scale = REPORT_HEIGHT / drawHeight;
      const finalWidth = drawWidth * scale;
      const finalHeight = REPORT_HEIGHT;
      const offsetX = (REPORT_WIDTH - finalWidth) / 2;
      ctx.drawImage(footerImage, offsetX, yOffset, finalWidth, finalHeight);
    } else {
      // 垂直居中绘制
      const offsetY = yOffset + (REPORT_HEIGHT - drawHeight) / 2;
      ctx.drawImage(footerImage, 0, offsetY, drawWidth, drawHeight);
    }
  } catch (error) {
    console.error('加载尾页图片失败:', error.message);
    // 如果图片加载失败，显示占位文字
    ctx.fillStyle = COLORS.textLight;
    ctx.font = '16px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('尾页内容', REPORT_WIDTH / 2, yOffset + REPORT_HEIGHT / 2);
  }
}


/**
 * 生成检查报告长图（单张拼接图）
 * @param {Object} data - 报告数据
 * @param {string} outputDir - 输出目录
 * @param {string} filenamePrefix - 文件名前缀
 * @returns {Promise<{success: boolean, imagePath?: string, message?: string}>}
 */
async function generateCombinedExaminationReport(data, outputDir, filenamePrefix) {
  try {
    // 确保输出目录存在
    await fs.mkdir(outputDir, { recursive: true });

    // 创建长画布（四页拼接）
    const canvas = createCanvas(REPORT_WIDTH, TOTAL_HEIGHT);
    const ctx = canvas.getContext('2d');

    // 依次绘制五个页面
    await drawCoverPage(ctx, 0, data);
    await drawReportPage(ctx, REPORT_HEIGHT, data);
    await drawAbnormalPage(ctx, REPORT_HEIGHT * 2, data, data.baseUrl);
    await drawComparisonPage(ctx, REPORT_HEIGHT * 3, data, data.baseUrl);
    await drawFooterPage(ctx, REPORT_HEIGHT * 4);

    // 保存为单张长图
    const outputPath = path.join(outputDir, `${filenamePrefix}_report.png`);
    const buffer = canvas.toBuffer('image/png');
    await fs.writeFile(outputPath, buffer);

    return {
      success: true,
      imagePath: outputPath
    };
  } catch (error) {
    console.error('生成检查报告长图失败:', error);
    return {
      success: false,
      message: error.message
    };
  }
}

/**
 * 生成检查报告图片（3页分离版本，保持向后兼容）
 * @deprecated 建议使用 generateCombinedExaminationReport
 */
async function generateExaminationReportImages(data, outputDir, filenamePrefix) {
  try {
    await fs.mkdir(outputDir, { recursive: true });

    const imagePaths = [];

    // 封面页
    const coverCanvas = createCanvas(REPORT_WIDTH, REPORT_HEIGHT);
    const coverCtx = coverCanvas.getContext('2d');
    await drawCoverPage(coverCtx, 0, data);
    const coverPath = path.join(outputDir, `${filenamePrefix}_1_cover.png`);
    await fs.writeFile(coverPath, coverCanvas.toBuffer('image/png'));
    imagePaths.push(coverPath);

    // 对比页
    const compCanvas = createCanvas(REPORT_WIDTH, REPORT_HEIGHT);
    const compCtx = compCanvas.getContext('2d');
    await drawComparisonPage(compCtx, 0, data, data.baseUrl);
    const comparisonPath = path.join(outputDir, `${filenamePrefix}_2_comparison.png`);
    await fs.writeFile(comparisonPath, compCanvas.toBuffer('image/png'));
    imagePaths.push(comparisonPath);

    // 报告正文页
    const reportCanvas = createCanvas(REPORT_WIDTH, REPORT_HEIGHT);
    const reportCtx = reportCanvas.getContext('2d');
    await drawReportPage(reportCtx, 0, data);
    const reportPath = path.join(outputDir, `${filenamePrefix}_3_report.png`);
    await fs.writeFile(reportPath, reportCanvas.toBuffer('image/png'));
    imagePaths.push(reportPath);

    return {
      success: true,
      imagePaths
    };
  } catch (error) {
    console.error('生成检查报告图片失败:', error);
    return {
      success: false,
      message: error.message
    };
  }
}

module.exports = {
  generateCombinedExaminationReport,
  generateExaminationReportImages // 保持向后兼容
};
