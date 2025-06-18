import dotenv from 'dotenv';
import https from 'https';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function refreshToken() {
  if (!process.env.BASECAMP_REFRESH_TOKEN || !process.env.BASECAMP_CLIENT_ID || !process.env.BASECAMP_CLIENT_SECRET) {
    console.error('❌ Missing required credentials in .env file');
    process.exit(1);
  }

  const params = new URLSearchParams({
    type: 'refresh',
    refresh_token: process.env.BASECAMP_REFRESH_TOKEN,
    client_id: process.env.BASECAMP_CLIENT_ID,
    client_secret: process.env.BASECAMP_CLIENT_SECRET
  });

  const options = {
    hostname: 'launchpad.37signals.com',
    path: '/authorization/token',
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Content-Length': params.toString().length
    }
  };

  return new Promise((resolve, reject) => {
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        if (res.statusCode === 200) {
          resolve(JSON.parse(data));
        } else {
          reject(new Error(`HTTP ${res.statusCode}: ${data}`));
        }
      });
    });

    req.on('error', reject);
    req.write(params.toString());
    req.end();
  });
}

async function updateEnvFile(newToken) {
  const envPath = path.join(__dirname, '.env');
  let envContent = fs.readFileSync(envPath, 'utf8');
  
  // Update the access token
  envContent = envContent.replace(
    /BASECAMP_ACCESS_TOKEN=.*/,
    `BASECAMP_ACCESS_TOKEN=${newToken}`
  );
  
  // Update the expiry comment
  const expiryDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();
  envContent = envContent.replace(
    /# Token expires at: .*/,
    `# Token expires at: ${expiryDate}`
  );
  
  fs.writeFileSync(envPath, envContent);
  console.log(`✅ Updated .env file with new token (expires: ${expiryDate})`);
}

async function main() {
  console.log('🔄 Refreshing Basecamp OAuth token...');
  
  try {
    const response = await refreshToken();
    await updateEnvFile(response.access_token);
    console.log('✅ Token refreshed successfully!');
  } catch (error) {
    console.error('❌ Failed to refresh token:', error.message);
    process.exit(1);
  }
}

main();