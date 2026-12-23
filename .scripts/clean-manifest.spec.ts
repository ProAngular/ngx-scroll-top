import { cleanManifest } from './clean-manifest.ts';

function clean(manifest: object): unknown {
  return JSON.parse(cleanManifest(JSON.stringify(manifest)));
}

describe('cleanManifest', (): void => {
  it('removes the settings for development', (): void => {
    expect(
      clean({
        name: 'package',
        packageManager: 'npm@12.2.2',
        allowScripts: { 'esbuild@1.0.0': true },
        'lint-staged': { '*.ts': 'eslint' },
      }),
    ).toEqual({ name: 'package' });
  });

  it('keeps the Node version but not the npm version', (): void => {
    expect(
      clean({ engines: { node: '>=24.24.0 <25', npm: '>=12.2.2 <13' } }),
    ).toEqual({ engines: { node: '>=24.24.0 <25' } });
  });

  it('keeps everything else and ends with a newline', (): void => {
    expect(cleanManifest('{"name":"package","exports":{".":"./a.mjs"}}')).toBe(
      '{\n  "name": "package",\n  "exports": {\n    ".": "./a.mjs"\n  }\n}\n',
    );
  });
});
