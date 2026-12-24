// 実時間の Chrome で tests/book.html を動かし、結果を dump-dom と同じ形で出す。見えた時間で記録する仕組みは、仮想時間では動かない
// 使い方: node tests/realtime.js <chrome> <URL> <作業フォルダ>
const { spawn } = require('child_process'), fs = require('fs');
const [chrome, url, dir] = process.argv.slice(2), wait = ms => new Promise(r => setTimeout(r, ms));
const c = spawn(chrome, ['--headless=new', '--disable-gpu', '--no-first-run', `--user-data-dir=${dir}`, '--remote-debugging-port=0', '--window-size=800,800', url], { stdio: 'ignore' });
const end = t => { console.log(`<pre id="o">${t}</pre>`); c.kill(); process.exit(0) };
setTimeout(() => end('NG 時間切れ'), 40000);
(async () => {
  let port, page;
  while (!port) { await wait(200); try { port = fs.readFileSync(`${dir}/DevToolsActivePort`, 'utf8').split('\n')[0] } catch {} }
  while (!page) { await wait(200); page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x => x.type === 'page' && x.url.startsWith('http')) }
  const w = new WebSocket(page.webSocketDebuggerUrl);
  w.onmessage = m => { const v = JSON.parse(m.data).result?.result?.value; if (v) end(v) };
  w.onopen = () => setInterval(() => w.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { expression: 'document.getElementById("o").textContent' } })), 300);
})().catch(e => end('EXC ' + e));
