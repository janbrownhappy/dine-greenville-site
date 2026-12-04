// Serves the built site (dist/) to a Playwright page or context without starting a web server.
// Use with BASE_URL=http://site.test.
const fs = require('fs');
const path = require('path');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain' };
module.exports = async function serveDist(target) {
  await target.route('http://site.test/**', (route) => {
    const p = decodeURIComponent(new URL(route.request().url()).pathname);
    let f = path.join('dist', p);
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    else if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html';
    if (!fs.existsSync(f)) return route.fulfill({ status: 404, contentType: 'text/html', body: fs.readFileSync('dist/404.html') });
    route.fulfill({ status: 200, body: fs.readFileSync(f), contentType: types[path.extname(f)] || 'application/octet-stream' });
  });
};
