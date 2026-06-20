# QR Hero | Premium Client-Side QR Code Generator

A highly functional, custom QR Code Generator web application. It runs 100% client-side with zero dependencies, zero paid APIs, and is fully ready for deployment on Vercel's free Hobby plan.

## 🚀 Key Features

* **Real, Scannable QR Codes**: Generate instant, valid, and easily scannable QR codes for various formats (Text, URL, WiFi Network, Email, SMS, Phone Number).
* **High-Res PNG Downloads**: Direct high-resolution output (1000px wide canvas) for crisp print/digital use.
* **Premium Dark Theme**: Sleek, immersive modern UI built using CSS variables, custom background glow filters, glassmorphic panels, and responsive grid layouts.
* **Custom Logo Uploads**: Embed a custom PNG/JPG logo directly in the center of the QR code (with automated background masking to prevent scan conflicts).
* **Color & Style Pickers**: Complete design customizability, including dark/light color pickers, margins, and error correction levels (Low, Medium, Quartile, High).
* **Local History Log**: Saves your last 10 generated QR codes in browser local storage for easy editing/re-loading.
* **Built for Digital Heroes Button**: Directly integrated navigation linking to [Digital Heroes Co](https://digitalheroesco.com).
* **Creator Details**: Created by Yash Sachin Kalyani (yashkalyani090@gmail.com) clearly and permanently displayed in the footer.

## 📁 File Structure

```text
/
├── index.html         # Main HTML layout, includes CDN scripts for node-qrcode and Lucide Icons
├── style.css          # Design system, responsive grid layouts, and custom theme variables
├── app.js             # Logic for forms, QR compiling, logo canvas overlay, and history management
├── vercel.json        # Performance headers and security settings for Vercel Hobby hosting
└── README.md          # Project instructions and features guide
```

## 🛠️ How to Run Locally

Since this app is built purely with client-side HTML, CSS, and JS, there is **no compile step or installation required**:

1. Clone or download this project.
2. Double-click the `index.html` file to open it directly in any web browser.
3. Or, run a local web server from the project directory:
   ```bash
   npx serve
   ```
   Open `http://localhost:3000` in your browser.

## ☁️ How to Deploy on Vercel

This project is structured for **zero-config Vercel deployment**:

1. Push this directory to your public or private GitHub repository.
2. Go to [Vercel](https://vercel.com) and log into your account.
3. Click **"Add New"** > **"Project"** and select your GitHub repository.
4. Leave all settings as default (Framework Preset: **Other**, Build Command: **None**, Output Directory: **None**).
5. Click **"Deploy"**. The site will be live on a secure HTTPS URL in under 10 seconds!

---

### Created By
* **Name**: Yash Sachin Kalyani
* **Email**: [yashkalyani090@gmail.com](mailto:yashkalyani090@gmail.com)
* **Built for**: [Digital Heroes Co](https://digitalheroesco.com)
