(() => {
let frame = null;
function open() {
  frame = document.createElement('iframe');
  frame.id = 'ws';
  frame.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:1000;background:#8ec3ea';
  frame.src = 'editor.html';
  frame.onload = () => frame.contentWindow.focus();
  document.body.append(frame);
}
addEventListener('message', e => { if (frame && e.source === frame.contentWindow && e.data === 'ws-exit') { frame.remove(); frame = null; } });
addEventListener('message', e => { if (frame && e.source === frame.contentWindow && e.data && e.data.ws === 'play') { frame.remove(); frame = null; window.playMap(e.data); } });
const timer = setInterval(() => {
  const after = document.querySelector('[data-s="main"] [data-go="settings"]');
  if (!after) return;
  clearInterval(timer);
  const b = document.createElement('button'); b.textContent = 'Мастерская'; b.onclick = open; after.before(b);
}, 200);
})();
