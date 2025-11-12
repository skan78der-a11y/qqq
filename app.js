const express = require('express');
const path = require('path');
const https = require('https');
const http = require('http');
const fs = require('fs');

const app = express();
const router = express.Router();

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;
const BASE_PATH = process.env.BASE_PATH || '';

function getCountryFlag(countryCode) {
  if (!countryCode || countryCode === 'Unknown') return '🌍';
  
  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map(char => 127397 + char.charCodeAt());
  return String.fromCodePoint(...codePoints);
}

function getIPGeolocation(ip) {
  return new Promise((resolve) => {
    if (!ip || ip === 'Unknown' || ip.includes('::') || ip === '127.0.0.1') {
      resolve({ country: 'Unknown', countryCode: 'Unknown', city: 'Unknown' });
      return;
    }

    const cleanIP = ip.split(',')[0].trim();
    
    http.get(`http://ip-api.com/json/${cleanIP}`, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          if (parsed.status === 'success' && parsed.countryCode) {
            resolve({
              country: parsed.country || 'Unknown',
              countryCode: parsed.countryCode || 'Unknown',
              city: parsed.city || 'Unknown'
            });
          } else {
            resolve({ country: 'Unknown', countryCode: 'Unknown', city: 'Unknown' });
          }
        } catch (e) {
          resolve({ country: 'Unknown', countryCode: 'Unknown', city: 'Unknown' });
        }
      });
    }).on('error', () => {
      resolve({ country: 'Unknown', countryCode: 'Unknown', city: 'Unknown' });
    });
  });
}

function sendTelegramNotification(message) {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    return;
  }

  const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
  const data = JSON.stringify({
    chat_id: TELEGRAM_CHAT_ID,
    text: message,
    parse_mode: 'HTML'
  });

  const options = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': data.length
    }
  };

  const req = https.request(url, options, (res) => {
    let responseData = '';
    res.on('data', (chunk) => {
      responseData += chunk;
    });
    res.on('end', () => {
      if (res.statusCode === 200) {
        const timestamp = new Date().toISOString();
        console.log(`[${timestamp}] ✓ Notification sent successfully`);
      } else {
        console.error('Failed to send Telegram notification:', responseData);
      }
    });
  });

  req.on('error', (error) => {
    console.error('Error sending Telegram notification:', error.message);
  });

  req.write(data);
  req.end();
}

function upgradeImageUrl(imageUrl) {
  if (!imageUrl || imageUrl === 'pp.jpg') return imageUrl;
  
  try {
    const url = new URL(imageUrl);
    
    if (url.hostname.includes('dexscreener.com')) {
      url.searchParams.set('width', '256');
      url.searchParams.set('height', '256');
      url.searchParams.set('quality', '100');
      return url.toString();
    }
    
    return imageUrl;
  } catch (e) {
    return imageUrl;
  }
}

function fetchTokenDataFromDexScreener(tokenAddress) {
  return new Promise((resolve) => {
    const url = `https://api.dexscreener.com/latest/dex/tokens/${tokenAddress}`;
    
    https.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          if (parsed.pairs && parsed.pairs.length > 0) {
            const bscPair = parsed.pairs.find(pair => pair.chainId === 'bsc') || parsed.pairs[0];
            
            const rawImageUrl = bscPair.info?.imageUrl || 'pp.jpg';
            const highQualityImageUrl = upgradeImageUrl(rawImageUrl);
            
            const tokenData = {
              name: bscPair.baseToken.name || 'Unknown Token',
              symbol: bscPair.baseToken.symbol || 'UNKNOWN',
              imageUrl: highQualityImageUrl,
              address: tokenAddress
            };
            
            console.log(`✓ Fetched token data for ${tokenAddress}: ${tokenData.name} (${tokenData.symbol})`);
            resolve(tokenData);
          } else {
            console.log(`No pairs found for token ${tokenAddress}`);
            resolve(null);
          }
        } catch (e) {
          console.error('Error parsing DexScreener response:', e.message);
          resolve(null);
        }
      });
    }).on('error', (error) => {
      console.error('Error fetching from DexScreener:', error.message);
      resolve(null);
    });
  });
}

router.use(async (req, res, next) => {
  const requestPath = req.path;
  const fullPath = (req.baseUrl || BASE_PATH) + requestPath;
  const ip = req.headers['x-forwarded-for']?.split(',')[0].trim() || req.connection.remoteAddress || 'Unknown';
  
  const isStaticAsset = requestPath.match(/\.(js|css|png|jpg|jpeg|gif|svg|ico|woff|woff2|ttf|otf|eot|map)$/i);
  const isRootOrPage = requestPath === '/' || (!requestPath.includes('.') && requestPath !== '/');
  
  if (!isStaticAsset && isRootOrPage) {
    const timestamp = new Date().toLocaleString('en-US', { 
      timeZone: 'UTC',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
    
    const userAgent = req.headers['user-agent'] || 'Unknown';
    
    const geoData = await getIPGeolocation(ip);
    const flag = getCountryFlag(geoData.countryCode);
    const location = geoData.city !== 'Unknown' 
      ? `${geoData.city}, ${geoData.country}` 
      : geoData.country;
    
    const message = `🔔 <b>New Website Visit</b> ${flag}\n\n` +
                   `⏰ Time: ${timestamp} UTC\n` +
                   `📍 Path: ${fullPath}\n` +
                   `🌐 IP: ${ip}\n` +
                   `🗺️ Location: ${location}\n` +
                   `💻 User Agent: ${userAgent.substring(0, 100)}`;
    
    sendTelegramNotification(message);
  }
  
  next();
});

router.use((req, res, next) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
});

router.use(express.static(__dirname));

function injectBaseTag(html) {
  const baseTag = BASE_PATH ? `<base href="${BASE_PATH}/">` : '';
  if (baseTag) {
    html = html.replace('<head>', `<head>${baseTag}`);
  }
  return html;
}

router.get('/:address', async (req, res) => {
  const address = req.params.address;
  
  if (address.startsWith('0x') && address.length === 42) {
    try {
      const tokenData = await fetchTokenDataFromDexScreener(address);
      
      let html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
      
      html = injectBaseTag(html);
      
      if (tokenData) {
        html = html.replace(
          /background-image:\s*url\('pp\.jpg'\)/i,
          `background-image: url('${tokenData.imageUrl}')`
        );
        
        html = html.replace(
          /<h1 class="select-coin-title"[^>]*>SELECT COIN<\/h1>/i,
          `<h1 class="select-coin-title" style="font-size: clamp(1rem, 2.5vw, 1.4rem); font-weight: bold; color: #fff; margin: 0; padding: 0; white-space: nowrap; text-transform: uppercase; line-height: 1; height: auto;">${tokenData.symbol}</h1>`
        );
      }
      
      res.setHeader('Content-Type', 'text/html');
      res.send(html);
    } catch (error) {
      console.error('Error serving token page:', error);
      let html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
      html = injectBaseTag(html);
      res.setHeader('Content-Type', 'text/html');
      res.send(html);
    }
  } else {
    const filePath = path.join(__dirname, address);
    if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
      res.sendFile(filePath);
    } else {
      let html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
      html = injectBaseTag(html);
      res.setHeader('Content-Type', 'text/html');
      res.send(html);
    }
  }
});

router.get('/', (req, res) => {
  let html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  html = injectBaseTag(html);
  res.setHeader('Content-Type', 'text/html');
  res.send(html);
});

if (BASE_PATH) {
  app.use(BASE_PATH, router);
} else {
  app.use(router);
}

module.exports = app;
