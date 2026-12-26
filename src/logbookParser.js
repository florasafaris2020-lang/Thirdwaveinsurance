import { vehicleData } from './vehicleData.js';

// Labels printed on a Kenyan registration certificate (log book).
// Labels with a null key are used only to mark where the previous value ends.
const LOG_BOOK_LABELS = [
  ['Previous registration', null],
  ['Previous Reg\\.?', null],
  ['Registration(?!\\s*Cert)', 'registration'],
  ['Chassis(?:\\s*[/\\\\|lI1]?\\s*Frame)?', 'chassis'],
  ['Engine\\s*No\\.?', 'engine'],
  ['Man\\s*Year', 'year'],
  ['Make', 'make'],
  ['Model', 'model'],
  ['Body', 'body'],
  ['Fuel', 'fuel'],
  ['Colou?r', 'color'],
  ['Passengers', 'passengers'],
  ['Tare\\s*Weight', null],
  ['Tax\\s*class', null],
  ['Axles', null],
  ['Load\\s*Capacity\\s*\\(?Kg\\)?', null],
  ['Gross\\s*weight', null],
  ['Duty', null],
  ['Number\\s*of\\s*previous\\s*owners', null],
  ['Reg\\.?\\s*Date', null],
  ['Rating', null],
  ['Type', null],
  ['PIN', 'pin'],
  ['Name', 'ownerName'],
  ['Box\\s*No\\.?', null],
  ['Code', null],
  ['Town', null],
  ['Entry\\s*No', null],
  ['Particulars', null],
  ['Registered\\s*Owner(?:\\(s\\))?', null],
  ['For\\s*official\\s*use\\s*only', null],
  ['Authorising\\s*Signature\\s*and\\s*official\\s*seal', null],
  ['Usual\\s*signature', null],
  ['Important', null],
];

const LABEL_ENTRIES = LOG_BOOK_LABELS
  .map(([source, key]) => ({ source, key, test: new RegExp(`^${source}\\s*:?$`, 'i') }));

const LABEL_REGEX = new RegExp(
  `\\b(?:${[...LOG_BOOK_LABELS]
    .map(([source]) => source)
    .sort((a, b) => b.length - a.length)
    .join('|')})\\s*:?`,
  'gi',
);

function cleanValue(value) {
  return String(value || '')
    .replace(/^[\s:;.,|_-]+/, '')
    .replace(/\s+/g, ' ')
    .replace(/[\s:;.,|_-]+$/, '')
    .trim();
}

function compact(value) {
  return cleanValue(value).replace(/\s+/g, '');
}

function firstToken(value) {
  const match = cleanValue(value).toUpperCase().match(/^[A-Z0-9][A-Z0-9-]*/);
  return match ? match[0] : '';
}

function registrationToken(value) {
  const match = cleanValue(value).toUpperCase().match(/^[A-Z0-9][A-Z0-9-]*(?:\s+[A-Z0-9][A-Z0-9-]*)?/);
  return match ? match[0].replace(/\s+/g, '') : '';
}

function cleanName(value) {
  return cleanValue(value)
    .replace(/[^A-Za-z0-9&'().,\- ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function parseLogBookText(rawText) {
  const text = String(rawText || '').replace(/\r/g, '');
  const matches = [...text.matchAll(LABEL_REGEX)];
  const found = {};

  for (let index = 0; index < matches.length; index += 1) {
    const match = matches[index];
    const label = LABEL_ENTRIES.find((entry) => entry.test.test(match[0].trim()));
    if (!label || !label.key || found[label.key]) continue;

    const start = match.index + match[0].length;
    const end = index + 1 < matches.length ? matches[index + 1].index : text.length;
    const segment = text.slice(start, end);
    const lines = segment.split('\n').map((line) => line.trim());
    const sameLine = lines[0] || '';
    const value = cleanValue(sameLine || lines.slice(1).find(Boolean) || '');
    if (value) found[label.key] = value;
  }

  const parsed = {};

  if (found.registration) parsed.registration = registrationToken(found.registration);
  if (found.chassis) parsed.chassis = firstToken(found.chassis);
  if (found.engine) parsed.engine = firstToken(found.engine);

  if (found.year) {
    const year = found.year.match(/\b(19\d{2}|20\d{2})\b/);
    if (year) parsed.year = year[1];
  }

  if (found.pin) {
    const pin = compact(found.pin).toUpperCase();
    if (/^[A-Z][0-9]{9}[A-Z]$/.test(pin)) parsed.pin = pin;
  }

  if (found.passengers) {
    const passengers = Number(found.passengers.match(/\d+/)?.[0]);
    if (Number.isFinite(passengers) && passengers >= 1 && passengers <= 100) parsed.passengers = passengers;
  }

  if (found.make) parsed.make = cleanName(found.make);
  if (found.model) parsed.model = cleanName(found.model);
  if (found.body) parsed.body = cleanName(found.body);
  if (found.ownerName) {
    const ownerName = cleanName(found.ownerName);
    if (ownerName && /[A-Za-z]/.test(ownerName)) parsed.ownerName = ownerName;
  }

  return parsed;
}

function normalize(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/&/g, 'AND')
    .replace(/[^A-Z0-9]+/g, '');
}

const BODY_ALIASES = {
  SALOON: ['Saloon'],
  SEDAN: ['Saloon'],
  HATCHBACK: ['Hatchback'],
  STATIONWAGON: ['Station wagon'],
  SWAGON: ['Station wagon'],
  WAGON: ['Station wagon'],
  ESTATE: ['Station wagon'],
  COUPE: ['Coupe'],
  CONVERTIBLE: ['Convertible'],
  CABRIOLET: ['Convertible'],
  SUV: ['SUV / 4x4'],
  SUV4X4: ['SUV / 4x4'],
  SUV4WD: ['SUV / 4x4'],
  '4X4': ['SUV / 4x4'],
  '4WD': ['SUV / 4x4'],
  PICKUP: ['Pick-up', 'Double cab pick-up'],
  DOUBLECAB: ['Double cab pick-up'],
  DOUBLECABPICKUP: ['Double cab pick-up'],
  VAN: ['Van'],
  PANELVAN: ['Panel van'],
  MINIBUS: ['Minibus (matatu)'],
  MATATU: ['Minibus (matatu)'],
  BUS: ['Bus'],
  LORRY: ['Lorry / Truck'],
  TRUCK: ['Lorry / Truck'],
  LORRYTRUCK: ['Lorry / Truck'],
  TIPPER: ['Tipper'],
  TANKER: ['Tanker'],
  TRAILER: ['Trailer'],
  PRIMEMOVER: ['Prime mover'],
  CHASSISCAB: ['Chassis cab'],
  AMBULANCE: ['Ambulance'],
  MOTORCYCLE: ['Standard (commuter)', 'Sports'],
  MOTORBIKE: ['Standard (commuter)', 'Sports'],
  SCOOTER: ['Scooter'],
  OFFROAD: ['Off-road / Dirt bike'],
  DIRTBIKE: ['Off-road / Dirt bike'],
  TRICYCLE: ['Tricycle (tuk-tuk)'],
  TUKTUK: ['Tricycle (tuk-tuk)'],
  CRUISER: ['Cruiser'],
  TOURING: ['Touring'],
};

function findCatalogValue(raw, list) {
  const target = normalize(raw);
  if (!target) return '';
  const exact = list.find((item) => normalize(item) === target);
  if (exact) return exact;
  if (target.length >= 4) {
    return list.find((item) => normalize(item).includes(target) || target.includes(normalize(item))) || '';
  }
  return '';
}

function matchingBodies(rawBody, options) {
  const key = normalize(rawBody);
  if (!key) return [];
  const direct = options.filter((option) => normalize(option) === key);
  const aliases = (BODY_ALIASES[key] || []).filter((body) => options.includes(body));
  return [...new Set([...direct, ...aliases])];
}

function buildBodyIndex(source) {
  const index = {};
  Object.keys(source).forEach((make) => {
    const models = {};
    Object.keys(source[make]).forEach((body) => {
      String(source[make][body]).split(',').forEach((name) => {
        const model = name.trim();
        if (!model) return;
        models[model] = models[model] || [];
        if (!models[model].includes(body)) models[model].push(body);
      });
    });
    index[make] = models;
  });
  return index;
}

const carBodyIndex = buildBodyIndex(vehicleData.carModelBodyTypes);
const motorcycleBodyIndex = buildBodyIndex(vehicleData.motorcycleModelBodyTypes);

export function buildLogBookUpdates(parsed, certificate, options = {}) {
  const updates = {};
  if (!parsed) return updates;
  const { showPassengers = false } = options;

  if (parsed.registration) updates.vehicleNumber = parsed.registration;
  if (parsed.chassis) updates.chassisNumber = parsed.chassis;
  if (parsed.engine) updates.engineNumber = parsed.engine;
  if (parsed.year) updates.yearOfManufacture = parsed.year;
  if (parsed.ownerName) updates.insuredName = parsed.ownerName;
  if (parsed.pin) updates.insuredPIN = parsed.pin;
  if (showPassengers && parsed.passengers) updates.passengers = parsed.passengers;

  const isMotorcycle = certificate === 'Type D - Motor Cycle' || certificate === 'Type D - PSV';
  const bodyMode = isMotorcycle
    ? 'motorcycle'
    : (['Type B - Commercial Vehicle', 'Type C - Private Car'].includes(certificate) ? 'vehicle' : 'text');

  const allMakes = isMotorcycle ? Object.keys(vehicleData.motorcycleModels) : vehicleData.carMakes;
  const allModels = isMotorcycle ? vehicleData.motorcycleModels : vehicleData.carModels;
  const bodyIndex = isMotorcycle ? motorcycleBodyIndex : carBodyIndex;
  const bodyOptions = isMotorcycle ? vehicleData.motorcycleBodyTypes : vehicleData.motorVehicleBodyTypes;

  const make = findCatalogValue(parsed.make, allMakes);
  const model = make ? findCatalogValue(parsed.model, allModels[make] || []) : '';
  const catalogBodies = make && model ? (bodyIndex[make]?.[model] || []) : [];

  if (bodyMode === 'text') {
    if (parsed.body) updates.bodyType = parsed.body;
  } else {
    const matchedBodies = matchingBodies(parsed.body, bodyOptions);
    let bodyType = '';
    let bodyTypeOther = '';
    if (catalogBodies.length) {
      bodyType = matchedBodies.find((body) => catalogBodies.includes(body)) || catalogBodies[0];
    } else if (matchedBodies.length) {
      bodyType = matchedBodies[0];
    } else if (parsed.body) {
      bodyType = 'Other';
      bodyTypeOther = parsed.body;
    }
    if (bodyType) updates.bodyType = bodyType;
    updates.bodyTypeOther = bodyTypeOther;
  }

  if (make) {
    updates.vehicleMake = make;
    updates.vehicleMakeOther = '';
    if (model) {
      updates.vehicleModel = model;
      updates.vehicleModelOther = '';
    } else if (parsed.model) {
      updates.vehicleModel = 'Other';
      updates.vehicleModelOther = parsed.model;
    }
  } else if (parsed.make) {
    updates.vehicleMake = 'Other';
    updates.vehicleMakeOther = parsed.make;
    if (parsed.model) {
      updates.vehicleModel = 'Other';
      updates.vehicleModelOther = parsed.model;
    }
  } else if (parsed.model) {
    updates.vehicleMake = 'Other';
    updates.vehicleMakeOther = '';
    updates.vehicleModel = 'Other';
    updates.vehicleModelOther = parsed.model;
  }

  return updates;
}
