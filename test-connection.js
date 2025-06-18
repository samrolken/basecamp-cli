#!/usr/bin/env node

// Direct test of Basecamp connection - no MCP protocol
import dotenv from 'dotenv';
import fetch from 'node-fetch';

dotenv.config();

const ACCOUNT_ID = process.env.BASECAMP_ACCOUNT_ID;
const TOKEN = process.env.BASECAMP_ACCESS_TOKEN;

if (!ACCOUNT_ID || !TOKEN) {
  console.error('❌ Missing credentials in .env file');
  console.error('Need: BASECAMP_ACCOUNT_ID and BASECAMP_ACCESS_TOKEN');
  process.exit(1);
}

console.log('🔧 Testing Basecamp connection...');
console.log(`Account ID: ${ACCOUNT_ID}`);
console.log(`Token: ${TOKEN.substring(0, 10)}...`);

async function test() {
  try {
    const response = await fetch(
      `https://3.basecampapi.com/${ACCOUNT_ID}/projects.json`,
      {
        headers: {
          'Authorization': `Bearer ${TOKEN}`,
          'User-Agent': 'Memex Test (test@example.com)'
        }
      }
    );
    
    console.log(`\n📡 Response status: ${response.status}`);
    
    if (!response.ok) {
      const text = await response.text();
      console.error('❌ API Error:', text);
      return;
    }
    
    const projects = await response.json();
    console.log(`\n✅ Success! Found ${projects.length} projects:\n`);
    
    projects.forEach(p => {
      console.log(`  • ${p.name} (ID: ${p.id})`);
    });
    
  } catch (error) {
    console.error('\n❌ Connection failed:', error.message);
  }
}

test();