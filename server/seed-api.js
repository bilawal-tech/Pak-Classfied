// Products from DummyJSON (free, no key). Run seed.js first, then: node seed-api.js
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const m = (n) => require(`./Models/${n}`);

async function download(url, name) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Image download failed: ${res.status}`);
    const file = `uploads/${name}${path.extname(new URL(url).pathname)}`;
    fs.writeFileSync(path.join(__dirname, file), Buffer.from(await res.arrayBuffer()));
    return file;
}

async function run() {
    const res = await fetch('https://dummyjson.com/products/category/vehicle');
    if (!res.ok) throw new Error(`API failed: ${res.status}`);
    const { products } = await res.json();

    await mongoose.connect(process.env.URL);
    const owner = await m('User').findOne({ Email: 'demo@example.com' });
    const area = await m('CityArea').findOne();
    const status = await m('AdvertismentStatus').findOne({ Name: 'active' });
    if (!owner || !area || !status) throw new Error('Run "node seed.js" first');

    const Category = m('AdvertismentCategory');
    const Ad = m('Advertisment');
    let category = await Category.findOne({ Name: 'Imported' });

    for (const p of products) {
        if (await Ad.findOne({ Name: p.title, OwnerId: owner._id })) continue;
        const image = await download(p.images[0], `api-${p.id}`);
        category = category || await Category.create({ Name: 'Imported', Image: image });
        await Ad.create({
            Name: p.title, Description: p.description,
            Price: Math.round(p.price * 280), // approximate USD to PKR, demo only
            Features: p.brand || 'Demo', Images: [image],
            StartsOn: new Date(), EndsOn: new Date(Date.now() + 365 * 86400000),
            CityAreaId: area._id, StatusId: status._id, CategoryId: category._id, OwnerId: owner._id,
        });
        console.log('Added', p.title);
    }
}

run().catch((e) => { console.error(e.message); process.exitCode = 1; })
    .finally(() => mongoose.disconnect());
