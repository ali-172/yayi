function normalizeImageUrl(input) {
  if (!input || typeof input !== "string") return "";
  const value = input.trim();
  if (!value) return "";

  if (/^data:image\//i.test(value)) return value;

  if (/^https?:\/\//i.test(value)) {
    return /\/uploads\//i.test(value) ? "" : value;
  }

  // 小程序端统一要求远端可访问地址，拦截历史本地上传路径，避免 500 报错
  if (/^\/?uploads\//i.test(value)) {
    return "";
  }

  return "";
}

function normalizeImageList(value) {
  if (Array.isArray(value)) {
    return value.map(normalizeImageUrl).filter(Boolean);
  }
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) {
        return parsed.map(normalizeImageUrl).filter(Boolean);
      }
    } catch (e) {}
    const single = normalizeImageUrl(value);
    return single ? [single] : [];
  }
  return [];
}

module.exports = {
  normalizeImageUrl,
  normalizeImageList
};
