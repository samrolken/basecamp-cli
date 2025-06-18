# Getting Your Basecamp OAuth Token - Quick Start

## Step 1: Get Your Account ID
1. Log into Basecamp: https://3.basecamp.com
2. Your account ID is in the URL: `https://3.basecamp.com/[ACCOUNT_ID]/`
3. Save this number

## Step 2: Create an OAuth App
1. Go to: https://launchpad.37signals.com/integrations
2. Click "Register another application"
3. Fill in:
   - Name: `Memex MCP Server`
   - Company: Your company
   - URL: `http://localhost:3000` (doesn't matter for our use)
   - Redirect URI: `http://localhost:3000/callback`
4. Save and note your:
   - Client ID
   - Client Secret

## Step 3: Get an Access Token (Quick Manual Method)

Since we just need a token for personal use, we can use this manual approach:

1. Open this URL in your browser (replace YOUR_CLIENT_ID):
```
https://launchpad.37signals.com/authorization/new?type=web_server&client_id=YOUR_CLIENT_ID&redirect_uri=http://localhost:3000/callback
```

2. Authorize the app
3. You'll be redirected to: `http://localhost:3000/callback?code=SOME_CODE`
4. Copy the CODE from the URL

5. Run this curl command (replace values):
```bash
curl -X POST https://launchpad.37signals.com/authorization/token \
  -d "type=web_server" \
  -d "client_id=YOUR_CLIENT_ID" \
  -d "redirect_uri=http://localhost:3000/callback" \
  -d "client_secret=YOUR_CLIENT_SECRET" \
  -d "code=YOUR_CODE"
```

6. You'll get back:
```json
{
  "access_token": "YOUR_ACCESS_TOKEN",
  "refresh_token": "YOUR_REFRESH_TOKEN",
  "expires_in": 1209600
}
```

## Step 4: Test Your Token
```bash
curl -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
     -H "User-Agent: Memex MCP (your@email.com)" \
     https://3.basecampapi.com/YOUR_ACCOUNT_ID/projects.json
```

If you see JSON with your projects, you're ready!

## Step 5: Configure the MCP Server
Create `.env` file:
```
BASECAMP_ACCOUNT_ID=your_account_id
BASECAMP_ACCESS_TOKEN=your_access_token
```

That's it! The token lasts 2 weeks, then you'll need to refresh it.