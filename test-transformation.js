#!/usr/bin/env node
/**
 * Test script to demonstrate the response transformation system
 * Shows the difference between default (clean) and verbose responses
 */

import fetch from 'node-fetch';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '.env') });

const BASECAMP_ACCOUNT_ID = process.env.BASECAMP_ACCOUNT_ID;
const BASECAMP_ACCESS_TOKEN = process.env.BASECAMP_ACCESS_TOKEN;

async function basecampRequest(endpoint) {
  const response = await fetch(`https://3.basecampapi.com/${BASECAMP_ACCOUNT_ID}${endpoint}`, {
    headers: {
      'Authorization': `Bearer ${BASECAMP_ACCESS_TOKEN}`,
      'User-Agent': 'Test Script',
      'Accept': 'application/json'
    }
  });
  return response.json();
}

// Import the transformation system
import { transformResponse } from './src/responseTransformer.js';

async function testTransformation() {
  console.log('🔍 Testing Response Transformation System\n');
  
  // Get raw projects data
  console.log('1️⃣  Fetching raw project data...');
  const rawProjects = await basecampRequest('/projects.json');
  const firstProject = rawProjects[0];
  
  console.log(`\n📊 Raw project size: ${JSON.stringify(firstProject).length} characters`);
  console.log(`   Fields in raw response: ${Object.keys(firstProject).length}`);
  
  // Transform with default options
  console.log('\n2️⃣  Applying default transformation...');
  const cleanProjects = transformResponse(rawProjects, 'projects', {});
  const cleanProject = cleanProjects[0];
  
  console.log(`\n✨ Clean project size: ${JSON.stringify(cleanProject).length} characters`);
  console.log(`   Fields in clean response: ${Object.keys(cleanProject).length}`);
  console.log(`   Size reduction: ${Math.round((1 - JSON.stringify(cleanProject).length / JSON.stringify(firstProject).length) * 100)}%`);
  
  console.log('\n📋 Clean project structure:');
  console.log(JSON.stringify(cleanProject, null, 2));
  
  // Transform with verbose option
  console.log('\n3️⃣  Applying verbose transformation...');
  const verboseProjects = transformResponse(rawProjects, 'projects', { verbose: true });
  const verboseProject = verboseProjects[0];
  
  console.log(`\n📚 Verbose project size: ${JSON.stringify(verboseProject).length} characters`);
  console.log(`   Fields in verbose response: ${Object.keys(verboseProject).length}`);
  
  // Test todo list transformation
  if (firstProject.dock) {
    const todoSet = firstProject.dock.find(d => d.name === 'todoset' && d.enabled);
    if (todoSet) {
      console.log('\n4️⃣  Testing todo list transformation...');
      const rawTodoLists = await basecampRequest(`/buckets/${firstProject.id}/todosets/${todoSet.id}/todolists.json`);
      
      if (rawTodoLists.length > 0) {
        const rawTodoList = rawTodoLists[0];
        console.log(`\n📊 Raw todo list size: ${JSON.stringify(rawTodoList).length} characters`);
        
        const cleanTodoLists = transformResponse(rawTodoLists, 'todolists', {});
        const cleanTodoList = cleanTodoLists[0];
        
        console.log(`✨ Clean todo list size: ${JSON.stringify(cleanTodoList).length} characters`);
        console.log(`   Size reduction: ${Math.round((1 - JSON.stringify(cleanTodoList).length / JSON.stringify(rawTodoList).length) * 100)}%`);
        
        console.log('\n📋 Clean todo list structure:');
        console.log(JSON.stringify(cleanTodoList, null, 2));
      }
    }
  }
  
  console.log('\n✅ Transformation test complete!');
}

testTransformation().catch(console.error);