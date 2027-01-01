// Demo data. Run from the server folder: node seed.js (safe to run again)
require('dotenv').config();
const mongoose = require('mongoose');
const crypto = require('crypto');
const m = (n) => require(`./Models/${n}`);

const one = async (Model, find, extra = {}) =>
    (await Model.findOne(find)) || Model.create({ ...find, ...extra });

async function seed() {
    await mongoose.connect(process.env.URL);
    const country = await one(m('Country'), { Name: 'pakistan' });
    const province = await one(m('Province'), { Name: 'punjab', CountryId: country._id });
    const city = await one(m('City'), { Name: 'lahore', ProvinceId: province._id });
    const area = await one(m('CityArea'), { Name: 'johar town', CityId: city._id });
    const status = await one(m('AdvertismentStatus'), { Name: 'active' });
    await one(m('AdvertismentStatus'), { Name: 'sold' });
    const owner = await one(m('User'), { Email: 'demo@example.com' }, {
        Name: 'Demo Seller', LoginID: 'demoseller',
        Password: crypto.randomBytes(12).toString('hex'),
        SecurityQuestion: 'demo', SecurityAnswer: crypto.randomBytes(12).toString('hex'),
        BirthDate: new Date('2000-01-01'), ContactNumber: '03000000000',
    });

    const items = [
        ['SUV', 'suv', 'Demo SUV', 5500000],
        ['Sedan', 'seedan', 'Demo Sedan', 3800000],
        ['Crossover', 'crossover', 'Demo Crossover', 6200000],
        ['Compact SUV', 'hyundai_creta', 'Demo Hyundai Creta', 5900000],
    ];
    for (const [cat, file, title, price] of items) {
        const image = `uploads/demo-${file}.jpg`;
        const category = await one(m('AdvertismentCategory'), { Name: cat }, { Image: image });
        await one(m('Advertisment'), { Name: title, OwnerId: owner._id }, {
            Description: 'Demo ad for testing.', Price: price, Features: 'Demo',
            Images: [image], StartsOn: new Date(),
            EndsOn: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
            CityAreaId: area._id, StatusId: status._id, CategoryId: category._id,
        });
    }
    console.log('Demo data added');
}

seed().catch((e) => { console.error(e.message); process.exitCode = 1; })
    .finally(() => mongoose.disconnect());
