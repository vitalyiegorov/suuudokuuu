// Holds a package's line and function coverage totals, which Bun's per-file coverage thresholds cannot express
import { parseArgs } from 'node:util';

const { values } = parseArgs({
    options: {
        lines: { type: 'string', default: '100' },
        functions: { type: 'string', default: '100' },
        include: { type: 'string', default: 'src/**/*.ts' },
        exclude: { type: 'string', multiple: true, default: [] }
    }
});

const included = new Bun.Glob(values.include);
const excluded = values.exclude.map(pattern => new Bun.Glob(pattern));
const isMeasured = (path: string) => included.match(path) && !excluded.some(glob => glob.match(path));

const report = await Bun.file('coverage/lcov.info').text();
const records = new Map(
    report.split('end_of_record').flatMap((record): [string, string][] => {
        const path = /^SF:(.+)$/mu.exec(record)?.[1] ?? '';

        return isMeasured(path) ? [[path, record]] : [];
    })
);

const total = (field: string) =>
    [...records.values()].reduce((sum, record) => sum + Number(new RegExp(`^${field}:(\\d+)$`, 'mu').exec(record)?.[1] ?? 0), 0);

const transpiler = new Bun.Transpiler({ loader: 'ts' });
const hasLogic = async (path: string) => {
    const code = transpiler.transformSync(await Bun.file(path).text()).replaceAll(/^import .*$/gmu, '');

    return /[=]>|\bfunction\b|\bclass\b/u.test(code);
};
const sources = await Array.fromAsync(new Bun.Glob(values.include).scan('.'));
const unloaded = await Promise.all(
    sources.filter(path => isMeasured(path) && !records.has(path)).map(async path => ((await hasLogic(path)) ? [path] : []))
);

const failures = unloaded.flat().map(path => `${path} has logic but no test loads it`);

for (const { name, hit, found, minimum } of [
    { name: 'lines', hit: 'LH', found: 'LF', minimum: Number(values.lines) },
    { name: 'functions', hit: 'FNH', found: 'FNF', minimum: Number(values.functions) }
]) {
    const percent = (total(hit) / total(found)) * 100;

    process.stdout.write(`Coverage ${name}: ${percent.toFixed(2)}% (minimum ${minimum}%)\n`);

    if (!(percent >= minimum)) {
        failures.push(`${name} coverage is under ${minimum}%`);
    }
}

if (failures.length > 0) {
    process.stderr.write(`${failures.join('\n')}\n`);
    process.exitCode = 1;
}
