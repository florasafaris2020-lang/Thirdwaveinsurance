import { vehicleData } from './vehicleData.js';

// Labels printed on a Kenyan registration certificate (log book).
// Labels with a null key are used only to mark where the previous value ends.
const LOG_BOOK_LABELS = [
  ['Previous registration', null],
  ['Previous Reg\\.?', null],
  ['Registration(?!\\s*Cert)', 'registration'],
  ['Chassis(?:\\s*[/\\\\|lI1]?\\s*Frame)?', 'chassis'],
  ['Engine\\s*No\\.?', 'engine'],
  ['Man\\.?\\s*Year', 'year'],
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
  ['N?ame', 'ownerName'],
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

function engineToken(value) {
  let token = firstToken(value);
  // OCR often reads a leading digit 1 as the letter T (1KDA321072 -> TKDA321072).
  // Change it back only when the rest is letters followed by at least four digits,
  // so real engine codes that start with T (for example TD27) are kept.
  if (/^T[A-Z]+\d{4,}$/.test(token)) token = `1${token.slice(1)}`;
  // OCR sometimes reads the digit 8 as the letter B (5A-H871932 -> 5A-HB71932).
  return token.replace(/(?<=[A-Z])B(?=\d)/g, '8');
}

function modelToken(value) {
  // Take the first word only, so trailing scan noise (watermark text) is dropped.
  const token = firstToken(value);
  // OCR sometimes reads the digit 1 as the letter L inside a model code (AE110 -> AEL10).
  // It can also read a trailing zero as the letter O (AE11O -> AE110).
  return token
    .replace(/(?<=[A-Z])[IL](?=\d)/g, '1')
    .replace(/(?<=\d)[IL](?=\d)/g, '1')
    .replace(/(?<=\d)O(?=\d|$)/g, '0');
}

const WATERMARK_WORDS = new Set([
  'REPUBLIC', 'OF', 'KENYA', 'TRAFFIC', 'ACT', 'CAP', 'SECTION', 'GOVERNMENT',
  'PRINTED', 'CERTIFICATE', 'REGISTRATION', 'TRANSFER', 'PARTICULARS',
]);

function cleanOwnerName(text, startIndex) {
  const lines = String(text || '').slice(startIndex).split('\n').map((line) => line.trim());
  const words = [];
  const rightColumnLabels = /^(Box\s*No|Code|Town|Pin|Name|Registered\s*Owner)\b/i;
  const leftColumnLabels = /^(Registration|Chassis|Engine|Man\.?\s*Year|Make|Model|Body|Fuel|Colou?r|Passengers|Tare|Tax|Axles|Load|Gross|Duty|Number\s*of|Reg\.?\s*Date|Rating|Type|Previous|For official|Authorising|Usual\s*signature|Important)\b/i;
  let scanned = 0;
  for (const line of lines) {
    if (!line) continue;
    scanned += 1;
    if (scanned > 8) break;
    const unlabelled = line.replace(/^[^A-Za-z]+/, '');
    // The next label in the right column (address part) ends the name.
    if (rightColumnLabels.test(unlabelled)) break;
    // Labels from the left column can sit between two parts of a wrapped name. Skip them.
    if (leftColumnLabels.test(unlabelled) || /\b(?:For official|Authorising|Usual signature|Important|person in whose)\b/i.test(line)) continue;
    // Drop a stray scan digit before or after the name part (for example "9 LAKHANI").
    let candidate = unlabelled.replace(/[^A-Za-z'&.\- ]+$/, '');
    if (!candidate || /\d/.test(candidate)) continue;
    const cleaned = cleanName(candidate);
    if (!cleaned || !/[A-Za-z]/.test(cleaned)) continue;
    const lineWords = cleaned.split(' ').filter(Boolean);
    const nameWords = [];
    for (const word of lineWords) {
      if (WATERMARK_WORDS.has(word.toUpperCase())) {
        // Watermark text after a name marks the end of the name.
        if (nameWords.length || words.length) break;
        continue;
      }
      nameWords.push(word);
    }
    if (!nameWords.length) continue;
    if (nameWords.join('').length < 3) continue;
    words.push(...nameWords);
    // Keep the first line that reads as a name. Lines below it are scan noise.
    break;
  }
  return words.slice(0, 8).join(' ').replace(/\s+/g, ' ').trim();
}

function normalizePin(value) {
  const tokens = cleanValue(value).toUpperCase().split(/\s+/).filter(Boolean);
  const candidates = [];
  for (let index = 0; index < Math.min(tokens.length, 4); index += 1) {
    const token = tokens[index].replace(/[^A-Z0-9]/g, '');
    if (!token) continue;
    candidates.push(token);
    // OCR can split the last letter from the digits: "A001879456 R".
    if (/^[A-Z][A-Z0-9]{8,9}$/.test(token) && /^[A-Z]$/.test(tokens[index + 1] || '')) {
      candidates.push(token + tokens[index + 1]);
    }
  }
  const edgeLetterFixes = { 0: 'O', 1: 'I', 2: 'Z', 4: 'A', 5: 'S', 6: 'G', 8: 'B' };
  for (let pin of candidates) {
    // KRA PINs have nine digits. OCR often reads two zeros as one (A001879456R -> A01879456R).
    if (/^[A-Z][0-9]{8}[A-Z]$/.test(pin)) pin = `${pin[0]}0${pin.slice(1)}`;
    // OCR can read the first or last letter of a PIN as a digit (A0123456782 -> A012345678Z).
    if (/^[0-9][A-Z0-9]{9}[A-Z]$/.test(pin) && edgeLetterFixes[pin[0]]) {
      pin = `${edgeLetterFixes[pin[0]]}${pin.slice(1)}`;
    }
    if (/^[A-Z][A-Z0-9]{9}[0-9]$/.test(pin) && edgeLetterFixes[pin[pin.length - 1]]) {
      pin = `${pin.slice(0, -1)}${edgeLetterFixes[pin[pin.length - 1]]}`;
    }
    if (!/^[A-Z][A-Z0-9]{9}[A-Z]$/.test(pin)) continue;
    const digitFixes = { O: '0', Q: '0', D: '0', I: '1', L: '1', Z: '2', A: '4', S: '5', G: '6', T: '7', B: '8', P: '9' };
    const digits = pin.slice(1, -1).replace(/[A-Z]/g, (letter) => digitFixes[letter] || letter);
    const fixed = `${pin[0]}${digits}${pin[pin.length - 1]}`;
    if (/^[A-Z][0-9]{9}[A-Z]$/.test(fixed)) return fixed;
  }
  return '';
}

function registrationToken(value) {
  const match = cleanValue(value).toUpperCase().match(/^[A-Z0-9][A-Z0-9-]*(?:\s+[A-Z0-9][A-Z0-9-]*)?/);
  return match ? match[0].replace(/\s+/g, '') : '';
}

function cleanName(value) {
  return cleanValue(value)
    .replace(/[^A-Za-z0-9&'().,\- ]+/g, ' ')
    .split(' ')
    .map((word) => word.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, ''))
    .filter(Boolean)
    .join(' ')
    .trim();
}

function looksLikeLegalText(name) {
  // The footer of a log book holds a legal sentence that contains the word "name".
  return /\b(?:vehicle|registered|contrary|deemed|insurance|offence|owner|proved|person)\b/i.test(name);
}

export function parseLogBookText(rawText) {
  const fullText = String(rawText || '').replace(/\r/g, '');
  // Stop at the footer, so its legal sentence cannot be read as a field value.
  const footerIndex = fullText.search(/\bImportant\b/i);
  const text = footerIndex > 0 ? fullText.slice(0, footerIndex) : fullText;
  const matches = [...text.matchAll(LABEL_REGEX)];
  const found = {};

  for (let index = 0; index < matches.length; index += 1) {
    const match = matches[index];
    const label = LABEL_ENTRIES.find((entry) => entry.test.test(match[0].trim()));
    if (!label || !label.key) continue;
    if (found[label.key] && label.key !== 'ownerName') continue;

    const start = match.index + match[0].length;
    const end = index + 1 < matches.length ? matches[index + 1].index : text.length;
    const segment = text.slice(start, end);
    if (label.key === 'ownerName') {
      if (found.ownerName) continue;
      const ownerName = cleanOwnerName(text, start);
      if (ownerName && !looksLikeLegalText(ownerName)) found.ownerName = ownerName;
      continue;
    }
    const lines = segment.split('\n').map((line) => line.trim());
    const sameLine = lines[0] || '';
    const value = cleanValue(sameLine || lines.slice(1).find(Boolean) || '');
    if (value) found[label.key] = value;
  }

  const parsed = {};

  if (found.registration) parsed.registration = registrationToken(found.registration);
  if (found.chassis) parsed.chassis = firstToken(found.chassis);
  if (found.engine) parsed.engine = engineToken(found.engine);

  if (found.year) {
    const year = found.year.match(/(19\d{2}|20\d{2})/);
    if (year) parsed.year = year[1];
  }

  if (found.pin) {
    const pin = normalizePin(found.pin);
    if (pin) parsed.pin = pin;
  }

  if (found.passengers) {
    const passengers = Number(found.passengers.match(/\d+/)?.[0]);
    if (Number.isFinite(passengers) && passengers >= 1 && passengers <= 100) parsed.passengers = passengers;
  }

  if (found.make) parsed.make = cleanName(found.make);
  if (found.model) {
    parsed.model = cleanName(found.model);
    parsed.modelToken = modelToken(found.model);
  }
  if (found.body) {
    parsed.body = cleanName(found.body);
    parsed.bodyToken = firstToken(found.body);
  }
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

function bodyKey(value) {
  // OCR often reads letters as digits or the reverse in body words (SAL00N, 5ALOON).
  return normalize(value)
    .replace(/0/g, 'O')
    .replace(/1/g, 'I')
    .replace(/5/g, 'S')
    .replace(/8/g, 'B');
}

function editDistance(a, b) {
  const rows = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j += 1) rows[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      rows[i][j] = Math.min(
        rows[i - 1][j] + 1,
        rows[i][j - 1] + 1,
        rows[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
  }
  return rows[a.length][b.length];
}

function matchingBodies(rawBody, options) {
  const key = bodyKey(rawBody);
  if (!key) return [];
  const direct = options.filter((option) => bodyKey(option) === key);
  const aliases = (BODY_ALIASES[key] || []).filter((body) => options.includes(body));
  let matches = [...new Set([...direct, ...aliases])];
  if (matches.length || key.length < 5) return matches;
  // Allow one or two misread letters in a long body word.
  const maxDistance = key.length >= 8 ? 2 : 1;
  const fuzzy = options.filter((option) => editDistance(bodyKey(option), key) <= maxDistance);
  if (fuzzy.length) matches = fuzzy;
  return matches;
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
  const { showPassengers = false, vehicleClass = '' } = options;

  if (parsed.registration) updates.vehicleNumber = parsed.registration;
  if (parsed.chassis) updates.chassisNumber = parsed.chassis;
  if (parsed.engine) updates.engineNumber = parsed.engine;
  if (parsed.year) updates.yearOfManufacture = parsed.year;
  if (parsed.ownerName) updates.insuredName = parsed.ownerName;
  if (parsed.pin) updates.insuredPIN = parsed.pin;
  if (showPassengers && parsed.passengers) updates.passengers = parsed.passengers;

  const isMotorcycle = certificate === 'Type D - Motor Cycle' || certificate === 'Type D - PSV';
  const isTukTuk = vehicleClass === 'Tuk Tuk Commercial';
  const bodyMode = isMotorcycle
    ? 'motorcycle'
    : (['Type B - Commercial Vehicle', 'Type C - Private Car'].includes(certificate) ? 'vehicle' : 'text');

  const useMotorcycleCatalog = isMotorcycle || isTukTuk;
  const allMakes = useMotorcycleCatalog ? Object.keys(vehicleData.motorcycleModels) : vehicleData.carMakes;
  const allModels = useMotorcycleCatalog ? vehicleData.motorcycleModels : vehicleData.carModels;
  const bodyIndex = useMotorcycleCatalog ? motorcycleBodyIndex : carBodyIndex;
  const bodyOptions = useMotorcycleCatalog ? vehicleData.motorcycleBodyTypes : vehicleData.motorVehicleBodyTypes;

  const make = findCatalogValue(parsed.make, allMakes);
  const makeModels = make ? (allModels[make] || []) : [];
  const modelCodeAliases = {
    Toyota: {
      AE100: 'Corolla', AE101: 'Corolla', AE110: 'Corolla', AE111: 'Corolla', AE114: 'Corolla', AE115: 'Corolla',
      NZE120: 'Corolla', NZE121: 'Corolla', NZE124: 'Corolla', NZE141: 'Corolla', ZRE142: 'Corolla', ZRE172: 'Corolla',
      NCP10: 'Vitz', SCP10: 'Vitz', KSP90: 'Vitz', NCP91: 'Vitz', NCP13: 'Vitz',
    },
  };
  // The log book often prints make and model together as "TOYOTA COROLLA".
  // When the model code (AE110) is not in the list, take the model name from the make line.
  const makeLineModel = (() => {
    if (!make || !parsed.make) return '';
    const words = cleanName(parsed.make).toUpperCase().split(/\s+/).slice(1);
    for (const word of words) {
      const match = findCatalogValue(word, makeModels);
      if (match) return match;
    }
    return '';
  })();
  const makeAlias = make && parsed.modelToken
    ? ((modelCodeAliases[make] || {})[parsed.modelToken] || '')
    : '';
  const model = make
    ? (findCatalogValue(parsed.model, makeModels)
      || findCatalogValue(parsed.modelToken, makeModels)
      || (makeAlias && makeModels.includes(makeAlias) ? makeAlias : '')
      || makeLineModel)
    : '';
  const catalogBodies = make && model ? (bodyIndex[make]?.[model] || []) : [];

  if (bodyMode === 'text') {
    if (parsed.body) updates.bodyType = parsed.body;
  } else {
    let matchedBodies = matchingBodies(parsed.body, bodyOptions);
    if (!matchedBodies.length && parsed.bodyToken) matchedBodies = matchingBodies(parsed.bodyToken, bodyOptions);
    let bodyType = '';
    let bodyTypeOther = '';
    if (catalogBodies.length) {
      bodyType = matchedBodies.find((body) => catalogBodies.includes(body)) || catalogBodies[0];
    } else if (matchedBodies.length) {
      bodyType = matchedBodies[0];
    } else if (parsed.body || parsed.bodyToken) {
      bodyType = 'Other';
      bodyTypeOther = parsed.bodyToken || parsed.body;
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
    } else if (parsed.model || parsed.modelToken) {
      updates.vehicleModel = 'Other';
      updates.vehicleModelOther = parsed.modelToken || parsed.model;
    }
  } else if (parsed.make) {
    updates.vehicleMake = 'Other';
    updates.vehicleMakeOther = parsed.make;
    if (parsed.model || parsed.modelToken) {
      updates.vehicleModel = 'Other';
      updates.vehicleModelOther = parsed.modelToken || parsed.model;
    }
  } else if (parsed.model || parsed.modelToken) {
    updates.vehicleMake = 'Other';
    updates.vehicleMakeOther = '';
    updates.vehicleModel = 'Other';
    updates.vehicleModelOther = parsed.modelToken || parsed.model;
  }

  return updates;
}
