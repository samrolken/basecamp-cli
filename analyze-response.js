import dotenv from 'dotenv';
import fetch from 'node-fetch';
dotenv.config();

const response = await fetch(
  `https://3.basecampapi.com/${process.env.BASECAMP_ACCOUNT_ID}/projects.json`,
  {
    headers: {
      'Authorization': `Bearer ${process.env.BASECAMP_ACCESS_TOKEN}`,
      'User-Agent': 'Test'
    }
  }
);

const data = await response.json();
console.log('Projects count:', data.length);
console.log('Raw JSON size:', JSON.stringify(data).length, 'bytes');
console.log('Pretty JSON size:', JSON.stringify(data, null, 2).length, 'bytes');
console.log('\nSample project structure:');
console.log('Keys:', Object.keys(data[0]).join(', '));
console.log('\nFirst project (pretty printed):');
console.log(JSON.stringify(data[0], null, 2));

// Calculate size of tool response
const toolResponse = { projects: data };
console.log('\nTool response size (wrapped in {projects:}):', JSON.stringify(toolResponse).length, 'bytes');
console.log('Tool response pretty size:', JSON.stringify(toolResponse, null, 2).length, 'bytes');