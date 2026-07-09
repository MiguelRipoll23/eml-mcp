#!/usr/bin/env node
import * as path from 'path';
import * as fs from 'fs';
import { defineCommand, runMain } from 'citty';
import { IndexService } from './services/index-service.js';
import { FilesystemService } from './services/filesystem-service.js';
import { getEmlPaths } from './constants/paths.js';
import { handleRefreshIndex } from './tools/index-tools.js';
import { DATA_PATH_ARG, resolveEmailDirectory, buildServices } from './cli/shared.js';
import { emailCommand, attachmentCommand } from './cli/email-commands.js';

const indexRefreshCommand = defineCommand({
  meta: { name: 'index refresh', description: 'Refresh the email index' },
  args: {
    directory: { type: 'positional', description: 'Email directory', required: false },
    ...DATA_PATH_ARG,
  },
  async run({ args }) {
    const dataPath = args['data-path'];
    const emailDirectory = resolveEmailDirectory(args.directory, dataPath);
    const { services } = buildServices(emailDirectory, dataPath);
    await services.index.initialize();
    const result = await handleRefreshIndex(services);
    const { added, removed, updated } = result.structuredContent as { added: number; removed: number; updated: number };
    process.stdout.write(`Refresh complete: ${added} added, ${updated} updated, ${removed} removed\n`);
  },
});

const indexStatusCommand = defineCommand({
  meta: { name: 'index status', description: 'Show index statistics and last refresh time' },
  args: {
    directory: { type: 'positional', description: 'Email directory', required: false },
    ...DATA_PATH_ARG,
  },
  async run({ args }) {
    const dataPath = args['data-path'];
    const emlPaths = getEmlPaths(dataPath);
    const emailDirectory = resolveEmailDirectory(args.directory, dataPath);

    const filesystem = new FilesystemService();
    const index = new IndexService(emlPaths.indexDbPath);
    await index.initialize();

    const { byFolder, lastIndexedAt } = index.getStats();
    const folders = ['inbox', 'outbox', 'drafts'] as const;

    const col = (s: string, w: number): string => s.padEnd(w);
    const colR = (s: string, w: number): string => s.padStart(w);

    process.stdout.write(`${col('Folder', 10)}  ${colR('On disk', 9)}  ${colR('Indexed', 9)}  Status\n`);
    process.stdout.write(`${'-'.repeat(10)}  ${'-'.repeat(9)}  ${'-'.repeat(9)}  ------\n`);

    let totalDisk = 0;
    let totalIndexed = 0;
    let anyWarn = false;

    for (const folder of folders) {
      const dir = path.join(emailDirectory, folder);
      const onDisk = fs.existsSync(dir) ? filesystem.walkDirectory(dir).length : 0;
      const indexed = byFolder[folder] ?? 0;
      totalDisk += onDisk;
      totalIndexed += indexed;
      const warn = indexed > onDisk;
      if (warn) anyWarn = true;
      process.stdout.write(`${col(folder, 10)}  ${colR(String(onDisk), 9)}  ${colR(String(indexed), 9)}  ${warn ? 'WARN: indexed > disk' : 'ok'}\n`);
    }

    process.stdout.write(`${'-'.repeat(10)}  ${'-'.repeat(9)}  ${'-'.repeat(9)}  ------\n`);
    process.stdout.write(`${col('total', 10)}  ${colR(String(totalDisk), 9)}  ${colR(String(totalIndexed), 9)}  ${anyWarn ? 'WARN: possible duplicates in index' : 'ok'}\n`);

    const lastRefreshed = lastIndexedAt === null ? 'never' : new Date(lastIndexedAt).toLocaleString();
    process.stdout.write(`\nLast refreshed: ${lastRefreshed}\n`);
  },
});

const indexCommand = defineCommand({
  meta: { name: 'index', description: 'Manage the email index' },
  subCommands: {
    refresh: indexRefreshCommand,
    status: indexStatusCommand,
  },
});

const main = defineCommand({
  meta: {
    name: 'eml',
    description: 'Email CLI utility',
  },
  subCommands: {
    index: indexCommand,
    email: emailCommand,
    attachment: attachmentCommand,
  },
});

runMain(main);
