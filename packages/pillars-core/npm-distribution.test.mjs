import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';

test('public npm distribution includes every import of each public engine entry and excludes repository tooling',async()=>{
 const pkg=JSON.parse(await readFile(new URL('./package.json',import.meta.url),'utf8'));
 assert.equal(pkg.private,false);
 assert.equal(pkg.publishConfig.access,'public');
 assert.equal(pkg.publishConfig.registry,'https://registry.npmjs.org/');
 assert.equal(pkg.license,'MIT');
 assert.equal(pkg.repository.directory,'packages/pillars-core');
 const license=await readFile(new URL('./LICENSE',import.meta.url),'utf8');
 assert.equal(license,await readFile(new URL('../../LICENSE',import.meta.url),'utf8'));
 const compiled=await build({absWorkingDir:fileURLToPath(new URL('.',import.meta.url)),entryPoints:Object.values(pkg.exports),
  bundle:true,platform:'node',packages:'external',metafile:true,write:false,outdir:'dist-verification-only'});
 const reachable=Object.keys(compiled.metafile.inputs).sort();
 assert.ok(reachable.every(path=>/^[a-z0-9-]+\.mjs$/.test(path)&&!path.endsWith('.test.mjs')));
 assert.deepEqual([...pkg.files].sort(),reachable,'Update the audited npm runtime list when an exported entry gains a dependency.');
 assert.ok(!pkg.files.includes('build.mjs'));
 assert.ok(!pkg.files.includes('calculator-entry.mjs'));
 assert.ok(!pkg.files.some(path=>path.endsWith('.test.mjs')));
});
