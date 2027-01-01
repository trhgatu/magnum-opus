import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync, execFileSync } from 'node:child_process';
import {
  mkdtempSync,
  mkdirSync,
  copyFileSync,
  writeFileSync,
  rmSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
test('preview only exports scoped tracked changes and rejects unsafe inputs', (t) => {
  const cwd = mkdtempSync(join(tmpdir(), 'opus-test-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  mkdirSync(join(cwd, 'scripts'));
  copyFileSync('scripts/agents.mjs', join(cwd, 'scripts/agents.mjs'));
  const git = (...args) =>
    execFileSync(
      'git',
      [
        '-c',
        'user.name=Fixture',
        '-c',
        'user.email=fixture@example.invalid',
        '-c',
        'commit.gpgsign=false',
        ...args,
      ],
      { cwd },
    );
  git('init', '-q');
  git('commit', '--allow-empty', '-qm', 'base');
  for (const file of ['safe.txt', '.env.test', 'other.txt'])
    writeFileSync(join(cwd, file), file);
  git('add', '-f', 'safe.txt', '.env.test', 'other.txt');
  git('commit', '-qm', 'changes');
  const run = (...args) =>
    spawnSync(process.execPath, ['scripts/agents.mjs', ...args], {
      cwd,
      encoding: 'utf8',
    });
  const result = run('preview', 'HEAD', 'safe.txt');
  assert.match(result.stdout, /claude \d+ aggregate/);
  assert.match(
    run('preview', '--agents=copilot', 'HEAD', 'safe.txt').stdout,
    /copilot \d+ aggregate/,
  );
  assert.equal(
    run('preview', '--agents=claude,claude', 'HEAD', 'safe.txt').status,
    1,
  );
  assert.match(
    run('preview', '--with-claude', 'HEAD', 'safe.txt').stdout,
    /claude,copilot \d+ aggregate/,
  );
  assert.match(
    run('preview', '--agents=gemini', 'HEAD', 'safe.txt').stdout,
    /gemini \d+ aggregate/,
  );
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /safe.txt/);
  assert.doesNotMatch(result.stdout, /other.txt|\.env/);
  assert.match(run('preview').stderr, /sensitive/);
  assert.equal(run('bogus').status, 1);
  assert.equal(run('preview', '--help').status, 1);
  assert.equal(run('preview', 'HEAD', ':(glob)**').status, 1);
});
