import { onTestFinished, test } from 'bun:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { parsePullRequest } from '../validate-pr.mjs';

const historyTestTimeoutMilliseconds = 30_000;
const closedIssue = 12;
const repository = 'example/fixture';
const head = { sha: 'abc1234'.padEnd(40, '0') };
const title = 'fix: validate checkout';
const body = `## Linked issues and decisions
Closes #12
## Release notes
Checkout now validates addresses.
## Verification
Unit tests passed.
## Remaining risks and rollout
None.
## Council review
### Round 1
Reviewer suggested 10/10.
Final judge: ship 9.5/10 at abc1234`;

test('checks a draft without its council verdict', () => {
    const unjudged = body.replace('Final judge: ship 9.5/10 at abc1234', 'Pending.');
    assert.deepEqual(parsePullRequest({ title, head, body: unjudged, draft: true }, repository), {
        issues: [closedIssue],
        notes: 'Checkout now validates addresses.'
    });
    assert.throws(() => parsePullRequest({ title, head, body: unjudged, draft: false }, repository));
    assert.throws(() => parsePullRequest({ title, head, body: unjudged.replace('Closes #12', ''), draft: true }, repository));
});

test('accepts a release PR only from the workflow bot in the same repository', () => {
    const release = {
        title: 'chore: release v1.2.0',
        body: '## 1.2.0\n<details><summary>Features</summary></details>',
        head: { ...head, ref: 'release-please--branches--main', repo: { full_name: repository } },
        user: { login: 'github-actions[bot]' }
    };
    assert.deepEqual(parsePullRequest(release, repository), { issues: [], notes: release.title });
    for (const changed of [
        { user: { login: 'someone' } },
        { head: { ...release.head, ref: 'feature' } },
        { head: { ...release.head, repo: { full_name: 'someone/fixture' } } },
        { title: 'chore: release v1.2.0 [skip ci]' }
    ]) {
        assert.throws(() => parsePullRequest({ ...release, ...changed }, repository));
    }
});

test('extracts a single release summary and unique local closing references', () => {
    const links = 'Fixes #12\n- Resolved example/fixture#13\nClose #12';
    assert.deepEqual(parsePullRequest({ title, head, body: body.replace('Closes #12', links).replaceAll('\n', '\r\n') }, repository), {
        issues: [closedIssue, 13],
        notes: 'Checkout now validates addresses.'
    });
});

test('validates related issues separately from decision prose', () => {
    const linked = body.replace('Closes #12', 'Closes #12\nFixes the checkout race.\nRefs #99');
    assert.deepEqual(parsePullRequest({ title, head, body: linked }, repository).issues, [closedIssue, 99]);
});

const parse = input => parsePullRequest({ title, head, body: input }, repository);

test('keeps Markdown hard breaks and requires a final visible verdict', () => {
    const links = body.replace('Closes #12', 'Closes #12  \nRefs #13');
    assert.deepEqual(parse(links.replace('10/10.', '10/10.  ')).issues, [closedIssue, 13]);
    for (const block of ['> Correction: do not ship', '- Change\n  - Nested change', '~~~\nNo approval\n~~~']) {
        assert.throws(() => parse(body + '\n\n' + block));
        assert.throws(() => parse(body.replace('addresses.', 'addresses.\n\n' + block)));
    }
    assert.throws(() => parse(body.replace('addresses.', 'addresses.  \nExtra line.')));
    assert.equal(parse(body + '\n\n<!-- footer -->').issues.length, 1);
});

test('mere mentions, malformed, hidden and external links do not count', () => {
    for (const link of [
        '',
        'Refs #12',
        '<div hidden>\n\nCloses #12\n\n</div>',
        'Closes #12\nThis also closes #77',
        'Notes <!--\nCloses #12\n-->',
        '`snippet\nCloses #12\nend`',
        '- `snippet\nCloses #12\nend`',
        'Closes #12\nRefs https://github.com/x/y/issues/3',
        '<pre>\nCloses #12\n</pre>',
        'Clo<!-- note -->ses #12',
        '> Closes #12',
        'Closes #12\nRefs other/repo#90',
        'Refs #12\n## Discussion\nCloses #12',
        '    Closes #12',
        '~~~\nCloses #12',
        'Closes #0',
        'Closes #12abc',
        'Closes other/repo#12',
        'Closes #12\nFixes #bad',
        'https://github.com/example/fixture/issues/12',
        '<!-- Closes #12 -->',
        '~~~\nCloses #12\n~~~'
    ]) {
        assert.throws(() => parsePullRequest({ title, head, body: body.replace('Closes #12', link) }, repository));
    }
});

test('requires real sections, reviewed commit, passing verdict and no skip instructions', () => {
    for (const [part, invalid] of [
        ['Checkout now validates addresses.', '<!-- Add notes -->'],
        ['Checkout now validates addresses.', 'N/A'],
        ['Checkout now validates addresses.', 'First line\nSecond line'],
        ['Unit tests passed.', 'TBD'],
        ['Unit tests passed.', 'Resolves other/repo#9'],
        ['Checkout now validates addresses.', 'Fixes #77 checkout crash'],
        ['None.', ''],
        ['abc1234', 'abc1235'],
        ['abc1234', 'abc123'],
        ['ship', 'reject'],
        ['9.5/10', '10.1/10'],
        ['9.5/10', '9/10'],
        ['## Verification', '## Other heading'],
        ['None.', '[skip actions]']
    ]) {
        assert.throws(() => parsePullRequest({ title, head, body: body.replace(part, invalid) }, repository));
    }
    assert.throws(() => parsePullRequest({ title: title + ' [ci skip]', body, head }, repository));
});

test(
    'checks current PR, real issues and all commit messages against local fixtures',
    () => {
        const cwd = mkdtempSync(join(tmpdir(), 'pr-validation-'));
        onTestFinished(() => rmSync(cwd, { recursive: true, force: true }));
        writeFileSync(
            join(cwd, 'gh'),
            `#!/bin/bash
case "$1 $2" in
  "api repos/example/fixture/pulls/4") echo "$PR" ;;
  "api repos/example/fixture/issues/12") echo "$ISSUE" ;;
  *) exit 1 ;;
esac
`,
            { mode: 0o755 }
        );
        const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
        git('init', '-q');
        git('config', 'user.name', 'Example');
        git('config', 'user.email', 'example@example.test');
        git('config', 'commit.gpgsign', 'false');
        const commit = message => git('commit', '--allow-empty', '--allow-empty-message', '-m', message);
        commit('chore: base');
        const BASE = git('rev-parse', 'HEAD');
        commit(title);
        const issue = { number: 12, html_url: 'https://github.com/example/fixture/issues/12' };
        const run = (response = issue, sha = git('rev-parse', 'HEAD')) =>
            execFileSync(process.execPath, [fileURLToPath(new URL('../validate-pr.mjs', import.meta.url))], {
                cwd,
                encoding: 'utf8',
                stdio: 'pipe',
                env: {
                    PATH: cwd + ':' + process.env.PATH,
                    GITHUB_REPOSITORY: repository,
                    BASE,
                    HEAD_SHA: git('rev-parse', 'HEAD'),
                    PR_NUMBER: '4',
                    PR: JSON.stringify({
                        title,
                        body: body.replace('abc1234', sha),
                        head: { sha },
                        base: { sha: BASE }
                    }),
                    ISSUE: JSON.stringify(response)
                }
            });
        assert.equal(run(), title);
        assert.throws(() => run({ ...issue, pull_request: {} }), /same-repository/u);
        assert.throws(() => run({ ...issue, html_url: 'https://github.com/other/repo/issues/12' }), /same-repository/u);
        assert.throws(() => run({ message: 'Not found' }), /same-repository/u);
        assert.throws(() => run(issue, BASE), /changed/u);
        const tip = git('rev-parse', 'HEAD');
        git('checkout', '-q', '-b', 'side', BASE);
        commit('fix: separate change');
        git('merge', '-q', '--no-ff', tip, '-m', 'chore: integrate changes');
        assert.throws(() => run(), /merge commit/u);
        git('checkout', '-q', '--detach', tip);
        commit('fix: earlier change\n\nskip-checks: true');
        commit(title);
        assert.throws(() => run(), /skip directives/u);
        commit('');
        assert.throws(() => run(), /non-empty/u);
    },
    historyTestTimeoutMilliseconds
);
