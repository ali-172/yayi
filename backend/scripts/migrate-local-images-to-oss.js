#!/usr/bin/env node
/* eslint-disable no-console */
const path = require('path');
const fs = require('fs');
const fsp = require('fs/promises');

const ROOT_DIR = path.resolve(__dirname, '..');
const ENV_PATH = path.join(ROOT_DIR, '.env');
if (fs.existsSync(ENV_PATH)) {
  require('dotenv').config({ path: ENV_PATH });
}

const OSS = require('ali-oss');
const config = require('../src/config/config');
const {
  sequelize,
  Banner,
  Activity,
  Service,
  Store,
  Doctor,
  User,
  CustomerProfile,
  MedicalRecord,
  ExaminationReport
} = require('../src/models');

const IMAGE_EXTENSIONS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.gif',
  '.webp',
  '.bmp',
  '.svg',
  '.heic',
  '.heif'
]);

const TABLE_MAPPINGS = [
  { name: 'Banner', model: Banner, fields: [{ name: 'image_url', type: 'string' }] },
  { name: 'Activity', model: Activity, fields: [{ name: 'image_url', type: 'string' }] },
  { name: 'Service', model: Service, fields: [{ name: 'image_url', type: 'string' }] },
  { name: 'Store', model: Store, fields: [{ name: 'image_url', type: 'string' }] },
  { name: 'Doctor', model: Doctor, fields: [{ name: 'image_url', type: 'string' }] },
  { name: 'User', model: User, fields: [{ name: 'avatar', type: 'string' }] },
  { name: 'CustomerProfile', model: CustomerProfile, fields: [{ name: 'customer_avatar', type: 'string' }] },
  {
    name: 'MedicalRecord',
    model: MedicalRecord,
    fields: [{ name: 'images', type: 'json' }]
  },
  {
    name: 'ExaminationReport',
    model: ExaminationReport,
    fields: [
      { name: 'before_photos', type: 'json' },
      { name: 'after_photos', type: 'json' },
      { name: 'report_images', type: 'json' },
      { name: 'teeth_marks', type: 'json' }
    ]
  }
];

function parseArgs(argv) {
  const args = new Set(argv);
  const options = {
    apply: args.has('--apply'),
    deleteLocal: args.has('--delete-local'),
    limit: null,
    only: null
  };

  for (const arg of argv) {
    if (arg.startsWith('--limit=')) {
      const value = Number(arg.slice('--limit='.length));
      options.limit = Number.isFinite(value) && value > 0 ? value : null;
    }
    if (arg.startsWith('--only=')) {
      const value = arg.slice('--only='.length).trim();
      options.only = value ? new Set(value.split(',').map((item) => item.trim()).filter(Boolean)) : null;
    }
  }
  return options;
}

function normalizePrefix(prefix) {
  const safe = String(prefix || 'designs').replace(/^\/+/, '').replace(/\/+$/, '');
  return `${safe}/`;
}

function toPosix(value) {
  return String(value || '').replace(/\\/g, '/');
}

function extractLocalUploadRelativePath(rawValue) {
  if (!rawValue || typeof rawValue !== 'string') return null;
  const trimmed = rawValue.trim();
  if (!trimmed) return null;

  let candidatePath = trimmed;
  if (/^https?:\/\//i.test(trimmed) || /^\/\//.test(trimmed)) {
    try {
      const parsed = new URL(/^\/\//.test(trimmed) ? `https:${trimmed}` : trimmed);
      candidatePath = `${parsed.pathname || ''}${parsed.search || ''}`;
    } catch (error) {
      return null;
    }
  }

  candidatePath = toPosix(candidatePath).split(/[?#]/)[0];
  if (!candidatePath) return null;

  if (/^\/?uploads\//i.test(candidatePath)) {
    return candidatePath.replace(/^\/+/, '');
  }

  const marker = '/uploads/';
  const markerIndex = candidatePath.toLowerCase().indexOf(marker);
  if (markerIndex >= 0) {
    return candidatePath.slice(markerIndex + 1);
  }
  return null;
}

function isImagePath(relativePath) {
  const ext = path.posix.extname(relativePath).toLowerCase();
  return IMAGE_EXTENSIONS.has(ext);
}

function toPublicUrl(bucketDomain, objectKey) {
  const cleanDomain = String(bucketDomain || '').replace(/\/+$/, '');
  const encodedKey = objectKey
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  return `${cleanDomain}/${encodedKey}`;
}

function createOssClient() {
  const endpoint = config.oss.endpoint.startsWith('http')
    ? config.oss.endpoint
    : `https://${config.oss.endpoint}`;
  return new OSS({
    region: config.oss.region,
    accessKeyId: config.oss.accessKeyId,
    accessKeySecret: config.oss.accessKeySecret,
    bucket: config.oss.bucket,
    endpoint,
    secure: true
  });
}

async function fileExists(filePath) {
  try {
    await fsp.access(filePath);
    return true;
  } catch (error) {
    return false;
  }
}

function isPlainObject(value) {
  return value && typeof value === 'object' && !Array.isArray(value);
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const dryRun = !options.apply;

  if (!config.oss.bucketDomain) {
    throw new Error('缺少 OSS_BUCKET_DOMAIN，无法生成 OSS 图片地址');
  }
  if (!dryRun) {
    config.validateOssStsConfig();
  }

  const prefix = normalizePrefix(config.oss.uploadDirPrefix);
  const uploadCache = new Map();
  const migrationRecords = [];
  const missingFiles = [];
  const summary = [];
  const ossClient = dryRun ? null : createOssClient();

  const targets = TABLE_MAPPINGS.filter((item) => {
    if (!options.only) return true;
    return options.only.has(item.name);
  });

  console.log(
    `[迁移模式] ${dryRun ? 'DRY RUN（只预览，不上传不回写）' : 'APPLY（上传并回写数据库）'}`
  );
  if (options.limit) {
    console.log(`[限制] 每个模型最多处理 ${options.limit} 条记录`);
  }
  if (options.only) {
    console.log(`[范围] 仅处理: ${Array.from(options.only).join(', ')}`);
  }

  for (const target of targets) {
    const attributes = ['id', ...target.fields.map((field) => field.name)];
    const queryOptions = { attributes, order: [['id', 'ASC']] };
    if (options.limit) {
      queryOptions.limit = options.limit;
    }

    const rows = await target.model.findAll(queryOptions);
    const modelStats = {
      model: target.name,
      scanned: rows.length,
      changedRows: 0,
      migratedValues: 0
    };

    for (const row of rows) {
      const updates = {};
      for (const field of target.fields) {
        const originalValue = row.get(field.name);
        const context = {
          modelName: target.name,
          rowId: row.get('id'),
          fieldName: field.name,
          dryRun,
          prefix,
          uploadCache,
          ossClient,
          migrationRecords,
          missingFiles,
          deleteLocal: options.deleteLocal
        };

        const migrationResult =
          field.type === 'string'
            ? await migrateStringValue(originalValue, context)
            : await migrateJsonValue(originalValue, context);

        if (migrationResult.changed) {
          updates[field.name] = migrationResult.value;
          modelStats.migratedValues += migrationResult.changedCount || 1;
        }
      }

      if (Object.keys(updates).length > 0) {
        modelStats.changedRows += 1;
        if (!dryRun) {
          await row.update(updates);
        }
      }
    }

    summary.push(modelStats);
    console.log(
      `[${target.name}] 扫描 ${modelStats.scanned} 条，变更 ${modelStats.changedRows} 条，替换 ${modelStats.migratedValues} 个图片路径`
    );
  }

  const outputDir = path.join(ROOT_DIR, 'scripts', 'migration-output');
  await fsp.mkdir(outputDir, { recursive: true });
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const outputPath = path.join(outputDir, `local-images-to-oss-${timestamp}.json`);
  await fsp.writeFile(
    outputPath,
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        mode: dryRun ? 'dry-run' : 'apply',
        summary,
        missingFiles,
        migrationRecords
      },
      null,
      2
    ),
    'utf8'
  );

  console.log(`\n迁移报告已输出: ${outputPath}`);
  console.log(`总计替换路径: ${migrationRecords.length}`);
  if (missingFiles.length > 0) {
    console.warn(`缺失本地文件: ${missingFiles.length} 个（详情见迁移报告）`);
  }
}

async function migrateJsonValue(value, context) {
  if (value == null) {
    return { value, changed: false, changedCount: 0 };
  }
  if (Array.isArray(value)) {
    let changed = false;
    let changedCount = 0;
    const next = [];
    for (let index = 0; index < value.length; index += 1) {
      const result = await migrateJsonValue(value[index], context);
      next.push(result.value);
      if (result.changed) {
        changed = true;
        changedCount += result.changedCount;
      }
    }
    return { value: changed ? next : value, changed, changedCount };
  }
  if (isPlainObject(value)) {
    let changed = false;
    let changedCount = 0;
    const next = {};
    for (const [key, childValue] of Object.entries(value)) {
      const result = await migrateJsonValue(childValue, context);
      next[key] = result.value;
      if (result.changed) {
        changed = true;
        changedCount += result.changedCount;
      }
    }
    return { value: changed ? next : value, changed, changedCount };
  }

  if (typeof value === 'string') {
    const result = await migrateStringValue(value, context);
    return {
      value: result.value,
      changed: result.changed,
      changedCount: result.changed ? 1 : 0
    };
  }
  return { value, changed: false, changedCount: 0 };
}

async function migrateStringValue(value, context) {
  if (!value || typeof value !== 'string') {
    return { value, changed: false };
  }

  const relativePath = extractLocalUploadRelativePath(value);
  if (!relativePath || !isImagePath(relativePath)) {
    return { value, changed: false };
  }

  const normalizedRelativePath = toPosix(relativePath).replace(/^\/+/, '');
  const fileRelativeSuffix = normalizedRelativePath.replace(/^uploads\//i, '');
  const objectKey = `${context.prefix}migrated/local-uploads/${fileRelativeSuffix}`.replace(/\/{2,}/g, '/');
  const targetUrl = toPublicUrl(config.oss.bucketDomain, objectKey);

  if (!context.dryRun) {
    if (context.uploadCache.has(normalizedRelativePath)) {
      return { value: context.uploadCache.get(normalizedRelativePath), changed: true };
    }

    const localAbsolutePath = path.join(ROOT_DIR, normalizedRelativePath);
    const exists = await fileExists(localAbsolutePath);
    if (!exists) {
      context.missingFiles.push({
        model: context.modelName,
        id: context.rowId,
        field: context.fieldName,
        originalValue: value,
        localPath: localAbsolutePath
      });
      return { value, changed: false };
    }

    await context.ossClient.put(objectKey, localAbsolutePath);
    context.uploadCache.set(normalizedRelativePath, targetUrl);

    if (context.deleteLocal) {
      try {
        await fsp.unlink(localAbsolutePath);
      } catch (error) {
        // ignore local cleanup errors
      }
    }
  }

  context.migrationRecords.push({
    model: context.modelName,
    id: context.rowId,
    field: context.fieldName,
    from: value,
    to: targetUrl
  });

  return { value: targetUrl, changed: true };
}

main()
  .then(async () => {
    await sequelize.close();
    process.exit(0);
  })
  .catch(async (error) => {
    console.error('迁移执行失败:', error);
    try {
      await sequelize.close();
    } catch (closeError) {
      // ignore
    }
    process.exit(1);
  });
