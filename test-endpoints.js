#!/usr/bin/env node

// Comprehensive test of multiple Basecamp API endpoints
import dotenv from 'dotenv';
import fetch from 'node-fetch';

dotenv.config();

const ACCOUNT_ID = process.env.BASECAMP_ACCOUNT_ID;
const TOKEN = process.env.BASECAMP_ACCESS_TOKEN;
const PROJECT_ID = '42152641'; // CARE / Schnitzer Cares project

if (!ACCOUNT_ID || !TOKEN) {
  console.error('❌ Missing credentials in .env file');
  console.error('Need: BASECAMP_ACCOUNT_ID and BASECAMP_ACCESS_TOKEN');
  process.exit(1);
}

console.log('🔧 Testing Basecamp API endpoints...');
console.log(`Account ID: ${ACCOUNT_ID}`);
console.log(`Token: ${TOKEN.substring(0, 10)}...`);
console.log('─'.repeat(50));

// Helper function for API requests
async function basecampRequest(endpoint, options = {}) {
  const url = `https://3.basecampapi.com/${ACCOUNT_ID}${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      'Authorization': `Bearer ${TOKEN}`,
      'User-Agent': 'Basecamp MCP Test (test@example.com)',
      'Content-Type': 'application/json',
      ...options.headers
    }
  });
  
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`API Error (${response.status}): ${text}`);
  }
  
  return response.json();
}

async function runTests() {
  const results = {
    passed: 0,
    failed: 0,
    tests: []
  };

  // Test 1: List people in the account
  console.log('\n📋 Test 1: List people in the account');
  try {
    const people = await basecampRequest('/people.json');
    console.log(`✅ Found ${people.length} people:`);
    people.slice(0, 5).forEach(person => {
      console.log(`   • ${person.name} (${person.email_address})`);
    });
    if (people.length > 5) {
      console.log(`   ... and ${people.length - 5} more`);
    }
    results.passed++;
    results.tests.push({ name: 'List people', status: 'passed' });
  } catch (error) {
    console.error(`❌ Failed: ${error.message}`);
    results.failed++;
    results.tests.push({ name: 'List people', status: 'failed', error: error.message });
  }

  // Test 2: Get details of the CARE project
  console.log('\n📋 Test 2: Get details of CARE / Schnitzer Cares project');
  try {
    const project = await basecampRequest(`/projects/${PROJECT_ID}.json`);
    console.log(`✅ Project details:`);
    console.log(`   • Name: ${project.name}`);
    console.log(`   • Description: ${project.description || 'No description'}`);
    console.log(`   • Created: ${new Date(project.created_at).toLocaleDateString()}`);
    console.log(`   • Updated: ${new Date(project.updated_at).toLocaleDateString()}`);
    console.log(`   • URL: ${project.app_url}`);
    results.passed++;
    results.tests.push({ name: 'Get project details', status: 'passed' });
  } catch (error) {
    console.error(`❌ Failed: ${error.message}`);
    results.failed++;
    results.tests.push({ name: 'Get project details', status: 'failed', error: error.message });
  }

  // Test 3: List todo lists from the project
  console.log('\n📋 Test 3: List todo lists from CARE project');
  try {
    // First get the project to find the todo set in the dock
    const project = await basecampRequest(`/projects/${PROJECT_ID}.json`);
    
    // Find the todoset in the project's dock
    const todoSet = project.dock.find(item => item.name === 'todoset');
    
    if (todoSet) {
      // Get todo lists from the todo set
      const todoLists = await basecampRequest(`/buckets/${PROJECT_ID}/todosets/${todoSet.id}/todolists.json`);
      
      console.log(`✅ Found ${todoLists.length} todo lists:`);
      todoLists.slice(0, 5).forEach(list => {
        console.log(`   • ${list.title} (${list.completed ? 'completed' : 'active'})`);
        console.log(`     - ${list.completed_todos_count}/${list.todos_count} todos completed`);
      });
      if (todoLists.length > 5) {
        console.log(`   ... and ${todoLists.length - 5} more`);
      }
    } else {
      console.log('⚠️  No todo set found in this project\'s dock');
    }
    results.passed++;
    results.tests.push({ name: 'List todo lists', status: 'passed' });
  } catch (error) {
    console.error(`❌ Failed: ${error.message}`);
    results.failed++;
    results.tests.push({ name: 'List todo lists', status: 'failed', error: error.message });
  }

  // Test 4: Get current user's profile
  console.log('\n📋 Test 4: Get current user\'s profile');
  try {
    const profile = await basecampRequest('/my/profile.json');
    console.log(`✅ Current user profile:`);
    console.log(`   • Name: ${profile.name}`);
    console.log(`   • Email: ${profile.email_address}`);
    console.log(`   • ID: ${profile.id}`);
    console.log(`   • Admin: ${profile.admin ? 'Yes' : 'No'}`);
    console.log(`   • Owner: ${profile.owner ? 'Yes' : 'No'}`);
    console.log(`   • Time zone: ${profile.time_zone || 'Not set'}`);
    results.passed++;
    results.tests.push({ name: 'Get user profile', status: 'passed' });
  } catch (error) {
    console.error(`❌ Failed: ${error.message}`);
    results.failed++;
    results.tests.push({ name: 'Get user profile', status: 'failed', error: error.message });
  }

  // Summary
  console.log('\n' + '═'.repeat(50));
  console.log('📊 Test Summary:');
  console.log(`   ✅ Passed: ${results.passed}`);
  console.log(`   ❌ Failed: ${results.failed}`);
  console.log(`   📋 Total: ${results.tests.length}`);
  console.log('═'.repeat(50));

  // Detailed results
  if (results.failed > 0) {
    console.log('\n❌ Failed tests:');
    results.tests.filter(t => t.status === 'failed').forEach(test => {
      console.log(`   • ${test.name}: ${test.error}`);
    });
  }

  return results;
}

// Run all tests
runTests()
  .then(results => {
    process.exit(results.failed > 0 ? 1 : 0);
  })
  .catch(error => {
    console.error('\n💥 Unexpected error:', error);
    process.exit(1);
  });