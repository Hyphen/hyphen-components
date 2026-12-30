const fs = require('fs');
const http = require('http');
const path = require('path');

const CONTENT_TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
};

/** Serve a folder on a free local port. */
function serve(root) {
  const server = http.createServer((request, response) => {
    // Normalizing after decoding keeps encoded "../" segments inside the root.
    const pathname = path.posix.normalize(
      decodeURIComponent(new URL(request.url, 'http://localhost').pathname)
    );
    fs.readFile(path.join(root, pathname), (error, body) => {
      if (error) {
        response.writeHead(404).end();
        return;
      }
      response
        .writeHead(200, {
          'content-type':
            CONTENT_TYPES[path.extname(pathname)] ?? 'application/octet-stream',
          'cache-control': 'max-age=3600',
        })
        .end(body);
    });
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

module.exports = { serve };
