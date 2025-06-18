#!/usr/bin/env node

import http from 'http';
import { URL } from 'url';
import fetch from 'node-fetch';
import open from 'open';
import fs from 'fs/promises';
import readline from 'readline';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (prompt) => new Promise(resolve => rl.question(prompt, resolve));

console.log('🔐 Basecamp OAuth Token Generator\n');

async function getToken() {
  // Step 1: Get credentials
  console.log('First, we need your OAuth app credentials from:');
  console.log('https://launchpad.37signals.com/integrations\n');
  
  const clientId = await question('Enter your Client ID: ');
  const clientSecret = await question('Enter your Client Secret: ');
  const accountId = await question('Enter your Basecamp Account ID: ');
  
  // Step 2: Set up local server to catch redirect
  const redirectUri = 'http://localhost:8888/callback';
  let authCode = null;
  
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, `http://${req.headers.host}`);
    
    if (url.pathname === '/callback') {
      authCode = url.searchParams.get('code');
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(`
        <html>
          <body style="font-family: sans-serif; padding: 40px;">
            <h1>✅ Authorization received!</h1>
            <p>You can close this window and return to the terminal.</p>
          </body>
        </html>
      `);
      server.close();
    }
  });
  
  await new Promise(resolve => server.listen(8888, resolve));
  
  // Step 3: Open browser for authorization
  const authUrl = `https://launchpad.37signals.com/authorization/new?type=web_server&client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}`;
  
  console.log('\n🌐 Opening browser for authorization...');
  console.log('If browser doesn\'t open, visit:');
  console.log(authUrl);
  
  try {
    await open(authUrl);
  } catch (e) {
    console.log('\nCouldn\'t open browser automatically.');
  }
  
  // Step 4: Wait for callback
  console.log('\n⏳ Waiting for authorization...');
  
  await new Promise(resolve => {
    const checkInterval = setInterval(() => {
      if (authCode) {
        clearInterval(checkInterval);
        resolve();
      }
    }, 100);
  });
  
  console.log('✅ Got authorization code!');
  
  // Step 5: Exchange code for token
  console.log('\n🔄 Exchanging code for access token...');
  
  const tokenResponse = await fetch('https://launchpad.37signals.com/authorization/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: new URLSearchParams({
      type: 'web_server',
      client_id: clientId,
      redirect_uri: redirectUri,
      client_secret: clientSecret,
      code: authCode
    })
  });
  
  if (!tokenResponse.ok) {
    const error = await tokenResponse.text();
    throw new Error(`Token exchange failed: ${error}`);
  }
  
  const tokenData = await tokenResponse.json();
  
  // Step 6: Save to .env
  const envContent = `# Basecamp OAuth credentials
BASECAMP_ACCOUNT_ID=${accountId}
BASECAMP_ACCESS_TOKEN=${tokenData.access_token}

# OAuth app credentials (for token refresh)
BASECAMP_CLIENT_ID=${clientId}
BASECAMP_CLIENT_SECRET=${clientSecret}
BASECAMP_REFRESH_TOKEN=${tokenData.refresh_token}

# Token expires at: ${new Date(Date.now() + tokenData.expires_in * 1000).toISOString()}
`;
  
  await fs.writeFile('.env', envContent);
  
  console.log('\n✅ Success! Token saved to .env file');
  console.log(`   Access token: ${tokenData.access_token.substring(0, 20)}...`);
  console.log(`   Expires in: ${tokenData.expires_in / 86400} days`);
  
  // Step 7: Test the token
  console.log('\n🧪 Testing connection...');
  
  const testResponse = await fetch(`https://3.basecampapi.com/${accountId}/projects.json`, {
    headers: {
      'Authorization': `Bearer ${tokenData.access_token}`,
      'User-Agent': 'Memex MCP (test@example.com)'
    }
  });
  
  if (testResponse.ok) {
    const projects = await testResponse.json();
    console.log(`✅ Connection successful! Found ${projects.length} projects.`);
  } else {
    console.log('⚠️  Token saved but test failed. Check your Account ID.');
  }
  
  rl.close();
}

getToken().catch(error => {
  console.error('\n❌ Error:', error.message);
  rl.close();
  process.exit(1);
});