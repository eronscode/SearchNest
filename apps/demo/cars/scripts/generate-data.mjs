import { mkdirSync, writeFileSync } from 'node:fs';

const CAR_COUNT = 200;
const MODELS = {
  Volkswagen: ['Golf', 'Polo', 'Passat', 'Tiguan', 'ID.3'],
  Toyota: ['Corolla', 'Yaris', 'RAV4', 'C-HR'],
  BMW: ['1 Series', '3 Series', 'X1', 'i3'],
  Ford: ['Fiesta', 'Focus', 'Kuga', 'Puma'],
  Skoda: ['Octavia', 'Fabia', 'Kodiaq'],
  Kia: ['Ceed', 'Niro', 'Sportage'],
};
const FUELS = ['Petrol', 'Diesel', 'Hybrid', 'Electric'];
const COLORS = ['Black', 'White', 'Silver', 'Blue', 'Red', 'Grey'];
const FEATURES = ['Navigation', 'Heated seats', 'Parking camera', 'Cruise control', 'Tow bar'];

let seed = 42;
const random = () => {
  seed = (seed * 1_103_515_245 + 12_345) % 2 ** 31;
  return seed / 2 ** 31;
};
const pick = (items) => items[Math.floor(random() * items.length)];
const between = (min, max) => Math.floor(min + random() * (max - min + 1));

function car(number) {
  const make = pick(Object.keys(MODELS));
  const model = pick(MODELS[make]);
  const year = between(2012, 2025);
  const fuel = model === 'ID.3' || model === 'i3' ? 'Electric' : pick(FUELS);
  const id = `BC-${10000 + number}`;
  const slug = `${make}-${model}`.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-');
  return {
    id,
    title: `${make} ${model} ${year}`,
    make,
    model,
    year,
    price: between(40, 450) * 100,
    mileage_km: between(5, 220) * 1000,
    fuel,
    automatic: fuel === 'Electric' || random() > 0.5,
    color: pick(COLORS),
    first_registration: `${year}-${String(between(1, 12)).padStart(2, '0')}-${String(between(1, 28)).padStart(2, '0')}`,
    features: FEATURES.filter(() => random() > 0.6),
    url: `https://www.bobscars.com/cars/${id.toLowerCase()}-${slug}`,
    photo: `https://img.bobscars.com/cars/${id.toLowerCase()}.jpg`,
  };
}

const cars = Array.from({ length: CAR_COUNT }, (_, number) => car(number + 1));
cars[17].price = 'call us';
cars[58].first_registration = '31/02/2019';
cars[121].automatic = 'maybe';

const update = [
  { ...cars[0], price: cars[0].price - 500, farbe: 'schwarz' },
  { ...cars[1], price: cars[1].price - 750, farbe: 'weiss' },
  ...Array.from({ length: 3 }, (_, number) => ({ ...car(CAR_COUNT + number + 1), farbe: 'rot' })),
];

const csvValue = (value) => {
  const text = Array.isArray(value)
    ? value.join('; ')
    : typeof value === 'object' && value !== null
      ? JSON.stringify(value)
      : String(value);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};
const toCsv = (records) => {
  const columns = Object.keys(records[0]).filter((column) => column !== 'features');
  return [columns, ...records.map((record) => columns.map((column) => record[column]))]
    .map((row) => row.map(csvValue).join(','))
    .join('\n')
    .concat('\n');
};

const missingValues = Array.from({ length: 50 }, (_, number) => car(1000 + number)).map(
  (record, number) => {
    const copy = { ...record };
    if (number % 5 === 0) delete copy.price;
    if (number % 7 === 0) copy.color = '';
    if (number % 9 === 0) copy.features = [];
    if (number % 11 === 0) copy.mileage_km = null;
    if (number === 3 || number === 30) delete copy.id;
    if (number === 40) copy.id = '';
    return copy;
  },
);
missingValues[45].id = missingValues[44].id;

const wrongTypes = Array.from({ length: 50 }, (_, number) => car(2000 + number));
Object.assign(wrongTypes[2], { price: '€12,500' });
Object.assign(wrongTypes[5], { price: '12.500,00' });
Object.assign(wrongTypes[8], { price: 'free' });
Object.assign(wrongTypes[11], { year: 'twenty twenty' });
Object.assign(wrongTypes[14], { mileage_km: '-' });
Object.assign(wrongTypes[17], { automatic: 'yes please' });
Object.assign(wrongTypes[20], { automatic: 2 });
Object.assign(wrongTypes[23], { first_registration: 'March 2020' });
Object.assign(wrongTypes[26], { first_registration: '2020-13-45' });
Object.assign(wrongTypes[29], { url: 'not a link' });
Object.assign(wrongTypes[32], { photo: 'photo.jpg' });
Object.assign(wrongTypes[35], { price: { amount: 9900, currency: 'EUR' } });
Object.assign(wrongTypes[38], { year: '1899 or so' });

const newFields = Array.from({ length: 20 }, (_, number) => ({
  ...car(3000 + number),
  doors: pick([3, 5]),
  warranty_until: `202${between(6, 9)}-0${between(1, 9)}-15`,
  dealer: pick(['Bob Berlin', 'Bob Hamburg', 'Bob Munich']),
}));

const noId = Array.from({ length: 20 }, (_, number) => {
  const { id, ...rest } = car(4000 + number);
  return { sku: id, ...rest };
});

const broken = {
  'not-an-array.json': `${JSON.stringify({ cars: cars.slice(0, 2) }, null, 2)}\n`,
  'invalid.json':
    '[\n  { "id": "BC-1", "title": "Golf" },\n  { "id": "BC-2", "title": "Polo" \n]\n',
  'duplicate-columns.csv': 'id,title,price,price\nBC-1,Golf,9900,9900\n',
  'header-only.csv': 'id,title,price\n',
  'empty.csv': '',
  'cars.txt': 'id,title\nBC-1,Golf\n',
};

const largeCount = Number(process.argv[2] ?? 0);

const folder = new URL('../data/', import.meta.url);
const brokenFolder = new URL('broken/', folder);
mkdirSync(brokenFolder, { recursive: true });
const writeJson = (name, records) =>
  writeFileSync(new URL(name, folder), `${JSON.stringify(records, null, 2)}\n`);
writeJson('cars.json', cars);
writeFileSync(new URL('cars.csv', folder), toCsv(cars));
writeJson('cars-update.json', update);
writeJson('cars-missing-values.json', missingValues);
writeJson('cars-wrong-types.json', wrongTypes);
writeFileSync(new URL('cars-wrong-types.csv', folder), toCsv(wrongTypes));
writeJson('cars-new-fields.json', newFields);
writeJson('cars-no-id.json', noId);
for (const [name, content] of Object.entries(broken)) {
  writeFileSync(new URL(name, brokenFolder), content);
}
console.log(`Wrote the sample files to ${folder.pathname}`);

if (largeCount > 0) {
  const largeFolder = new URL('large/', folder);
  mkdirSync(largeFolder, { recursive: true });
  const large = Array.from({ length: largeCount }, (_, number) => car(100_000 + number));
  writeFileSync(new URL(`cars-${largeCount}.json`, largeFolder), `${JSON.stringify(large)}\n`);
  writeFileSync(new URL(`cars-${largeCount}.csv`, largeFolder), toCsv(large));
  console.log(`Wrote ${largeCount} cars to ${largeFolder.pathname}`);
}
