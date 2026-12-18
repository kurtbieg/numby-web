const canvas = document.querySelector('#unity-canvas');
const loading = document.querySelector('#loading');
const progress = loading.querySelector('progress');
const status = loading.querySelector('span');
const objectUrls = [];

async function boot() {
  const config = {
    dataUrl: 'Build/Web.data.unityweb',
    frameworkUrl: 'Build/Web.framework.js.unityweb',
    codeUrl: 'Build/Web.wasm.unityweb',
    streamingAssetsUrl: 'StreamingAssets',
    companyName: 'Simple Machine',
    productName: 'Numbers Go Up Web',
    productVersion: '1.0',
    autoSyncPersistentDataPath: true,

    devicePixelRatio: Math.min(window.devicePixelRatio || 1, 2),
  };
  const files = {dataUrl: 'application/octet-stream', frameworkUrl: 'text/javascript', codeUrl: 'application/wasm'};
  let downloaded = 0;
  await Promise.all(Object.entries(files).map(async ([key, type]) => {
    const response = await fetch(config[key]);
    if (!response.ok) throw new Error('Game download failed');
    const data = await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    config[key] = URL.createObjectURL(new Blob([data], {type}));
    objectUrls.push(config[key]);
    progress.value = ++downloaded / 6;
  }));
  status.textContent = 'Starting the game…';
  await new Promise((resolve, reject) => {
    const loader = document.createElement('script');
    loader.src = 'Build/Web.loader.js';
    loader.onload = resolve;
    loader.onerror = reject;
    document.body.append(loader);
  });
  await createUnityInstance(canvas, config, value => { progress.value = .5 + .5 * value; });
  loading.hidden = true;
}
boot().catch(error => {
  console.error(error);
  loading.querySelector('strong').textContent = 'Could not load the game';
  status.textContent = 'Check your connection and try again.';
  progress.hidden = true;
  const retry = document.createElement('button');
  retry.textContent = 'Try again';
  retry.addEventListener('click', () => location.reload());
  loading.append(retry);
});
addEventListener('pagehide', () => objectUrls.forEach(url => URL.revokeObjectURL(url)));
