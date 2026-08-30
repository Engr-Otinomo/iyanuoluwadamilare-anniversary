const https = require('https');

const baseUrl = 'https://engr-otinomo.github.io/iyanuoluwadamilare-anniversary';

const testUrls = [
  '/',
  '/css/style.css',
  '/css/animations.css',
  '/css/lightbox.css',
  '/js/main.js',
  '/js/motion-story.js',
  '/js/lightbox.js',
  '/js/particles.js',
  '/favicon.svg',
  '/assets/icons/cord-three-strands.svg',
  '/assets/icons/wax-seal.svg',
  '/assets/images/optimized/couple/img_1494.jpg',
  '/assets/images/optimized/couple/img_1140.jpg',
  '/assets/images/optimized/couple/img_1103.jpg',
  '/assets/images/optimized/2026/elijah-iyanu-2026-01.jpg',
  '/assets/images/optimized/2026/elijah-iyanu-2026-02.jpg',
  '/assets/images/optimized/elijah/img_0980.jpg',
  '/assets/images/optimized/iyanu/img_0959.jpg',
  '/assets/images/optimized/family-friends/img_0975.jpg'
];

function checkUrl(path) {
  return new Promise((resolve) => {
    const url = baseUrl + path;
    const req = https.get(url, (res) => {
      // Consume response data to free up memory
      res.resume();
      resolve({ path, statusCode: res.statusCode, headers: res.headers });
    });
    req.on('error', (err) => {
      resolve({ path, statusCode: 0, error: err.message });
    });
    req.setTimeout(10000, () => {
      req.destroy();
      resolve({ path, statusCode: 408, error: 'Timeout' });
    });
  });
}

async function runLiveVerification() {
  console.log(`Testing LIVE deployment at: ${baseUrl}\n`);
  let passed = 0;
  let failed = 0;

  for (const path of testUrls) {
    const res = await checkUrl(path);
    if (res.statusCode === 200) {
      console.log(`✓ [200 OK] ${path}`);
      passed++;
    } else {
      console.log(`✗ [HTTP ${res.statusCode}] ${path} ${res.error || ''}`);
      failed++;
    }
  }

  console.log(`\n--- LIVE VERIFICATION SUMMARY ---`);
  console.log(`Passed: ${passed} / ${testUrls.length}`);
  console.log(`Failed: ${failed}`);

  if (failed === 0) {
    console.log(`\n🎉 LIVE WEBSITE IS 100% OPERATIONAL AND VERIFIED!`);
  }
}

runLiveVerification();
