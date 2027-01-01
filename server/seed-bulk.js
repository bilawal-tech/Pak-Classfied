// 6 demo ads in every car category (72 ads). Needs PIXABAY_API_KEY. Run seed.js first.
// Run from the server folder: node seed-bulk.js (safe to run again)
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const m = (n) => require(`./Models/${n}`);

const CARS = {
    Sedan: ['Honda Civic', 'Toyota Corolla', 'Honda City', 'Toyota Camry', 'Hyundai Elantra', 'BMW 3 Series'],
    Hatchback: ['Suzuki Swift', 'Suzuki Cultus', 'Suzuki Alto', 'Suzuki Wagon R', 'Toyota Vitz', 'Volkswagen Golf'],
    SUV: ['Toyota Fortuner', 'Toyota Land Cruiser', 'Toyota Prado', 'Jeep Wrangler', 'Ford Explorer', 'BMW X5'],
    Crossover: ['Kia Sportage', 'Hyundai Tucson', 'Honda CR-V', 'Toyota RAV4', 'Nissan Qashqai', 'Mazda CX-5'],
    'Compact SUV': ['Hyundai Creta', 'Kia Seltos', 'Honda HR-V', 'Suzuki Vitara', 'Nissan Juke', 'Ford EcoSport'],
    Pickup: ['Toyota Hilux', 'Isuzu D-Max', 'Ford Ranger', 'Ford F-150', 'Nissan Navara', 'Mitsubishi L200'],
    Van: ['Toyota Hiace', 'Suzuki Bolan', 'Ford Transit', 'Volkswagen Transporter', 'Mercedes Sprinter', 'Nissan Caravan'],
    MPV: ['Toyota Innova', 'Honda BR-V', 'Kia Carnival', 'Suzuki Ertiga', 'Toyota Sienna', 'Honda Odyssey'],
    Coupe: ['Ford Mustang', 'Chevrolet Camaro', 'Porsche 911', 'Nissan GT-R', 'Audi TT', 'Toyota Supra'],
    Convertible: ['Mazda MX-5', 'BMW Z4', 'Porsche Boxster', 'Mercedes SL', 'Audi Cabriolet', 'Mini Cabrio'],
    Electric: ['Tesla Model 3', 'Tesla Model Y', 'Nissan Leaf', 'BMW i3', 'Porsche Taycan', 'Volkswagen ID.4'],
    Hybrid: ['Toyota Prius', 'Toyota Aqua', 'Honda Insight', 'Toyota C-HR', 'Lexus RX', 'Hyundai Ioniq'],
};

async function search(q) {
    const params = new URLSearchParams({
        key: process.env.PIXABAY_API_KEY, q, image_type: 'photo',
        orientation: 'horizontal', category: 'transportation', safesearch: 'true', per_page: '20',
    });
    const res = await fetch(`https://pixabay.com/api/?${params}`);
    if (!res.ok) throw new Error(`Pixabay error: ${res.status}`);
    return (await res.json()).hits;
}

async function run() {
    if (!process.env.PIXABAY_API_KEY) throw new Error('Add PIXABAY_API_KEY to server/.env');
    await mongoose.connect(process.env.URL);
    const owner = await m('User').findOne({ Email: 'demo@example.com' });
    const area = await m('CityArea').findOne();
    const status = await m('AdvertismentStatus').findOne({ Name: 'active' });
    if (!owner || !area || !status) throw new Error('Run "node seed.js" first');
    const Ad = m('Advertisment');

    for (const [name, cars] of Object.entries(CARS)) {
        const category = await m('AdvertismentCategory').findOne({ Name: name });
        if (!category) { console.log('Category missing:', name); continue; }
        const used = new Set();
        let fallback;
        for (const [i, car] of cars.entries()) {
            const title = `${car} (Demo)`;
            if (await Ad.findOne({ Name: title, OwnerId: owner._id })) continue;
            let photo = (await search(car)).find((p) => !used.has(p.id));
            if (!photo) {
                fallback = fallback || await search(`${name} car`);
                photo = fallback.find((p) => !used.has(p.id));
            }
            if (!photo) { console.log('No photo:', car); continue; }
            used.add(photo.id);
            const img = await fetch(photo.webformatURL);
            if (!img.ok) { console.log('Download failed:', car); continue; }
            const file = `uploads/bulk-${car.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.jpg`;
            fs.writeFileSync(path.join(__dirname, file), Buffer.from(await img.arrayBuffer()));
            fs.appendFileSync(path.join(__dirname, 'uploads/photo-credits.txt'), `${file} : ${photo.user}, ${photo.pageURL}\n`);
            await Ad.create({
                Name: title, Description: `Demo ad for ${car}. Not a real listing.`,
                Price: 2000000 + i * 750000, Features: 'Demo', Images: [file],
                StartsOn: new Date(), EndsOn: new Date(Date.now() + 365 * 86400000),
                CityAreaId: area._id, StatusId: status._id, CategoryId: category._id, OwnerId: owner._id,
            });
            console.log('Added', title);
        }
    }
}

run().catch((e) => { console.error(e.message, e.cause?.code || ''); process.exitCode = 1; })
    .finally(() => mongoose.disconnect());
