// "Put site online": build, check, commit and push, without ever discarding work.
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';

const BRANCH = 'master';
// Files the build (here or on GitHub) writes. If only these clash, this Mac's copy wins and is rebuilt.
const GENERATED = /^(content\/|posts\/|pages\/|tags\/|media\/.*\/responsive\/|data\/(posts|pages|scripts|publications)\.json$|feed\.(xml|json)$|sitemap\.xml$|TAGS\.md$|README\.md$|index\.html$|404\.html$)/;

export function createPublisher({ site, build }) {
  const run = (cmd, args, env = {}) => new Promise((resolve) => {
    execFile(cmd, args, { cwd: site, maxBuffer: 1 << 26, env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GIT_EDITOR: 'true', ...env } },
      (err, stdout, stderr) => resolve({ ok: !err, out: stdout, text: `${stdout}${stderr}`.trim() }));
  });
  const git = (...args) => run('git', args);
  const must = async (...args) => {
    const r = await git(...args);
    if (!r.ok) throw new Error(`git ${args[0]} failed:\n${r.text}`);
    return r.out.trim();
  };

  async function changes() {
    const out = (await git('status', '--porcelain', '-z', '--untracked-files=all', '--no-renames')).out;
    return out.split('\0').filter(Boolean).map((l) => l.slice(3)).filter((f) => !f.startsWith('node_modules/'));
  }

  async function blocker() {
    const branch = await must('rev-parse', '--abbrev-ref', 'HEAD');
    if (branch !== BRANCH) return `The site folder is on the branch "${branch}". Only "${BRANCH}" can be put online.`;
    for (const marker of ['rebase-merge', 'rebase-apply', 'MERGE_HEAD']) {
      if (fs.existsSync(path.join(site, '.git', marker))) return 'Git is in the middle of another operation. Finish that first.';
    }
    const settings = JSON.parse(fs.readFileSync(path.join(site, 'data/settings.json'), 'utf8'));
    if (settings.releaseMode !== true) return 'Drafts are currently shown. Turn on "Hide drafts" under Site first.';
    return null;
  }

  async function status() {
    const stop = await blocker();
    const files = await changes();
    // Lists what you wrote; files the build makes are only counted.
    const mine = files.filter((f) => !GENERATED.test(f));
    const waiting = Number((await git('rev-list', '--count', `origin/${BRANCH}..HEAD`)).out.trim() || 0);
    return { ok: !stop, message: stop, files: mine, others: files.length - mine.length, waiting };
  }

  async function buildAndCheck() {
    const failed = await build();
    if (failed) throw new Error(`The site did not build, so nothing was published.\n${failed}`);
    const check = await run(process.execPath, ['scripts/validate.js'], { NODE_ENV: 'production' });
    if (!check.ok) throw new Error(`The site's own checks failed, so nothing was published.\n${check.text.split('\n').filter((l) => /FAIL|ERROR/i.test(l)).join('\n')}`);
  }

  async function commit(message) {
    await must('add', '-A');
    await git('reset', '-q', '--', 'node_modules');
    if ((await git('diff', '--cached', '--quiet')).ok) return false;
    await must('commit', '-q', '-m', message);
    return true;
  }

  // Bring in commits from GitHub (its build commits after every publish).
  async function catchUp() {
    await must('fetch', '-q', 'origin', BRANCH);
    if (Number(await must('rev-list', '--count', `HEAD..origin/${BRANCH}`)) === 0) return false;
    let r = await git('-c', 'rebase.autoStash=true', 'rebase', `origin/${BRANCH}`);
    for (let round = 0; !r.ok && round < 50; round++) {
      const clashes = (await git('diff', '--name-only', '--diff-filter=U')).out.split('\n').filter(Boolean);
      if (!clashes.length || !clashes.every((f) => GENERATED.test(f))) {
        await git('rebase', '--abort');
        throw new Error(`GitHub has changes that clash with yours, so nothing was published. Your work is safe on this Mac.\n${clashes.join('\n') || r.text}`);
      }
      for (const f of clashes) {
        // During a rebase "theirs" is the commit from this Mac.
        if ((await git('checkout', '--theirs', '--', f)).ok) await must('add', '--', f);
        else await must('rm', '-q', '--', f);
      }
      r = await git('rebase', '--continue');
    }
    if (!r.ok) { await git('rebase', '--abort'); throw new Error(`Could not combine with GitHub's changes.\n${r.text}`); }
    return true;
  }

  async function publish() {
    const stop = await blocker();
    if (stop) return { ok: false, message: stop };
    await buildAndCheck();
    const big = (await changes()).filter((f) => fs.existsSync(path.join(site, f)) && fs.statSync(path.join(site, f)).size > 95 * 1024 * 1024);
    if (big.length) return { ok: false, message: `GitHub refuses files over 100 MB:\n${big.join('\n')}` };
    const stamp = new Date().toLocaleString('sv-SE').slice(0, 16);
    await commit(`Update site from the editor (${stamp})`);
    if (await catchUp()) {
      await buildAndCheck();
      await commit(`Rebuild after combining with GitHub (${stamp})`);
    }
    if (Number(await must('rev-list', '--count', `origin/${BRANCH}..HEAD`)) === 0) return { ok: true, message: 'Nothing new to publish.' };
    const push = await git('push', 'origin', BRANCH);
    if (!push.ok) return { ok: false, message: `Saved on this Mac, but GitHub did not accept the upload:\n${push.text}` };
    return { ok: true, message: 'Sent to GitHub. The website updates in a few minutes.' };
  }

  return { status, publish };
}
