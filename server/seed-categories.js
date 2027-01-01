// Adds car categories, each with a photo from Wikimedia Commons.
// Run from the server folder: node seed-categories.js (safe to run again)
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Category = require('./Models/AdvertismentCategory');

const CATEGORIES = {
    Sedan: 'Honda Civic sedan', Hatchback: 'Suzuki Swift hatchback', SUV: 'Toyota Fortuner',
    Crossover: 'Kia Sportage', 'Compact SUV': 'Hyundai Creta', Pickup: 'Toyota Hilux pickup',
    Van: 'Toyota Hiace van', MPV: 'Toyota Innova', Coupe: 'Ford Mustang coupe',
    Convertible: 'Mazda MX-5 convertible', Electric: 'Tesla Model 3', Hybrid: 'Toyota Prius',
};
const headers = { 'User-Agent': 'PakClassified-student-project/1.0' };

const missing = (p) => !p || /\.heic$/i.test(p) || (!p.startsWith('http') && !fs.existsSync(path.join(__dirname, p)));

async function findPhoto(search) {
    const q = new URLSearchParams({
        action: 'query', format: 'json', generator: 'search', gsrnamespace: '6', gsrlimit: '1',
        gsrsearch: `${search} filemime:image/jpeg`, prop: 'imageinfo', iiprop: 'url', iiurlwidth: '960',
    });
    const res = await fetch(`https://commons.wikimedia.org/w/api.php?${q}`, { headers });
    if (!res.ok) throw new Error(`Search failed: ${res.status}`);
    const page = Object.values((await res.json()).query?.pages || {})[0];
    return page?.imageinfo?.[0];
}

async function run() {
    await mongoose.connect(process.env.URL);
    for (const [name, search] of Object.entries(CATEGORIES)) {
        const existing = await Category.findOne({ Name: name });
        if (existing && !missing(existing.Image)) continue;
        const info = await findPhoto(search);
        const img = info && await fetch(info.thumburl, { headers });
        if (!img?.ok) { console.log('No photo, skipped:', name); continue; }
        const file = `uploads/category-${name.toLowerCase().replace(/ /g, '-')}.jpg`;
        fs.writeFileSync(path.join(__dirname, file), Buffer.from(await img.arrayBuffer()));
        await Category.updateOne({ Name: name }, { Name: name, Image: file }, { upsert: true });
        fs.appendFileSync(path.join(__dirname, 'uploads/photo-credits.txt'), `${file} : ${info.descriptionurl}\n`);
        console.log('Category ready:', name);
    }
}

run().catch((e) => { console.error(e.message); process.exitCode = 1; })
    .finally(() => mongoose.disconnect());
