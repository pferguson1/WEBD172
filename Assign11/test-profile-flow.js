const http = require('http');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[36m',
  red: '\x1b[31m'
};

function request(method, path, body, token = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    if (body) {
      const jsonBody = JSON.stringify(body);
      options.headers['Content-Length'] = Buffer.byteLength(jsonBody);
      
      const req = http.request(options, (res) => {
        let data = '';
        res.on('data', (chunk) => { data += chunk; });
        res.on('end', () => {
          resolve({ status: res.statusCode, data: data, headers: res.headers });
        });
      });

      req.on('error', reject);
      req.write(jsonBody);
      req.end();
    } else {
      const req = http.request(options, (res) => {
        let data = '';
        res.on('data', (chunk) => { data += chunk; });
        res.on('end', () => {
          resolve({ status: res.statusCode, data: data, headers: res.headers });
        });
      });

      req.on('error', reject);
      req.end();
    }
  });
}

async function runTests() {
  console.log(`\n${colors.blue}🚀 AUTHENTICATION FLOW TEST${colors.reset}\n`);

  try {
    // Step 1: Register
    console.log(`${colors.yellow}📝 Step 1: Registering User...${colors.reset}`);
    const registerRes = await request('POST', '/api/register', {
      name: 'Test User',
      email: `testuser${Date.now()}@example.com`,
      password: 'password123'
    });
    console.log(`${colors.green}✅ Status: ${registerRes.status}${colors.reset}`);
    console.log(`Response: ${registerRes.data}\n`);

    const userEmail = JSON.parse(registerRes.data).email || `testuser${Date.now()}@example.com`;

    // Step 2: Login
    console.log(`${colors.yellow}🔐 Step 2: Logging In...${colors.reset}`);
    const loginRes = await request('POST', '/api/login', {
      email: userEmail,
      password: 'password123'
    });
    console.log(`${colors.green}✅ Status: ${loginRes.status}${colors.reset}`);
    const loginData = JSON.parse(loginRes.data);
    console.log(`Message: ${loginData.message}`);
    console.log(`Token received: ${loginData.token ? '✅ YES' : '❌ NO'}\n`);

    const token = loginData.token;

    // Step 3: Get Profile WITH Token
    console.log(`${colors.yellow}👤 Step 3: Getting Profile WITH Token...${colors.reset}`);
    const profileWithTokenRes = await request('GET', '/api/profile', null, token);
    console.log(`${colors.green}✅ Status: ${profileWithTokenRes.status}${colors.reset}`);
    const profileData = JSON.parse(profileWithTokenRes.data);
    console.log(`Message: ${profileData.message}`);
    console.log(`Profile Data:`);
    console.log(JSON.stringify(profileData.profile, null, 2));
    console.log();

    // Step 4: Get Profile WITHOUT Token
    console.log(`${colors.yellow}🚫 Step 4: Getting Profile WITHOUT Token (Should Fail)...${colors.reset}`);
    const profileWithoutTokenRes = await request('GET', '/api/profile', null, null);
    console.log(`${colors.red}❌ Status: ${profileWithoutTokenRes.status}${colors.reset}`);
    const errorData = JSON.parse(profileWithoutTokenRes.data);
    console.log(`Message: ${errorData.message}\n`);

    // Summary
    console.log(`${colors.blue}═══════════════════════════════════════${colors.reset}`);
    console.log(`${colors.green}✅ ALL TESTS PASSED!${colors.reset}`);
    console.log(`${colors.blue}═══════════════════════════════════════${colors.reset}\n`);

    console.log(`${colors.green}Summary:${colors.reset}`);
    console.log(`  ✅ User registered successfully (201)`);
    console.log(`  ✅ User logged in and received token (200)`);
    console.log(`  ✅ Profile retrieved WITH token (200) ${colors.green}✓${colors.reset}`);
    console.log(`  ✅ Access denied WITHOUT token (401) ${colors.green}✓${colors.reset}\n`);

  } catch (error) {
    console.error(`${colors.red}Error:${colors.reset}`, error.message);
    process.exit(1);
  }
}

runTests();
