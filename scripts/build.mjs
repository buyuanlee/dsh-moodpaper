// Use esbuild from the caller's development installation; it is never part of the shipped package.
// Emit backend library also through esbuild for syntax/import resolution, browser bundle as a DSH module factory.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const esbuild = process.env.MOODPAPER_ESBUILD || (fs.existsSync('/private/tmp/mp-build-kit/node_modules/.bin/esbuild') ? '/private/tmp/mp-build-kit/node_modules/.bin/esbuild' : 'esbuild')
const tmp = path.join(root, '.build')
fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true }); fs.mkdirSync(path.join(root, 'lib'), { recursive: true })
fs.cpSync(path.join(root, 'src'), path.join(tmp, 'src'), { recursive: true })
const css = fs.readFileSync(path.join(root, 'src/client/style.css'), 'utf8')
const mount = fs.readFileSync(path.join(root, 'src/client/mount.js'), 'utf8')
fs.writeFileSync(path.join(tmp, 'src/client/mount.js'), mount.replace('/*MOODPAPER_CSS*/', () => css))
// Convert our plain h() helper in panel to React JSX via React.createElement alias.
const common = { absWorkingDir: root, bundle: true, format: 'esm', platform: 'browser', target: ['es2022'], jsx: 'automatic', legalComments: 'none', logLevel: 'warning' }
const build = args => execFileSync(esbuild, args, { stdio: 'inherit' })
// React and react-dom come from DSH's browser module table. They are external
// so this bundle never carries a second copy of React.
fs.writeFileSync(path.join(tmp, 'src/client/shim.jsx'), `import {mount} from './mount.js';
import {Panel, Dock} from './panel.jsx';
import {dict} from './i18n.js';
import React from 'react';
import {createPortal} from 'react-dom';
export function apply(ctx) {
 const root = mount(ctx);
 ctx.slots.inject('settings.section', () => ctx.slots.register({name:'settings.section',id:'moodpaper',order:32,label:() => root.t('nav'),inject:() => ({t:root.t})}, props => React.createElement(Panel,{...props,root})));
 ctx.slots.inject('shell.overlay', () => ctx.slots.register({name:'shell.overlay',id:'moodpaper-atmosphere',order:-100}, () => React.createElement(Dock,{root,createPortal})));
 if (typeof ctx.effect === 'function') ctx.effect(() => () => root.dispose(), 'moodpaper: lifecycle');
}
export {dict};`)
build([path.join(tmp, 'src/client/shim.jsx'), '--bundle', '--format=iife', '--platform=browser', '--target=es2022', '--global-name=__MP_BUNDLE', '--outfile=' + path.join(tmp, 'browser.js'), '--external:react', '--external:react-dom', '--minify-whitespace', '--log-level=warning'])
const browser = fs.readFileSync(path.join(tmp, 'browser.js'), 'utf8')
// The factory's require is supplied by DSH's loader, scoped to this bundle.
const wrapped = `// Built by scripts/build.mjs. React comes from DeepSeek Harness, not this bundle.\nwindow.__ModuleLoader__.load({id:'dsh-moodpaper',factory(require){let __module;${browser};__module=__MP_BUNDLE;return {isPlugin:true,inject:['slots','theme'],apply:__module.apply,dict:__module.dict}}});\n`
fs.writeFileSync(path.join(root, 'lib/client.js'), wrapped)
// Backend is native ESM, no bundling of credentials or network. Validate every import at build time.
for (const f of ['catalog.js', 'theme.js', 'store.js', 'host.js']) fs.copyFileSync(path.join(root, 'src', f), path.join(root, 'lib', f))
build([path.join(root, 'src/host.js'), '--bundle', '--format=esm', '--platform=node', '--target=node22', '--outfile=' + path.join(root, 'lib/index.js'), '--log-level=warning'])
fs.rmSync(tmp, { recursive: true, force: true })
console.log('built lib/index.js + lib/client.js')
