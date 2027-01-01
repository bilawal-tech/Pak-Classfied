// Category and missing ad photos from Pixabay. Needs PIXABAY_API_KEY in server/.env
// Run from the server folder: node pixabay-photos.js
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
    const q = new URLSearchParams({
        key: process.env.PIXABAY_API_KEY, q: search.slice(0, 100), image_type: 'photo',
        orientation: 'horizontal', category: 'transportation', safesearch: 'true', per_page: '3',
    });
    const res = await fetch(`https://pixabay.com/api/?${q}`);
    if (!res.ok) throw new Error(`Pixabay error: ${res.status}`);
    const photo = (await res.json()).hits[0];
    if (!photo) return null;
    const img = await fetch(photo.webformatURL);
    if (!img.ok) return null;
    const file = `uploads/${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.jpg`;
    fs.writeFileSync(path.join(__dirname, file), Buffer.from(await img.arrayBuffer()));
    fs.appendFileSync(path.join(__dirname, 'uploads/photo-credits.txt'),
        `${file} : ${photo.user}, ${photo.pageURL}\n`);
    return file;
}

async function run() {
    if (!process.env.PIXABAY_API_KEY) throw new Error('Add PIXABAY_API_KEY to server/.env');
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
