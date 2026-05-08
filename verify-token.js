const fetch = globalThis.fetch;

const baseUrl = 'http://localhost:3002';
const email = `testuser+${Date.now()}@example.com`;
const password = 'Password123!';

async function request(path, options = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const body = await res.text();
  let data;
  try {
    data = JSON.parse(body);
  } catch (_err) {
    data = body;
  }
  return { status: res.status, data };
}

async function test() {
  console.log('Checking /api/auth/me without token...');
  const without = await request('/api/auth/me');
  console.log('status', without.status);
  console.log('body', without.data);

  console.log(`\nRegistering ${email}...`);
  const register = await request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  console.log('register status', register.status);
  console.log('register body', register.data);

  if (register.status !== 200 && register.status !== 201) {
    console.log('Maybe user already exists, trying login...');
  }

  console.log('Logging in...');
  const login = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  console.log('login status', login.status);
  console.log('login body', login.data);

  const token = login.data?.token;
  if (!token) {
    console.error('No token received from login');
    return;
  }

  console.log('Fetching /api/auth/me with token...');
  const withToken = await request('/api/auth/me', {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
  });
  console.log('status', withToken.status);
  console.log('body', withToken.data);
}

test().catch(err => console.error(err));
