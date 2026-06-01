async function run() {
  const base = 'http://localhost:3002';
  const registerPayload = {
    firstName: 'Test',
    middleName: null,
    lastName: 'User',
    gender: 'other',
    birthdate: '1990-01-01',
    email: `test+${Date.now()}@example.com`,
    password: 'password123'
  };

  console.log('Registering user...');
  const regRes = await fetch(base + '/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(registerPayload)
  });
  console.log('Register status', regRes.status);
  const regText = await regRes.text();
  console.log('Register body:', regText);

  if (regRes.ok) {
    const { email } = JSON.parse(regText).user;
    console.log('Registered:', email);

    console.log('Logging in...');
    const loginRes = await fetch(base + '/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: 'password123' })
    });
    console.log('Login status', loginRes.status);
    const loginText = await loginRes.text();
    console.log('Login body:', loginText);
  }
}

run().catch(e => { console.error('Error', e); process.exit(1); });