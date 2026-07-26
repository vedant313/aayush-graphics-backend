# Aayush Graphics - Backend Server

Yeh ek chota Node.js server hai jo website aur admin panel ke beech data
share karta hai. Koi complicated setup nahi — sirf Node.js chahiye.

## Files
- `server.js` — asli server code
- `db.json` — aapka saara website data yahan store hota hai
- `package.json` — basic project info

## Local Computer Par Test Karna
1. [nodejs.org](https://nodejs.org) se Node.js install karo (agar nahi hai)
2. Terminal/CMD me is folder ke andar jao
3. Chalao:
   ```
   node server.js
   ```
4. Browser me kholo: `http://localhost:3000/api/health` — agar
   `{"ok":true,...}` dikhe to sab sahi hai.

## Free Hosting Par Deploy Karna (Render.com)

1. [render.com](https://render.com) par free account banao
2. **New +** → **Web Service** par click karo
3. Is `aayush-graphics-backend` folder ko GitHub par upload karo (ya
   Render ka "Deploy from folder" option use karo)
4. Settings:
   - **Build Command:** (khaali chhod do, kuch nahi chahiye)
   - **Start Command:** `node server.js`
   - **Environment Variable** add karo (optional): `ADMIN_PASSWORD` = apna
     password
5. Deploy hone ke baad Render aapko ek URL dega, jaise:
   `https://aayush-graphics-backend.onrender.com`

## Website aur Admin Panel Ko Connect Karna

Deploy hone ke baad jo URL mila, usko in DO files me daal do:

- `aayush-graphics-website/config.js`
- `aayush-graphics-admin/config.js`

Dono me yeh line change karo:
```js
const API_BASE_URL = "https://aayush-graphics-backend.onrender.com";
```
(apna asli URL daalna, aakhir me `/` mat lagana)

Uske baad website aur admin panel dono ko re-upload/re-deploy kar do.
Ab admin panel me kiya gaya har change turant real website par (kisi
bhi device se) dikhega.

## Important Notes
- Default admin password: `admin123` — isse change karne ke liye
  Render me `ADMIN_PASSWORD` environment variable set karo, ya
  `server.js` file me seedha line edit karo.
- **Render ka free plan:** agar 15 minute tak koi request na aaye to
  server "sleep" ho jata hai, phir agli request par 20-30 second lag
  sakte hain start hone me. Yeh normal hai free plan ke liye.
- Free plan par data (`db.json`) kabhi-kabhi server restart/redeploy
  par reset ho sakta hai (Render free tier disk persistent nahi rakhta
  hamesha). Agar aapko permanent storage chahiye, Render ka paid
  "Persistent Disk" add karna hoga, ya koi database (jaise MongoDB
  Atlas free tier) use karna behtar rahega — bata dena to woh version
  bhi bana dunga.
