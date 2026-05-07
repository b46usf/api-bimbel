#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const DEFAULT_SCHEMA_PATH = 'prisma/schema.prisma';
const DEFAULT_OUTPUT_PATH = 'src/generated-resources';

const SCALAR_TYPES = new Set([
  'String',
  'Int',
  'BigInt',
  'Float',
  'Decimal',
  'Boolean',
  'DateTime',
  'Json',
  'Bytes',
]);

const SENSITIVE_FIELD_REGEX =
  /(email|phone|mobile|contact|address|password|secret|token|otp|pin|nik|npwp|passport|card|account|iban|bank)/i;
const WRITE_ONLY_FIELD_REGEX = /(password|secret|token|hash|otp|pin)/i;

function parseArgs(argv) {
  const options = {
    all: false,
    models: [],
    force: false,
    dryRun: process.env.npm_config_dry_run === 'true' || process.env.npm_config_dry_run === '1',
    register: true,
    includeExisting: false,
    schemaPath: DEFAULT_SCHEMA_PATH,
    outputPath: DEFAULT_OUTPUT_PATH,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    switch (arg) {
      case '--all':
        options.all = true;
        break;
      case '--model':
      case '-m': {
        const value = argv[i + 1];
        if (!value) {
          throw new Error('Missing value for --model');
        }
        options.models.push(...value.split(',').map((item) => item.trim()).filter(Boolean));
        i += 1;
        break;
      }
      case '--force':
        options.force = true;
        break;
      case '--dry-run':
      case '--preview':
        options.dryRun = true;
        break;
      case '--schema': {
        const value = argv[i + 1];
        if (!value) {
          throw new Error('Missing value for --schema');
        }
        options.schemaPath = value;
        i += 1;
        break;
      }
      case '--out': {
        const value = argv[i + 1];
        if (!value) {
          throw new Error('Missing value for --out');
        }
        options.outputPath = value;
        i += 1;
        break;
      }
      case '--register':
        options.register = true;
        break;
      case '--no-register':
        options.register = false;
        break;
      case '--include-existing':
        options.includeExisting = true;
        break;
      case '--help':
      case '-h':
        printHelp();
        process.exit(0);
      default:
        throw new Error(`Unknown argument: ${arg}`);
    }
  }

  if (options.models.length > 0) {
    options.all = false;
  }

  if (!options.all && options.models.length === 0) {
    options.all = true;
  }

  return options;
}

function printHelp() {
  console.log(`Usage: node scripts/scaffold-prisma-resources.mjs [options]

Options:
  --all                        Generate all models with single-field @id
  --model, -m <ModelA,ModelB>  Generate specific model(s)
  --force                      Overwrite existing generated resource folders
  --dry-run, --preview         Preview only, do not write files
  --schema <path>              Prisma schema path (default: prisma/schema.prisma)
  --out <path>                 Output directory (default: src/generated-resources)
  --register                   Inject GeneratedResourcesModule into AppModule (default)
  --no-register                Do not modify AppModule
  --include-existing           Also generate resources that already exist in src/*
  --help, -h                   Show this help
`);
}

function stripInlineComment(line) {
  const idx = line.indexOf('//');
  if (idx < 0) return line;
  return line.slice(0, idx);
}

function parseSchema(schemaContent) {
  const models = [];
  const modelRegex = /\bmodel\s+([A-Za-z_][A-Za-z0-9_]*)\s*\{([\s\S]*?)\r?\n\}/g;

  let match = modelRegex.exec(schemaContent);
  while (match) {
    const modelName = match[1];
    const block = match[2];
    const lines = block.split(/\r?\n/);
    const fields = [];
    const modelAttributes = [];

    for (const rawLine of lines) {
      const line = stripInlineComment(rawLine).trim();
      if (!line) continue;
      if (line.startsWith('@@')) {
        modelAttributes.push(line);
        continue;
      }
      if (line.startsWith('@')) continue;

      const tokens = line.split(/\s+/);
      if (tokens.length < 2) continue;

      const fieldName = tokens[0];
      const typeToken = tokens[1];
      if (typeToken.startsWith('@')) continue;

      const attrs = tokens.slice(2).join(' ');
      const isOptional = typeToken.endsWith('?');
      const isArray = typeToken.endsWith('[]');
      const baseType = typeToken.replace(/\?$/, '').replace(/\[\]$/, '');
      const isScalar = SCALAR_TYPES.has(baseType);

      fields.push({
        name: fieldName,
        type: baseType,
        isOptional,
        isArray,
        isScalar,
        attributes: attrs,
        isId: attrs.includes('@id'),
        hasDefault: attrs.includes('@default('),
        isUpdatedAt: attrs.includes('@updatedAt'),
        isUnique: attrs.includes('@unique'),
        isDbUuid: attrs.includes('@db.Uuid'),
      });
    }

    models.push({
      name: modelName,
      fields,
      modelAttributes,
      hasCompositeId: modelAttributes.some((item) => item.startsWith('@@id(')),
    });

    match = modelRegex.exec(schemaContent);
  }

  return models;
}

function pluralizeWord(word) {
  if (/quiz$/i.test(word)) return `${word}zes`;
  if (/(s|x|z|ch|sh)$/i.test(word)) return `${word}es`;
  if (/[^aeiou]y$/i.test(word)) return `${word.slice(0, -1)}ies`;
  return `${word}s`;
}

function toKebabCase(value) {
  return value
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .toLowerCase();
}

function pluralizeKebab(value) {
  const pieces = value.split('-');
  const last = pieces[pieces.length - 1];
  pieces[pieces.length - 1] = pluralizeWord(last);
  return pieces.join('-');
}

function pascalFromKebab(value) {
  return value
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}

function isSensitiveField(fieldName) {
  return SENSITIVE_FIELD_REGEX.test(fieldName);
}

function isWriteOnlyField(fieldName) {
  return WRITE_ONLY_FIELD_REGEX.test(fieldName);
}

function getMutableScalarFields(model) {
  return model.fields.filter((field) => {
    if (!field.isScalar || field.isArray) return false;
    if (field.isId || field.isUpdatedAt) return false;
    if (/^(createdAt|updatedAt)$/i.test(field.name)) return false;
    return true;
  });
}

function getSingleIdField(model) {
  const idFields = model.fields.filter((field) => field.isId && field.isScalar && !field.isArray);
  if (idFields.length !== 1) return null;
  return idFields[0];
}

function getDtoValidation(field, mode) {
  const decorators = [];
  const add = (decorator) => {
    if (!decorators.includes(decorator)) decorators.push(decorator);
  };

  const optional = mode === 'update' || field.isOptional || field.hasDefault;
  if (optional) add('IsOptional()');

  switch (field.type) {
    case 'String':
      if (/email/i.test(field.name)) {
        add('IsEmail()');
      } else if (field.isDbUuid) {
        add('IsUUID()');
      } else {
        add('IsString()');
      }
      if (!optional && !field.isDbUuid) add('IsNotEmpty()');
      return { decorators, tsType: 'string', optional };
    case 'Int':
      add('Type(() => Number)');
      add('IsInt()');
      return { decorators, tsType: 'number', optional };
    case 'Float':
    case 'Decimal':
      add('Type(() => Number)');
      add('IsNumber()');
      return { decorators, tsType: 'number', optional };
    case 'Boolean':
      add('Type(() => Boolean)');
      add('IsBoolean()');
      return { decorators, tsType: 'boolean', optional };
    case 'DateTime':
      add('IsDateString()');
      return { decorators, tsType: 'string', optional };
    case 'Json':
      add('IsObject()');
      return { decorators, tsType: 'Record<string, unknown>', optional };
    case 'BigInt':
      add('IsString()');
      if (!optional) add('IsNotEmpty()');
      return { decorators, tsType: 'string', optional };
    case 'Bytes':
      add('IsBase64()');
      return { decorators, tsType: 'string', optional };
    default:
      return { decorators, tsType: 'unknown', optional };
  }
}

function renderDtoFile(className, fields, mode) {
  const validatorImports = new Set();
  let needsTypeImport = false;
  const lines = [];

  for (const field of fields) {
    const meta = getDtoValidation(field, mode);
    for (const decorator of meta.decorators) {
      lines.push(`  @${decorator}`);
      const fnName = decorator.split('(')[0];
      if (fnName === 'Type') {
        needsTypeImport = true;
      } else {
        validatorImports.add(fnName);
      }
    }

    lines.push(`  ${field.name}${meta.optional ? '?' : ''}: ${meta.tsType};`);
    lines.push('');
  }

  if (lines.length === 0) {
    lines.push('  // No mutable scalar fields detected for this model.');
    lines.push('  // Add custom DTO fields here when needed.');
    lines.push('  placeholder?: never;');
    lines.push('');
  }

  const imports = [];
  if (validatorImports.size > 0) {
    imports.push(
      `import { ${Array.from(validatorImports).sort((a, b) => a.localeCompare(b)).join(', ')} } from 'class-validator';`,
    );
  }
  if (needsTypeImport) {
    imports.push(`import { Type } from 'class-transformer';`);
  }

  const sections = [];
  if (imports.length > 0) {
    sections.push(...imports, '');
  }
  sections.push(`export class ${className} {`, ...lines, '}');
  sections.push('');
  return sections.join('\n');
}

function getControllerIdType(idField) {
  if (idField.type === 'Int') return 'number';
  return 'string';
}

function getServiceIdType(idField) {
  if (idField.type === 'Int') return 'number';
  return 'string';
}

function getWhereUniqueValueExpr(idField, idParamName) {
  switch (idField.type) {
    case 'BigInt':
      return `BigInt(${idParamName})`;
    case 'DateTime':
      return `new Date(${idParamName})`;
    case 'Float':
    case 'Decimal':
      return `Number(${idParamName})`;
    case 'Boolean':
      return `${idParamName} === 'true'`;
    default:
      return idParamName;
  }
}

function renderControllerFile(meta) {
  const parseIntNeeded = meta.idField.type === 'Int';
  const encryptDecorator = meta.encryptFields.length
    ? `  @EncryptFields([${meta.encryptFields.map((field) => `'${field}'`).join(', ')}])\n`
    : '';

  const imports = [
    `import { Body, Controller, Delete, Get, Param, Post, Put, UseGuards${
      parseIntNeeded ? ', ParseIntPipe' : ''
    } } from '@nestjs/common';`,
    `import { AuthGuard } from '@nestjs/passport';`,
    `import { ${meta.createDtoClass} } from './dto/${meta.createDtoFile}';`,
    `import { ${meta.updateDtoClass} } from './dto/${meta.updateDtoFile}';`,
    `import { ${meta.serviceClass} } from './${meta.serviceFile}';`,
  ];

  if (meta.encryptFields.length) {
    imports.push(`import { EncryptFields } from '../../decorators/encrypt-fields.decorator';`);
  }

  const idParamType = getControllerIdType(meta.idField);
  const idParamDecorator = parseIntNeeded
    ? `@Param('${meta.idField.name}', ParseIntPipe) ${meta.idField.name}: ${idParamType}`
    : `@Param('${meta.idField.name}') ${meta.idField.name}: ${idParamType}`;

  return `${imports.join('\n')}

@UseGuards(AuthGuard('jwt'))
@Controller('${meta.routePath}')
export class ${meta.controllerClass} {
  constructor(private readonly service: ${meta.serviceClass}) {}

  @Post()
${encryptDecorator}  async create(@Body() body: ${meta.createDtoClass}) {
    return this.service.create(body);
  }

  @Get()
${encryptDecorator}  async findAll() {
    return this.service.findAll();
  }

  @Get(':${meta.idField.name}')
${encryptDecorator}  async findOne(${idParamDecorator}) {
    return this.service.findOne(${meta.idField.name});
  }

  @Put(':${meta.idField.name}')
${encryptDecorator}  async update(${idParamDecorator}, @Body() body: ${meta.updateDtoClass}) {
    return this.service.update(${meta.idField.name}, body);
  }

  @Delete(':${meta.idField.name}')
  async remove(${idParamDecorator}) {
    return this.service.remove(${meta.idField.name});
  }
}
`;
}

function renderServiceFile(meta) {
  const serviceIdType = getServiceIdType(meta.idField);
  const whereUniqueValueExpr = getWhereUniqueValueExpr(meta.idField, meta.idField.name);

  const deleteSensitiveLines = meta.writeOnlyFields.map((field) => `    delete out.${field};`);

  return `import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { ${meta.createDtoClass} } from './dto/${meta.createDtoFile}';
import { ${meta.updateDtoClass} } from './dto/${meta.updateDtoFile}';

@Injectable()
export class ${meta.serviceClass} {
  constructor(private readonly prisma: PrismaService) {}

  private get client(): any {
    return (this.prisma as any).${meta.clientProperty};
  }

  async create(dto: ${meta.createDtoClass}) {
    await this.enforceCreateRules(dto);
    const created = await this.client.create({
      data: dto,
    });
    return this.sanitize(created);
  }

  async findAll() {
    const items = await this.client.findMany();
    return items.map((item: any) => this.sanitize(item));
  }

  async findOne(${meta.idField.name}: ${serviceIdType}) {
    const item = await this.client.findUnique({
      where: this.toWhereUnique(${meta.idField.name}),
    });
    if (!item) {
      throw new NotFoundException('${meta.modelName} not found');
    }
    return this.sanitize(item);
  }

  async update(${meta.idField.name}: ${serviceIdType}, dto: ${meta.updateDtoClass}) {
    await this.findOne(${meta.idField.name});
    await this.enforceUpdateRules(${meta.idField.name}, dto);
    const updated = await this.client.update({
      where: this.toWhereUnique(${meta.idField.name}),
      data: dto,
    });
    return this.sanitize(updated);
  }

  async remove(${meta.idField.name}: ${serviceIdType}) {
    await this.findOne(${meta.idField.name});
    await this.client.delete({
      where: this.toWhereUnique(${meta.idField.name}),
    });
    return { ok: true };
  }

  private toWhereUnique(${meta.idField.name}: ${serviceIdType}) {
    return { ${meta.idField.name}: ${whereUniqueValueExpr} };
  }

  private sanitize(entity: any) {
    if (!entity || typeof entity !== 'object') {
      return entity;
    }
    const out: any = { ...entity };
${deleteSensitiveLines.length > 0 ? `${deleteSensitiveLines.join('\n')}\n` : ''}    return out;
  }

  private async enforceCreateRules(_dto: ${meta.createDtoClass}): Promise<void> {
    // TODO(business-rules): add create-time domain checks, permissions, and invariants.
  }

  private async enforceUpdateRules(
    _${meta.idField.name}: ${serviceIdType},
    _dto: ${meta.updateDtoClass},
  ): Promise<void> {
    // TODO(business-rules): add update-time domain checks and allowed state transitions.
  }
}
`;
}

function renderModuleFile(meta) {
  return `import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { ${meta.controllerClass} } from './${meta.controllerFile}';
import { ${meta.serviceClass} } from './${meta.serviceFile}';

@Module({
  controllers: [${meta.controllerClass}],
  providers: [${meta.serviceClass}, PrismaService],
  exports: [${meta.serviceClass}],
})
export class ${meta.moduleClass} {}
`;
}

function renderGeneratedResourcesModule(outputDir) {
  const moduleDirs = fs.existsSync(outputDir)
    ? fs
        .readdirSync(outputDir, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
        .sort((a, b) => a.localeCompare(b))
    : [];

  const imports = [];
  const moduleClasses = [];

  for (const dir of moduleDirs) {
    const moduleFile = path.join(outputDir, dir, `${dir}.module.ts`);
    if (!fs.existsSync(moduleFile)) continue;
    const moduleClass = `${pascalFromKebab(dir)}Module`;
    imports.push(`import { ${moduleClass} } from './${dir}/${dir}.module';`);
    moduleClasses.push(moduleClass);
  }

  const importsValue =
    moduleClasses.length > 0
      ? `\n${moduleClasses.map((moduleClass) => `    ${moduleClass},`).join('\n')}\n  `
      : '';

  return `${imports.join('\n')}
${imports.length > 0 ? '\n' : ''}import { Module } from '@nestjs/common';

@Module({
  imports: [${importsValue}],
})
export class GeneratedResourcesModule {}
`;
}

function resolveResourceMeta(model) {
  const singularKebab = toKebabCase(model.name);
  const pluralKebab = pluralizeKebab(singularKebab);
  const singularPascal = model.name;
  const pluralPascal = pluralizeWord(model.name);
  const idField = getSingleIdField(model);
  if (!idField) return null;

  const mutableScalarFields = getMutableScalarFields(model);
  const encryptFields = model.fields
    .filter((field) => field.isScalar && !field.isArray && isSensitiveField(field.name))
    .map((field) => field.name)
    .filter((field) => !isWriteOnlyField(field));

  const writeOnlyFields = model.fields
    .filter((field) => field.isScalar && !field.isArray && isWriteOnlyField(field.name))
    .map((field) => field.name);

  const createDtoClass = `Create${singularPascal}Dto`;
  const updateDtoClass = `Update${singularPascal}Dto`;

  return {
    modelName: model.name,
    routePath: pluralKebab,
    resourceDirName: pluralKebab,
    idField,
    clientProperty: model.name.charAt(0).toLowerCase() + model.name.slice(1),
    moduleClass: `${pluralPascal}Module`,
    moduleFile: `${pluralKebab}.module`,
    serviceClass: `${pluralPascal}Service`,
    serviceFile: `${pluralKebab}.service`,
    controllerClass: `${pluralPascal}Controller`,
    controllerFile: `${pluralKebab}.controller`,
    createDtoClass,
    updateDtoClass,
    createDtoFile: `create-${singularKebab}.dto`,
    updateDtoFile: `update-${singularKebab}.dto`,
    mutableScalarFields,
    encryptFields,
    writeOnlyFields,
  };
}

function writeFile(filePath, content, dryRun) {
  if (dryRun) {
    console.log(`[dry-run] write ${path.relative(process.cwd(), filePath)}`);
    return;
  }
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`[write] ${path.relative(process.cwd(), filePath)}`);
}

function hasExistingResourceModule(srcDir, resourceDirName) {
  const modulePath = path.join(srcDir, resourceDirName, `${resourceDirName}.module.ts`);
  return fs.existsSync(modulePath);
}

function injectGeneratedResourcesModule(appModulePath, dryRun) {
  if (!fs.existsSync(appModulePath)) {
    console.warn(`[warn] ${path.relative(process.cwd(), appModulePath)} not found, skipping registration`);
    return;
  }

  let content = fs.readFileSync(appModulePath, 'utf8');
  const importLine = "import { GeneratedResourcesModule } from './generated-resources/generated-resources.module';";

  if (!content.includes(importLine)) {
    const lines = content.split(/\r?\n/);
    let lastImportIdx = -1;
    for (let i = 0; i < lines.length; i += 1) {
      if (lines[i].startsWith('import ')) {
        lastImportIdx = i;
      }
    }
    lines.splice(lastImportIdx + 1, 0, importLine);
    content = lines.join('\n');
  }

  content = content.replace(/imports\s*:\s*\[([^\]]*)\]/m, (full, group) => {
    const modules = group
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
    if (!modules.includes('GeneratedResourcesModule')) {
      modules.push('GeneratedResourcesModule');
    }
    return `imports: [${modules.join(', ')}]`;
  });

  if (dryRun) {
    console.log(`[dry-run] update ${path.relative(process.cwd(), appModulePath)}`);
    return;
  }

  fs.writeFileSync(appModulePath, content, 'utf8');
  console.log(`[write] ${path.relative(process.cwd(), appModulePath)}`);
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  const rootDir = process.cwd();
  const schemaPath = path.resolve(rootDir, options.schemaPath);
  const outputPath = path.resolve(rootDir, options.outputPath);
  const srcDir = path.resolve(rootDir, 'src');
  const appModulePath = path.resolve(srcDir, 'app.module.ts');

  if (!fs.existsSync(schemaPath)) {
    throw new Error(`Prisma schema not found: ${schemaPath}`);
  }

  const schemaText = fs.readFileSync(schemaPath, 'utf8');
  const models = parseSchema(schemaText);
  if (models.length === 0) {
    throw new Error('No Prisma model blocks were found in schema.');
  }

  const selectedModelNames = options.all ? models.map((model) => model.name) : options.models;
  const selectedModels = selectedModelNames.map((name) => {
    const model = models.find((item) => item.name === name);
    if (!model) {
      throw new Error(`Model "${name}" not found in schema.`);
    }
    return model;
  });

  if (!options.dryRun) {
    fs.mkdirSync(outputPath, { recursive: true });
  }

  let generatedCount = 0;
  const skipped = [];

  for (const model of selectedModels) {
    const meta = resolveResourceMeta(model);
    if (!meta) {
      skipped.push(`${model.name}: composite/missing @id is not supported for REST path param scaffolding`);
      continue;
    }

    if (!options.includeExisting && hasExistingResourceModule(srcDir, meta.resourceDirName)) {
      skipped.push(`${model.name}: src/${meta.resourceDirName}/${meta.resourceDirName}.module.ts already exists`);
      continue;
    }

    const resourceDir = path.join(outputPath, meta.resourceDirName);
    if (!options.force && fs.existsSync(resourceDir)) {
      skipped.push(`${model.name}: ${path.relative(rootDir, resourceDir)} exists (use --force to overwrite)`);
      continue;
    }

    const dtoDir = path.join(resourceDir, 'dto');

    writeFile(
      path.join(dtoDir, `${meta.createDtoFile}.ts`),
      renderDtoFile(meta.createDtoClass, meta.mutableScalarFields, 'create'),
      options.dryRun,
    );
    writeFile(
      path.join(dtoDir, `${meta.updateDtoFile}.ts`),
      renderDtoFile(meta.updateDtoClass, meta.mutableScalarFields, 'update'),
      options.dryRun,
    );
    writeFile(path.join(resourceDir, `${meta.serviceFile}.ts`), renderServiceFile(meta), options.dryRun);
    writeFile(
      path.join(resourceDir, `${meta.controllerFile}.ts`),
      renderControllerFile(meta),
      options.dryRun,
    );
    writeFile(path.join(resourceDir, `${meta.moduleFile}.ts`), renderModuleFile(meta), options.dryRun);

    generatedCount += 1;
  }

  if (!options.dryRun) {
    fs.mkdirSync(outputPath, { recursive: true });
  }

  const generatedResourcesModulePath = path.join(outputPath, 'generated-resources.module.ts');
  writeFile(
    generatedResourcesModulePath,
    renderGeneratedResourcesModule(outputPath),
    options.dryRun,
  );

  if (options.register) {
    injectGeneratedResourcesModule(appModulePath, options.dryRun);
  }

  console.log(
    `\nScaffold complete: generated ${generatedCount} resource(s), skipped ${skipped.length} model(s).`,
  );
  for (const message of skipped) {
    console.log(`- skip: ${message}`);
  }
}

try {
  main();
} catch (error) {
  console.error(`scaffold-prisma-resources failed: ${error.message}`);
  process.exit(1);
}
