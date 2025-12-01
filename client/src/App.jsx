import React, { useEffect, useCallback, useRef } from 'react';
import { getEmbedSDK } from '@looker/embed-sdk';
import './App.css';

// Configuration
const LOOKER_HOST = import.meta.env.VITE_LOOKER_HOST;
const DASHBOARD_ID = import.meta.env.VITE_DASHBOARD_ID;
const API_HOST = import.meta.env.VITE_API_HOST;

function App() {
  const embedContainer = useRef(null);
  const embedCreated = useRef(false);

  const setupEmbed = useCallback(() => {
    if (embedCreated.current) return;
    embedCreated.current = true;

    // 1. Initialize the SDK in Cookieless mode
    // We provide the address of the Looker instance and the endpoint on OUR backend
    const lookerEmbedSdk = getEmbedSDK()
    lookerEmbedSdk.initCookieless(LOOKER_HOST, `${API_HOST}/acquire-session`, `${API_HOST}/generate-tokens`);

    // 2. Build the embedded content
    const container = document.getElementById('embed-container');
    if (container) {
      container.innerHTML = '';
    }

    lookerEmbedSdk.createDashboardWithId(DASHBOARD_ID)
      .withDynamicIFrameHeight()
      .appendTo('#embed-container') // The ID of the div below
      .withClassName('w-full')
      .withClassName('h-full')
      .build()
      .connect()
      .then((embed) => {
        console.log('Embed established:', embed);
      })
      .catch((error) => {
        console.error('Connection error:', error);
        embedCreated.current = false; // Allow retry on error
      });
  }, []);

  useEffect(() => {
    setupEmbed();
  }, [setupEmbed]);

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <h1>Looker Cookieless Embed Demo</h1>

      {/* Container for the Looker Iframe */}
      <div
        id="embed-container"
        ref={embedContainer}
        style={{
          width: '100%',
          minHeight: '600px',
          border: '1px solid #ccc',
          marginTop: '20px'
        }}

      />
    </div>
  );
}

export default App;