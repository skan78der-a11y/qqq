# cPanel Deployment Guide

## The Problem
Your website shows **Error 503: Service Unavailable** because `server.js` uses `app.listen()` which is incompatible with cPanel's Phusion Passenger system.

## The Solution
Use the **`app.js`** file instead, which exports the Express app for Passenger to manage.

---

## Step-by-Step Deployment Instructions

### 1. **Prepare Your Files**

Create a ZIP file with these files (excluding node_modules):
- ✅ `app.js` (cPanel-compatible version)
- ✅ `package.json`
- ✅ `index.html`
- ✅ All `.js`, `.css`, `.svg`, `.png`, `.jpg`, `.otf` files
- ❌ **DO NOT include** `node_modules/` folder
- ❌ **DO NOT include** `server.js` (only needed for Replit)

### 2. **Upload to cPanel**

1. Login to your cPanel account
2. Go to **File Manager**
3. Navigate to your home directory (NOT `public_html`)
4. Create a new folder (e.g., `fourmeme-app`)
5. Upload and extract your ZIP file into this folder

### 3. **Setup Node.js Application**

1. In cPanel, go to **Software** section → **Setup Node.js App**
2. Click **"Create Application"**
3. Fill in the configuration:

   | Field | Value |
   |-------|-------|
   | **Node.js version** | 18.14.1 or latest available |
   | **Application mode** | Production |
   | **Application root** | `fourmeme-app` (or your folder name) |
   | **Application URL** | Choose your URL (e.g., `vote` for yourdomain.com/vote) |
   | **Application startup file** | `app.js` |

4. Click **"Create"**

### 4. **Install Dependencies**

1. Still in **Setup Node.js App**, click **"Edit"** on your application
2. Scroll down and click **"RUN NPM INSTALL"** button
3. Wait for the success message (may take 30-60 seconds)

### 5. **Add Environment Variables (Optional)**

If you want Telegram notifications:

1. In the same page, scroll to **"Environment Variables"** section
2. Click **"Add Variable"** for each:
   - Name: `TELEGRAM_BOT_TOKEN`, Value: your bot token
   - Name: `TELEGRAM_CHAT_ID`, Value: your chat ID

### 6. **Start the Application**

1. Click **"RESTART"** button
2. Wait a few seconds
3. Click **"OPEN"** to test your application

---

## Testing Dynamic Token Pages

Your app supports dynamic token addresses. Test it by visiting:

```
https://yourdomain.com/your-app-url/0xea17D7DF622B4892B5C2f222478dB8955B54288B
```

Replace `0xea17...` with any BSC token address from DexScreener.

---

## Troubleshooting

### Still getting 503 error?

**Check these:**

1. **Verify startup file**: Make sure it says `app.js` (not `server.js`)
2. **Check logs**: In cPanel Node.js App settings, look for the Passenger log file path
3. **Node.js version**: Try switching to Node.js 16.x or 18.x
4. **Run NPM Install again**: Click the button again if dependencies failed
5. **Check file permissions**: Files should be readable (644), folders (755)

### How to view error logs?

1. In **Setup Node.js App**, click **"Edit"** on your app
2. Look for "Passenger log file" path (e.g., `/home/username/logs/fourmeme-app_stderr.log`)
3. Go to **File Manager** and open that log file
4. Look for error messages

### Common Errors:

**"Cannot find module 'express'"**
→ Run NPM Install again

**"ENOENT: no such file or directory, open 'index.html'"**
→ Make sure all files are in the Application Root folder

**"Module parse failed"**
→ Try a different Node.js version (18.x, 16.x, or 14.x)

---

## File Differences: server.js vs app.js

### ❌ server.js (Replit/Standard hosting)
```javascript
// At the end of file:
app.listen(PORT, HOST, () => {
  console.log(`Server running...`);
});
```

### ✅ app.js (cPanel/Passenger hosting)
```javascript
// At the end of file:
module.exports = app;
```

**Why?** Phusion Passenger automatically manages the server and port binding. Your code just needs to export the Express app.

---

## Need More Help?

Contact your hosting provider's support and share:
- Error message from Passenger logs
- Node.js version you're using
- Application startup file name (`app.js`)
- Screenshot of your Node.js App configuration

---

## Success Checklist

✅ Files uploaded to application root folder  
✅ `app.js` set as Application Startup File  
✅ NPM Install completed successfully  
✅ Application shows as "RUNNING" in cPanel  
✅ Website loads without 503 error  
✅ Token address URLs work (e.g., /0xea17...)  
✅ Environment variables added (optional)  

**Your app should now be working!** 🎉
