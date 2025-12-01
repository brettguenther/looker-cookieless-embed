require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { LookerNodeSDK } = require('@looker/sdk-node');
const { getCache, setCache } = require('./utils');

const app = express();
const port = 3001;
const embed_domain='http://localhost:5173'

// Allow the React app (running on port 5173) to call this server
app.use(cors({ origin: embed_domain }));
app.use(express.json());

// Initialize the Looker SDK using environment variables
const sdk = LookerNodeSDK.init40();

/**
 * Endpoint to acquire a cookieless embed session.
 * The React frontend calls this to get the tokens needed to load the iframe.
 */
// Store the session reference token in filesystem cache (DEMO ONLY)
// In production, use a secure session store (e.g., Redis, encrypted cookies)
// let currentSessionReferenceToken = null;

app.get('/acquire-session', async (req, res) => {
  try {
    // 1. Define the user you want to embed.
    // In a real app, you would determine this based on the logged-in user's session.

    const external_user_id = "embed_user_123";
    const cacheKey = `${req.headers['user-agent']}-${external_user_id}`;
    
    const cachedTokens = await getCache(cacheKey);
    
    const userDefinition = {
      // Unique ID for the user in YOUR application
      external_user_id: external_user_id, 
      session_length: 3600,
      first_name: "Embed" ,
      last_name: "User",
      external_group_id: "customer-a",
      force_logout_login: true,
      // Permissions required to view the content
      permissions: [
        'access_data',
        'see_looks',
        'see_user_dashboards',
        'see_lookml_dashboards',
        'explore'
      ],
      // Models the user is allowed to access
      models: ['basic_ecomm'], 
      // Optional: User attributes (e.g., for row-level security)
      user_attributes: {
        locale: 'en_US'
      },
      // Allow the embed to run on this domain (dynamic based on request)
      embed_domain: req.headers.origin || 'http://localhost:5173',
      session_reference_token: cachedTokens ? cachedTokens.session_reference_token : undefined,
    };

    console.log('Acquiring session for user:', userDefinition);

    // 2. Call the Looker API to create the session
    const response = await sdk.ok(
      sdk.acquire_embed_cookieless_session(userDefinition, {
        headers: {
          'User-Agent': req.headers['user-agent']
        }
      })
    );

    console.log('Looker response:', JSON.stringify(response, null, 2));

    // 3. Return the tokens to the frontend
    // IMPORTANT: Strip the session_reference_token and store it server-side
    const { session_reference_token, ...clientResponse } = response;

    // currentSessionReferenceToken = session_reference_token;
    await setCache(cacheKey, response , 3600);

    res.json(clientResponse);

  } catch (error) {
    console.error('Error acquiring session:', error);
    res.status(400).json({ error: 'Failed to acquire session' });
  }
});

/**
 * Endpoint to generate new tokens for an active session.
 * Called by the Embed SDK when tokens are about to expire.
 */
app.put('/generate-tokens', async (req, res) => {
  try {
    const { api_token, navigation_token } = req.body;
    const userAgent = req.headers['user-agent'];
    const external_user_id = "embed_user_123";
    const cacheKey = `${userAgent}-${external_user_id}`;
    const cachedTokens = await getCache(cacheKey);

    if (!cachedTokens) {
      return res.status(403).json({ error: 'No active session' });
    }

    const response = await sdk.ok(
      sdk.generate_tokens_for_cookieless_session(
        {
          api_token,
          navigation_token,
          session_reference_token: cachedTokens.session_reference_token
        },
        {
          headers: {
            'User-Agent': userAgent
          }
        }
      )
    );

    // Update stored token if needed (though usually it stays the same until expiry)
    if (response.session_reference_token) {
      // currentSessionReferenceToken = response.session_reference_token;
      await setCache(cacheKey, response , 3600);
    }

    // Return new tokens to client, keeping reference token secure
    const { session_reference_token, ...clientResponse } = response;
    res.json(clientResponse);

  } catch (error) {
    console.error('Error generating tokens:', error);
    // res.status(500).json({ error: 'Failed to generate tokens' });
    // if (error.message?.includes('Invalid input tokens provided')) {
      // The Looker UI does not know how to handle bad tokens. This shouldn't happen but if it does expire the session. If the token is bad there is not much that that the Looker UI can do.
       res.json({
        session_reference_token_ttl: 0,
      })
    // }
  }
});

app.listen(port, () => {
  console.log(`Backend running at http://localhost:${port}`);
});