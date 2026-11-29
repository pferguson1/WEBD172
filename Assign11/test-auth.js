const http = require("http");

// Test 1: Register a user
function testRegister() {
  const postData = JSON.stringify({
    name: "Test User",
    email: "testuser@example.com",
    password: "testpass123",
  });

  const options = {
    hostname: "localhost",
    port: 3000,
    path: "/api/register",
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Content-Length": Buffer.byteLength(postData),
    },
  };

  const req = http.request(options, (res) => {
    let data = "";
    res.on("data", (chunk) => {
      data += chunk;
    });
    res.on("end", () => {
      console.log("\n✅ REGISTER RESPONSE:");
      console.log("Status:", res.statusCode);
      console.log("Response:", data);

      // Test 2: Login
      setTimeout(testLogin, 500);
    });
  });

  req.on("error", (error) => {
    console.error("Register error:", error);
  });

  req.write(postData);
  req.end();
}

// Test 2: Login
function testLogin() {
  const postData = JSON.stringify({
    email: "testuser@example.com",
    password: "testpass123",
  });

  const options = {
    hostname: "localhost",
    port: 3000,
    path: "/api/login",
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Content-Length": Buffer.byteLength(postData),
    },
  };

  const req = http.request(options, (res) => {
    let data = "";
    res.on("data", (chunk) => {
      data += chunk;
    });
    res.on("end", () => {
      console.log("\n✅ LOGIN RESPONSE:");
      console.log("Status:", res.statusCode);
      const response = JSON.parse(data);
      console.log("Message:", response.message);
      console.log("Token received:", !!response.token);

      // Test 3: Access protected profile with token
      setTimeout(() => testProfile(response.token), 500);
    });
  });

  req.on("error", (error) => {
    console.error("Login error:", error);
  });

  req.write(postData);
  req.end();
}

// Test 3: Access protected route with token
function testProfile(token) {
  const options = {
    hostname: "localhost",
    port: 3000,
    path: "/api/profile",
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const req = http.request(options, (res) => {
    let data = "";
    res.on("data", (chunk) => {
      data += chunk;
    });
    res.on("end", () => {
      console.log("\n✅ PROFILE RESPONSE (with valid token):");
      console.log("Status:", res.statusCode);
      console.log("Response:", data);

      // Test 4: Try to access without token
      setTimeout(testProfileWithoutToken, 500);
    });
  });

  req.on("error", (error) => {
    console.error("Profile error:", error);
  });

  req.end();
}

// Test 4: Try without token (should fail)
function testProfileWithoutToken() {
  const options = {
    hostname: "localhost",
    port: 3000,
    path: "/api/profile",
    method: "GET",
    headers: {},
  };

  const req = http.request(options, (res) => {
    let data = "";
    res.on("data", (chunk) => {
      data += chunk;
    });
    res.on("end", () => {
      console.log("\n❌ PROFILE RESPONSE (without token - should fail):");
      console.log("Status:", res.statusCode);
      console.log("Response:", data);
      console.log("\n✅ AUTHENTICATION TESTING COMPLETE!\n");
      process.exit(0);
    });
  });

  req.on("error", (error) => {
    console.error("Profile without token error:", error);
    process.exit(1);
  });

  req.end();
}

console.log("🚀 Starting authentication tests...\n");
testRegister();
