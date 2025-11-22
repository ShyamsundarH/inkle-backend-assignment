'use strict';
const fs = require('fs');
const path = require('path');

const root = process.cwd();
const swaggerPath = path.join(root, 'docs', 'swagger.json');
const outPath = path.join(root, 'docs', 'postman_collection.json');

function loadSwagger(file) {
  const raw = fs.readFileSync(file, 'utf-8');
  return JSON.parse(raw);
}

function toPostman(swagger) {
  const collection = {
    info: {
      name: swagger.info?.title || 'API',
      schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json'
    },
    item: []
  };

  const server = (swagger.servers && swagger.servers[0] && swagger.servers[0].url) || 'http://localhost:3000';

  for (const [pathKey, pathItem] of Object.entries(swagger.paths || {})) {
    for (const method of Object.keys(pathItem)) {
      const op = pathItem[method];
      const name = op.summary || `${method.toUpperCase()} ${pathKey}`;
      const url = server.replace(/\/$/, '') + pathKey;
      const req = {
        name,
        request: {
          method: method.toUpperCase(),
          header: [
            { key: 'Content-Type', value: 'application/json' }
          ],
          url,
        }
      };
      // If body schema exists, provide empty raw body scaffold
      if (op.requestBody && op.requestBody.content && op.requestBody.content['application/json']) {
        req.request.body = {
          mode: 'raw',
          raw: JSON.stringify({}, null, 2),
          options: { raw: { language: 'json' } }
        };
      }
      collection.item.push(req);
    }
  }
  return collection;
}

(function main() {
  try {
    const swagger = loadSwagger(swaggerPath);
    const postman = toPostman(swagger);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(postman, null, 2));
    console.log('Postman collection written to', outPath);
  } catch (e) {
    console.error('Failed to generate Postman collection:', e && e.message ? e.message : e);
    process.exit(1);
  }
})();
