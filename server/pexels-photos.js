// Category and missing ad photos from Pexels. Needs PEXELS_API_KEY in server/.env
// Run from the server folder: node pexels-photos.js
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Category = require('./Models/AdvertismentCategory');
const Ad = require('./Models/Advertisment');

const CATEGORIES = ['Sedan', 'Hatchback', 'SUV', 'Crossover', 'Compact SUV', 'Pickup',
    'Van', 'MPV', 'Coupe', 'Convertible', 'Electric', 'Hybrid'];

const missing = (p) => !p || /\.heic$/i.test(p) || (!p.startsWith('http') && !fs.existsSync(path.join(__dirname, p)));

async function download(search, name) {
    const q = new URLSearchParams({ query: search, per_page: '1', orientation: 'landscape' });
    const res = await fetch(`https://api.pexels.com/v1/search?${q}`, {
        headers: { Authorization: process.env.PEXELS_API_KEY },
    });
    if (!res.ok) throw new Error(`Pexels error: ${res.status}`);
    const photo = (await res.json()).photos[0];
    if (!photo) return null;
    const img = await fetch(photo.src.large);
    if (!img.ok) return null;
    const file = `uploads/${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.jpg`;
    fs.writeFileSync(path.join(__dirname, file), Buffer.from(await img.arrayBuffer()));
    fs.appendFileSync(path.join(__dirname, 'uploads/photo-credits.txt'),
        `${file} : ${photo.photographer}, ${photo.url}\n`);
    return file;
}

async function run() {
    if (!process.env.PEXELS_API_KEY) throw new Error('Add PEXELS_API_KEY to server/.env');
    await mongoose.connect(process.env.URL);
    for (const name of CATEGORIES) {
        const old = await Category.findOne({ Name: name });
        if (old && !missing(old.Image)) continue;
        const file = await download(`${name} car`, `category-${name}`);
        if (!file) { console.log('No photo:', name); continue; }
        await Category.updateOne({ Name: name }, { Name: name, Image: file }, { upsert: true });
        console.log('Category ready:', name);
    }
    for (const ad of await Ad.find()) {
        if (!missing(ad.Images?.[0])) continue;
        const file = await download(`${ad.Name} car`, `ad-${ad._id}`);
        if (!file) { console.log('No photo:', ad.Name); continue; }
        await Ad.updateOne({ _id: ad._id }, { Images: [file] });
        console.log('Ad photo added:', ad.Name);
    }
}

run().catch((e) => { console.error(e.message, e.cause?.code || ''); process.exitCode = 1; })
    .finally(() => mongoose.disconnect());
