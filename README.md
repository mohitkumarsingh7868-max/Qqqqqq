# Shellcase – iPhone Back Covers Website

Premium aur Girls iPhone covers ki static website (HTML + CSS + JavaScript). Koi server ya build ki zarurat nahi.

## Files
- `index.html`: website ka page
- `style.css`: theme / design
- `app.js`: products, cart, GST, filters
- `products.json`: saare covers ka data (naam, price, photos ki sankhya)
- `images/<model-slug>/<cover-id>/<n>.jpg`: cover ki photos
- `images/common/magsafe-features/1.jpg`: ye photo har cover ki gallery me last me aati hai

## GitHub Pages par live kaise kare
1. github.com par naya repository banao (jaise `shellcase`), Public rakho.
2. **Add file > Upload files** par jao. Pehle `index.html`, `style.css`, `app.js`, `products.json`, `README.md`, `.nojekyll` upload karo, phir **Commit changes**.
3. Phir `images` folder upload karo. GitHub ek baar me sirf 100 files leta hai, isliye `images` ke andar ke folders 2 ya 3 baar me upload karo.
4. **Settings > Pages** me **Source: Deploy from a branch**, **Branch: main**, **Folder: / (root)** chuno aur Save karo.
5. 1 se 2 minute baad site is link par khulegi: `https://<tumhara-username>.github.io/<repo-name>/`

Git command se karna ho to:
```
git init
git add .
git commit -m "Shellcase website"
git branch -M main
git remote add origin https://github.com/<username>/<repo>.git
git push -u origin main
```

## Naya cover ya photo kaise jode
1. Photos `images/<model-slug>/<cover-id>/1.jpg, 2.jpg, ...` me rakho (jaise `images/iphone-17/cover-07/1.jpg`).
2. `products.json` me ek naya product block jodo. `price` 129 (regular) ya 199 (premium), `tier` `regular` ya `premium`, `category` `girls` ya `general`, `imageCount` = photos ki sankhya.
3. List me jo cover upar rakhna hai use pehle likho.

## Prices aur GST
- Regular cover ₹129, premium cover ₹199 (GST se pehle).
- 18% GST cart me subtotal ke upar add hota hai. Rate `products.json` me `gstRate` se badalta hai.
- 2 ya zyada covers par delivery free hai (`freeDeliveryAt`). Isse kam par delivery fee ₹49 (`deliveryFee`).

Note: ye frontend demo hai. Cart aur orders sirf browser me save hote hain. Asli payment ke liye payment gateway aur backend alag se jodna padega.

## Vercel par live kaise kare (free `.vercel.app` link)
1. Pehle upar wale steps se files GitHub repository me upload karo (repo me ye sab dikhna chahiye: `index.html`, `style.css`, `app.js`, `products.json`, `vercel.json` aur `images` folder).
2. vercel.com par **Continue with GitHub** se login karo.
3. **Add New > Project** me apni repository ke saamne **Import** dabao.
4. Framework Preset **Other** rehne do. Build Command aur Output Directory khali chhod do. **Deploy** dabao.
5. 1 minute me link milega: `https://<project-name>.vercel.app`. Project ka naam **Settings > General** me badal sakte ho, jaise `shellcase`.
6. Apna `.com` domain chahiye to **Settings > Domains** me jodo (domain kharidna padta hai).
7. Agle badlav ke liye GitHub me file badlo. Vercel khud dobara deploy kar dega.

## Cashfree payment (online + COD)
- `api/create-order.js` aur `api/verify-order.js` Vercel ke serverless functions hain. Inhe `api` folder me hi rakhna.
- Vercel me **Settings > Environment Variables** me ye 3 jodo, phir **Redeploy** karo:
  - `CASHFREE_APP_ID` = Cashfree ka App ID
  - `CASHFREE_SECRET_KEY` = Cashfree ka Secret Key
  - `CASHFREE_ENV` = `sandbox` (test ke liye) ya `production` (live ke liye)
- Keys kabhi GitHub me mat daalna.
- `products.json` me `whatsapp` ke saamne apna number likho (country code ke saath, jaise `919876543210`). Order ki details isi number par WhatsApp se aati hain.
