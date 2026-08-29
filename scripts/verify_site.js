const fs = require('fs');
const path = require('path');
const http = require('http');

console.log('--- STARTING LOCAL VERIFICATION SUITE ---');

const projectRoot = path.join(__dirname, '..');
const indexHtmlPath = path.join(projectRoot, 'index.html');

let errors = [];
let warnings = [];

// 1. Check index.html exists
if (!fs.existsSync(indexHtmlPath)) {
  errors.push('index.html not found at project root!');
} else {
  console.log('✓ index.html exists');
}

const htmlContent = fs.readFileSync(indexHtmlPath, 'utf8');

// 2. Extract and verify all local asset links
const srcMatches = [...htmlContent.matchAll(/src=["']([^"']+)["']/g)].map(m => m[1]);
const hrefMatches = [...htmlContent.matchAll(/href=["']([^"']+)["']/g)].map(m => m[1]);
const lightboxSrcMatches = [...htmlContent.matchAll(/data-lightbox-src=["']([^"']+)["']/g)].map(m => m[1]);

const allAssets = [...new Set([...srcMatches, ...hrefMatches, ...lightboxSrcMatches])];

console.log(`Checking ${allAssets.length} referenced paths in index.html...`);

allAssets.forEach(assetPath => {
  if (assetPath.startsWith('http://') || assetPath.startsWith('https://') || assetPath.startsWith('#') || assetPath.startsWith('mailto:') || assetPath.startsWith('tel:')) {
    // External link or anchor, skip local disk check
    return;
  }
  
  // Clean query params or hash
  const cleanPath = assetPath.split('?')[0].split('#')[0];
  if (!cleanPath) return;

  const resolved = path.join(projectRoot, cleanPath);
  if (!fs.existsSync(resolved)) {
    errors.push(`Missing referenced asset: ${assetPath} (Resolved: ${resolved})`);
  } else {
    const stats = fs.statSync(resolved);
    if (stats.size === 0) {
      warnings.push(`Asset is 0 bytes: ${assetPath}`);
    }
  }
});

if (errors.length === 0) {
  console.log('✓ All referenced local images, stylesheets, scripts, icons, and favicons exist on disk!');
}

// 3. Test lightweight HTTP server serving all resources
const server = http.createServer((req, res) => {
  let reqUrl = req.url.split('?')[0];
  if (reqUrl === '/') reqUrl = '/index.html';
  
  const filePath = path.join(projectRoot, decodeURIComponent(reqUrl));
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    res.writeHead(200);
    fs.createReadStream(filePath).pipe(res);
  } else {
    res.writeHead(404);
    res.end('Not Found: ' + reqUrl);
  }
});

server.listen(8765, async () => {
  console.log('✓ Local test server running on http://127.0.0.1:8765');

  // Verify critical endpoints via HTTP
  const endpointsToTest = [
    '/',
    '/css/style.css',
    '/css/animations.css',
    '/css/lightbox.css',
    '/js/main.js',
    '/js/motion-story.js',
    '/js/lightbox.js',
    '/js/particles.js',
    '/assets/images/og-preview.jpg',
    '/assets/images/optimized/img_0959.jpg',
    '/assets/icons/cord-three-strands.svg',
    '/assets/icons/wax-seal.svg',
    '/favicon.svg'
  ];

  let testPassed = true;
  for (const ep of endpointsToTest) {
    await new Promise((resolve) => {
      http.get(`http://127.0.0.1:8765${ep}`, (res) => {
        if (res.statusCode === 200) {
          console.log(`  ✓ HTTP 200 OK: ${ep}`);
        } else {
          console.error(`  ✗ HTTP ${res.statusCode}: ${ep}`);
          errors.push(`HTTP test failed for ${ep} with status ${res.statusCode}`);
          testPassed = false;
        }
        resolve();
      }).on('error', (err) => {
        errors.push(`HTTP request failed for ${ep}: ${err.message}`);
        resolve();
      });
    });
  }

  server.close(() => {
    console.log('\n--- VERIFICATION SUMMARY ---');
    console.log(`Total Errors: ${errors.length}`);
    console.log(`Total Warnings: ${warnings.length}`);
    
    if (errors.length > 0) {
      console.error('Errors found:');
      errors.forEach(e => console.error('  - ' + e));
      process.exit(1);
    } else {
      console.log('✓ ALL TESTS PASSED! Website is completely verified and healthy.');
      process.exit(0);
    }
  });
});
