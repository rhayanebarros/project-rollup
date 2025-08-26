import { hello } from './utils';

document.addEventListener('DOMContentLoaded', () => {
  console.log('teste rollup');
  const app = document.getElementById('app');
  app.innerHTML = `<h1>${hello('RollupJS 🚀')}</h1>`;
});
