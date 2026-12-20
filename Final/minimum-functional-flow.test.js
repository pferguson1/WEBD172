/*
  Minimum Functional Flow Test (non-destructive to app code)
  - Verifies register/login/protected route + MongoDB CRUD/persistence via API

  Run:
    node minimum-functional-flow.test.js

  Optional env:
    API_BASE=http://localhost:3000
*/

const API_BASE = process.env.API_BASE || "http://localhost:3000";
const USERS_API = `${API_BASE}/api/users`;
const AUTH_REGISTER_API = `${API_BASE}/api/auth/register`;
const AUTH_LOGIN_API = `${API_BASE}/api/auth/login`;
const AUTH_ME_API = `${API_BASE}/api/auth/me`;

async function requestJson(url, options = {}) {
  const response = await fetch(url, options);
  let body = null;

  try {
    body = await response.json();
  } catch {
    body = null;
  }

  return {
    ok: response.ok,
    status: response.status,
    body,
  };
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function logStep(step, message) {
  console.log(`[${step}] ${message}`);
}

async function run() {
  const uid = Date.now();
  const authEmail = `mff.auth.${uid}@example.com`;
  const authPassword = "ValidPass123!";

  const recordName = `MFF User ${uid}`;
  const recordEmail = `mff.record.${uid}@example.com`;

  let token = "";
  let createdUserId = "";

  try {
    // 1) Register
    logStep(1, "Registering user...");
    const registerResult = await requestJson(AUTH_REGISTER_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: authEmail, password: authPassword }),
    });

    assert(
      registerResult.ok && registerResult.status === 201,
      `Register failed (${registerResult.status}): ${JSON.stringify(registerResult.body)}`,
    );
    assert(registerResult.body?.token, "Register response missing token.");

    // 2) Login
    logStep(2, "Logging in user...");
    const loginResult = await requestJson(AUTH_LOGIN_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: authEmail, password: authPassword }),
    });

    assert(
      loginResult.ok && loginResult.status === 200,
      `Login failed (${loginResult.status}): ${JSON.stringify(loginResult.body)}`,
    );
    assert(loginResult.body?.token, "Login response missing token.");
    token = loginResult.body.token;

    // 3) Access protected route (/api/auth/me)
    logStep(3, "Accessing protected route /api/auth/me...");
    const meResult = await requestJson(AUTH_ME_API, {
      headers: { Authorization: `Bearer ${token}` },
    });

    assert(
      meResult.ok && meResult.status === 200,
      `Protected route /api/auth/me failed (${meResult.status}): ${JSON.stringify(meResult.body)}`,
    );

    // 4) Read records from MongoDB via API
    logStep(4, "Reading records from /api/users...");
    const listBeforeResult = await requestJson(USERS_API);
    assert(
      listBeforeResult.ok && Array.isArray(listBeforeResult.body),
      `Read users failed (${listBeforeResult.status}).`,
    );

    // 5) Create a record
    logStep(5, "Creating a user record...");
    const createResult = await requestJson(USERS_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: recordName,
        email: recordEmail,
        school: { name: "WEBD 172" },
        completed: false,
      }),
    });

    assert(
      createResult.ok && createResult.status === 201,
      `Create failed (${createResult.status}): ${JSON.stringify(createResult.body)}`,
    );

    createdUserId = createResult.body?._id || createResult.body?.id;
    assert(createdUserId, "Create response missing user id.");

    // 6) Edit the record
    logStep(6, "Editing user record...");
    const updateResult = await requestJson(`${USERS_API}/${createdUserId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: true }),
    });

    assert(
      updateResult.ok && updateResult.status === 200,
      `Update failed (${updateResult.status}): ${JSON.stringify(updateResult.body)}`,
    );
    assert(
      updateResult.body?.completed === true,
      "Update did not persist completed=true.",
    );

    // 7) Access another protected feature (password update route)
    logStep(7, "Calling protected password route /api/users/:id/password...");
    const passwordUpdateResult = await requestJson(
      `${USERS_API}/${createdUserId}/password`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ password: "AnotherPass123!" }),
      },
    );

    assert(
      passwordUpdateResult.ok && passwordUpdateResult.status === 200,
      `Protected password update failed (${passwordUpdateResult.status}): ${JSON.stringify(passwordUpdateResult.body)}`,
    );

    // 8) Verify persistence after create/update (read again)
    logStep(8, "Verifying persistence by reading users again...");
    const listAfterUpdateResult = await requestJson(USERS_API);
    assert(
      listAfterUpdateResult.ok && Array.isArray(listAfterUpdateResult.body),
      `Read-after-update failed (${listAfterUpdateResult.status}).`,
    );

    const persistedUser = listAfterUpdateResult.body.find(
      (user) => (user._id || user.id) === createdUserId,
    );
    assert(persistedUser, "Created record not found on subsequent read.");
    assert(
      persistedUser.completed === true,
      "Updated record value not found on subsequent read.",
    );

    // 9) Delete the record
    logStep(9, "Deleting user record...");
    const deleteResult = await requestJson(`${USERS_API}/${createdUserId}`, {
      method: "DELETE",
    });

    assert(
      deleteResult.ok && deleteResult.status === 200,
      `Delete failed (${deleteResult.status}): ${JSON.stringify(deleteResult.body)}`,
    );

    // 10) Verify deletion persistence
    logStep(10, "Verifying deletion persistence...");
    const listAfterDeleteResult = await requestJson(USERS_API);
    assert(
      listAfterDeleteResult.ok && Array.isArray(listAfterDeleteResult.body),
      `Read-after-delete failed (${listAfterDeleteResult.status}).`,
    );

    const deletedStillPresent = listAfterDeleteResult.body.some(
      (user) => (user._id || user.id) === createdUserId,
    );
    assert(!deletedStillPresent, "Deleted record still present after delete.");

    console.log("\n✅ Minimum Functional Flow PASSED");
    console.log("- A user can register");
    console.log("- A user can log in");
    console.log("- A protected route can be accessed with JWT");
    console.log("- Records can be viewed/created/edited/deleted");
    console.log("- Changes persist in MongoDB across subsequent reads");
  } catch (error) {
    console.error("\n❌ Minimum Functional Flow FAILED");
    console.error(error.message || error);

    if (createdUserId) {
      await requestJson(`${USERS_API}/${createdUserId}`, { method: "DELETE" });
    }

    process.exitCode = 1;
  }
}

run();
