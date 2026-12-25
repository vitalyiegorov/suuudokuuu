import { execFileSync } from 'node:child_process';

import { marked } from 'marked';

export function rejectSkip(text) {
    if (/\[(?:skip ci|ci skip|no ci|skip actions|actions skip)\]|^[ \t]*skip-checks[ \t]*:[ \t]*true/imu.test(text)) {
        throw new Error('Remove CI skip directives from commits, PR title and description');
    }
}

function visibleLines(tokens) {
    return tokens
        .map(token => {
            if (token.type === 'br') {
                return '\n';
            }
            if (token.type === 'html' || (token.type !== 'text' && token.raw.includes('\n'))) {
                return ' ';
            }
            return token.raw;
        })
        .join('');
}

function sections(body) {
    const result = new Map();
    let current;
    const tokens = marked.lexer(body);
    void marked.walkTokens(tokens, token => {
        if (token.type === 'html' && !token.raw.trim().startsWith('<!--')) {
            throw new Error('Use Markdown instead of HTML in PR descriptions');
        }
    });
    for (const token of tokens) {
        if (token.type === 'heading' && token.depth <= 2) {
            current = undefined;
            if (token.depth === 2) {
                if (result.has(token.text)) {
                    throw new Error('Repeated section ' + token.text);
                }
                current = [];
                result.set(token.text, current);
            }
        } else if (current && token.type === 'paragraph') {
            current.push(visibleLines(token.tokens));
        } else if (current && token.type === 'list') {
            for (const item of token.items) {
                if (item.tokens.length === 1 && item.tokens[0].type === 'text') {
                    current.push(visibleLines(item.tokens[0].tokens));
                } else {
                    current.push(null);
                }
            }
        } else if (current && token.type !== 'space' && token.type !== 'html') {
            current.push(null);
        }
    }
    return result;
}

function section(lines, name) {
    const heading = '## ' + name;
    const blocks = lines.get(name) ?? [];
    if ((name === 'Release notes' && blocks.includes(null)) || (name === 'Council review' && blocks.at(-1) === null)) {
        throw new Error('Use plain text for the summary and final verdict');
    }
    const content = blocks
        .filter(block => block !== null)
        .flatMap(text => text.split('\n'))
        .map(line => line.trim())
        .filter(Boolean);
    const words =
        content
            .join(' ')
            .match(/\p{L}+/gu)
            ?.join(' ') ?? '';
    if (!words || /^(?:n a|not applicable|to do|none yet|todo|tbd|pending|fill in|not run)$/iu.test(words)) {
        throw new Error('Fill in ' + heading);
    }
    if ((name === 'Release notes' || name === 'Verification') && !words.includes(' ')) {
        throw new Error('Describe ' + name + ' in words');
    }
    return content;
}

function isReleasePullRequest(user, head, repository) {
    return user?.login === 'github-actions[bot]' && head?.repo?.full_name === repository && head.ref.startsWith('release-please--');
}

export function parsePullRequest({ title, body, head, draft, user }, repository) {
    if (!title?.trim() || /[\r\n]/u.test(title)) {
        throw new Error('Expected one PR title');
    }
    rejectSkip(title);
    rejectSkip(body);
    if (isReleasePullRequest(user, head, repository)) {
        return { issues: [], notes: title };
    }
    const lines = sections(body ?? '');
    const issues = new Set();
    const references = /\b(?:close[sd]?|fix(?:es|ed)?|resolve[sd]?|refs):?\s+(?:[\w./-]*#|https?:\/\/github\.com\/)/giu;
    let remaining = (title + '\n' + body).match(references)?.length ?? 0;
    let closing = false;
    for (const line of section(lines, 'Linked issues and decisions')) {
        if (line.search(references) !== 0) {
            continue;
        }
        if (!/^refs/iu.test(line)) {
            closing = true;
        }
        const match = /^\w+:?\s+([^# ]+)?#([1-9]\d*)\.?$/iu.exec(line);
        if (!match || (match[1] && match[1].toLowerCase() !== repository.toLowerCase()) || !Number.isSafeInteger(Number(match[2]))) {
            throw new Error('Use one same-repository closing reference per line, e.g. Closes #123');
        }
        remaining -= 1;
        issues.add(Number(match[2]));
    }
    if (!closing || remaining !== 0) {
        throw new Error('Link an issue on its own line, e.g. Closes #123');
    }
    const notes = section(lines, 'Release notes');
    if (notes.length !== 1) {
        throw new Error('Write one line under ## Release notes');
    }
    section(lines, 'Verification');
    section(lines, 'Remaining risks and rollout');
    if (!draft) {
        const verdict = /^Final judge: ship (\d+(?:\.\d+)?)\/10 at ([a-f\d]{7,40})$/iu.exec(section(lines, 'Council review').at(-1));
        if (!verdict || Number(verdict[1]) <= 9 || Number(verdict[1]) > 10 || !head?.sha?.startsWith(verdict[2].toLowerCase())) {
            throw new Error('End ## Council review with Final judge: ship <score above 9>/10 at <PR head SHA>');
        }
    }
    return { issues: [...issues], notes: notes[0] };
}

function api(path) {
    return JSON.parse(execFileSync('gh', ['api', 'repos/' + path], { encoding: 'utf8' }));
}

export function checkIssues(issues, repository) {
    for (const number of issues) {
        const issue = api(repository + '/issues/' + number);
        if (issue.pull_request || issue.number !== number || issue.html_url !== 'https://github.com/' + repository + '/issues/' + number) {
            throw new Error('Expected a same-repository issue for #' + number);
        }
    }
}

if (import.meta.main) {
    const { GITHUB_REPOSITORY: repository, PR_NUMBER, BASE, HEAD_SHA } = process.env;
    const pr = api(repository + '/pulls/' + PR_NUMBER);
    if (pr.head.sha !== HEAD_SHA || pr.base.sha !== BASE) {
        throw new Error('PR changed since trigger');
    }
    const { issues } = parsePullRequest(pr, repository);
    checkIssues(issues, repository);
    const range = BASE + '..' + HEAD_SHA;
    if (execFileSync('git', ['rev-list', '--merges', '--max-count=1', range]).length > 0) {
        throw new Error('Rebase the PR branch to remove its merge commit');
    }
    const log = execFileSync('git', ['log', '-z', '--format=%B', range], {
        encoding: 'utf8',
        maxBuffer: 8 * 1024 * 1024
    });
    const messages = log.split('\0').slice(0, -1);
    if (messages.length === 0 || messages.some(message => !message.trim())) {
        throw new Error('Expected non-empty commit messages');
    }
    for (const message of messages) {
        rejectSkip(message);
    }
    process.stdout.write(pr.title);
}
