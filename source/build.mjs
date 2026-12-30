import * as esbuild from 'esbuild';
import fs from 'fs';
const r = await esbuild.build({entryPoints:['src/app.js'],bundle:true,minify:true,format:'iife',write:false,target:'es2019'});
const js = r.outputFiles[0].text.replace(/<\/script/g,'<\\/script');
const html = fs.readFileSync('src/index.html','utf8').replace('<script>/*APP*/</script>', ()=>'<script>'+js+'</script>');
fs.mkdirSync('dist',{recursive:true});
fs.writeFileSync('dist/紫微斗數_v3.7.html', html);
console.log('size', (html.length/1024).toFixed(0)+'KB');

// 網頁版（GitHub Pages）：主畫面圖示、離線使用
const ver = fs.readFileSync('src/app.js','utf8').match(/VERSION = "(.*?)"/)[1];
const head = '<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-192.png"><meta name="theme-color" content="#0a1220"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black"><meta name="apple-mobile-web-app-title" content="紫微斗數">';
const reg = '<script>if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(function(){});if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){});</script>';
fs.mkdirSync('dist/web',{recursive:true});
const k = html.lastIndexOf('</body>');
const body = k >= 0 ? html.slice(0,k)+reg+html.slice(k) : html+reg;
fs.writeFileSync('dist/web/index.html', body.replace('<title>', ()=>head+'<title>'));
fs.writeFileSync('dist/web/manifest.webmanifest', JSON.stringify({name:'紫微斗數 命盤解析',short_name:'紫微斗數',lang:'zh-Hant',start_url:'./',scope:'./',display:'standalone',background_color:'#0c1526',theme_color:'#0a1220',icons:[{src:'icon-192.png',sizes:'192x192',type:'image/png'},{src:'icon-512.png',sizes:'512x512',type:'image/png'}]}));
fs.writeFileSync('dist/web/sw.js', fs.readFileSync('src/sw.js','utf8').replace('__VER__', ver));
fs.writeFileSync('dist/web/.nojekyll','');
for (const n of [180,192,512]) fs.copyFileSync(`src/webicons/icon-${n}.png`, `dist/web/icon-${n}.png`);
