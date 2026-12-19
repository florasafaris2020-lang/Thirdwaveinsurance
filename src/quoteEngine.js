import { rateData } from './data.js';

export const coverOptions = [
  {
    id: 'commercial',
    label: 'Commercial',
    shortLabel: 'Commercial',
    description: 'Commercial motor rates — Type B certificate.',
    icon: 'truck',
  },
  {
    id: 'private',
    label: 'Private',
    shortLabel: 'Private',
    description: 'Private vehicle rates — Type C certificate.',
    icon: 'car',
  },
  {
    id: 'motorcycle',
    label: 'Motorcycle',
    shortLabel: 'Motorcycle',
    description: 'Private motorcycle rates — Type D certificate.',
    icon: 'gauge',
  },
  {
    id: 'motorcycleComm',
    label: 'Motorcycle Commercial',
    shortLabel: 'Motorcycle Commercial',
    description: 'Motorcycle PSV rates — Type D - PSV certificate.',
    icon: 'truck',
  },
  {
    id: 'tor',
    label: 'TOR',
    shortLabel: 'TOR',
    description: 'TOR cover with the supplied insurer selling prices.',
    icon: 'shield',
  },
  {
    id: 'privateComp',
    label: 'Comprehensive Private',
    shortLabel: 'Comprehensive Private',
    description: 'Comprehensive cover for private vehicles.',
    icon: 'car',
  },
  {
    id: 'commercialComp',
    label: 'Comprehensive Commercial',
    shortLabel: 'Comprehensive Commercial',
    description: 'Comprehensive cover for commercial vehicles.',
    icon: 'briefcase',
  },
];

export const insurerById = Object.fromEntries(rateData.insurers.map((insurer) => [insurer.id, insurer]));

// This value is intentionally kept out of the customer-facing interface.
const PRICE_ADJUSTMENT = 1.15;

export function getCoverLabel(cover) {
  return coverOptions.find((option) => option.id === cover)?.label || cover;
}

export function getDefaultClass(cover) {
  if (cover === 'private' || cover === 'tor' || cover === 'privateComp') return 'Private Car';
  if (cover === 'motorcycle') return 'Motor Cycle Private';
  if (cover === 'motorcycleComm') return 'Motor Cycle PSV';
  return 'Commercial';
}

export function getClassOptions(cover) {
  if (cover === 'tor') {
    return rateData.classes.filter((item) => ['Private Car', 'Commercial', 'Motor Cycle Private'].includes(item.id));
  }
  if (cover === 'private' || cover === 'privateComp') {
    return rateData.classes.filter((item) => item.id === 'Private Car');
  }
  if (cover === 'motorcycle') {
    return rateData.classes.filter((item) => item.id === 'Motor Cycle Private');
  }
  if (cover === 'motorcycleComm') {
    return rateData.classes.filter((item) => item.id === 'Motor Cycle PSV');
  }
  if (cover === 'commercialComp') {
    return rateData.classes.filter((item) => ['Commercial', 'Commercial Hybrid', 'Commercial Institutional', 'Special Types', 'Tuk Tuk Commercial'].includes(item.id));
  }
  if (cover === 'commercial') {
    return rateData.classes.filter((item) => ['Commercial', 'Commercial Hybrid', 'Commercial Institutional', 'Special Types', 'Tuk Tuk Commercial'].includes(item.id));
  }
  return rateData.classes;
}

export function getCertificateType(cover, vehicleClass) {
  if (cover === 'private' || cover === 'privateComp') return 'Type C - Private Car';
  if (cover === 'motorcycle') return 'Type D - Motor Cycle';
  if (cover === 'motorcycleComm') return 'Type D - PSV';
  if (cover === 'commercial' || cover === 'commercialComp') return 'Type B - Commercial Vehicle';
  return rateData.classes.find((item) => item.id === vehicleClass)?.certificate || '';
}

export function getSubclassOptions(cover, vehicleClass) {
  if (cover === 'tor') {
    return vehicleClass === 'Commercial' ? ['Own Goods'] : ['Not specified'];
  }
  if (cover !== 'commercial') return ['Not specified'];
  const options = [...new Set(
    rateData.commercialRates
      .filter((group) => group.class === vehicleClass)
      .map((group) => group.subclass),
  )];
  return options.length ? options : ['Not specified'];
}

export function getDefaultSubclass(cover, vehicleClass) {
  const options = getSubclassOptions(cover, vehicleClass);
  if (cover === 'commercial' && vehicleClass === 'Commercial' && options.includes('Own Goods')) return 'Own Goods';
  if (cover === 'tor' && vehicleClass === 'Commercial') return 'Own Goods';
  return options[0] || 'Not specified';
}

export function getMetricForSelection(cover, vehicleClass, subclass) {
  if (cover !== 'commercial') return 'fixed';
  const groups = rateData.commercialRates.filter(
    (group) => group.class === vehicleClass && group.subclass === subclass,
  );
  if (groups.some((group) => group.metric === 'passengers')) return 'passengers';
  if (groups.some((group) => group.metric === 'tonnage')) return 'tonnage';
  return 'fixed';
}

function linearRegression(points) {
  const n = points.length;
  const meanX = points.reduce((sum, point) => sum + point.value, 0) / n;
  const meanY = points.reduce((sum, point) => sum + point.cost, 0) / n;
  let numerator = 0;
  let denominator = 0;
  points.forEach((point) => {
    numerator += (point.value - meanX) * (point.cost - meanY);
    denominator += (point.value - meanX) ** 2;
  });
  if (!denominator) return { slope: 0, intercept: meanY };
  const slope = numerator / denominator;
  return { slope, intercept: meanY - slope * meanX };
}

function interpolatedCost(points, value) {
  if (value <= points[0].value) return points[0].cost;
  if (value >= points[points.length - 1].value) return points[points.length - 1].cost;
  for (let index = 1; index < points.length; index += 1) {
    const right = points[index];
    const left = points[index - 1];
    if (value <= right.value) {
      const ratio = (value - left.value) / (right.value - left.value || 1);
      return left.cost + (right.cost - left.cost) * ratio;
    }
  }
  return points[points.length - 1].cost;
}

function interpolatedRegressionPrice(points, value) {
  const regressionPoints = points
    .filter((point) => Number.isFinite(point.regressionPrice))
    .map((point) => ({ value: point.value, cost: point.regressionPrice }));
  if (regressionPoints.length < 2 || regressionPoints.length !== points.length) return null;
  const exact = regressionPoints.find((point) => point.value === value);
  if (exact) return exact.cost;
  if (value < regressionPoints[0].value || value > regressionPoints[regressionPoints.length - 1].value) {
    const trend = linearRegression(regressionPoints);
    return Math.max(0, trend.slope * value + trend.intercept);
  }
  return interpolatedCost(regressionPoints, value);
}

function commercialPrice(group, value) {
  // Single-point and fixed rates remain fixed. For a series, compare the
  // supplied trend selling price with the tabulated cost at the entered capacity.
  if (group.points.length < 2) {
    const base = group.points.length ? group.points[0].cost : group.cost;
    if (base == null) return null;
    const markedUpCost = Math.ceil(base * PRICE_ADJUSTMENT);
    const guidePrice = group.points.length ? group.points[0].regressionPrice : group.regressionPrice;
    return guidePrice == null ? markedUpCost : Math.max(Math.ceil(guidePrice), markedUpCost);
  }
  const capacity = Number(value);
  if (!Number.isFinite(capacity) || capacity <= 0) return null;
  const tabulatedCost = interpolatedCost(group.points, capacity);
  const markedUpCost = Math.ceil(tabulatedCost * PRICE_ADJUSTMENT);
  const regressionPrice = interpolatedRegressionPrice(group.points, capacity);
  if (regressionPrice != null) return Math.ceil(Math.max(regressionPrice, markedUpCost));
  const trend = linearRegression(group.points);
  const trendCost = Math.max(0, trend.slope * capacity + trend.intercept);
  return Math.ceil(Math.max(trendCost, tabulatedCost) * PRICE_ADJUSTMENT);
}

function comprehensivePrice(rate, vehicleValue, extras) {
  const value = Number(vehicleValue);
  if (!Number.isFinite(value) || value <= 0) return null;
  const base = Math.max(value * rate.rate, rate.minimum || 0);
  return Math.ceil(base * PRICE_ADJUSTMENT + extras);
}

export function getPrivateExtrasTotal(selectedIds = []) {
  const options = rateData.privateExtras.filter((item) => item.id !== 'none' && item.id !== 'bundle');
  const selected = options.filter((item) => selectedIds.includes(item.id));
  const bundle = rateData.privateExtras.find((item) => item.id === 'bundle');
  const allSelected = options.length > 0 && options.every((item) => selectedIds.includes(item.id));
  if (allSelected && bundle) return bundle.price;
  if (selectedIds.includes('bundle') && bundle) return bundle.price;
  return selected.reduce((sum, item) => sum + item.price, 0);
}

function withInsurer(rate, cover, vehicleClass, subclass, price, extra = {}) {
  const insurer = insurerById[rate.insurer];
  if (!insurer || price == null) return null;
  return {
    id: `${cover}-${rate.insurer}-${vehicleClass}-${subclass}`,
    insurerId: rate.insurer,
    insurerName: insurer.name,
    insurerFullName: insurer.fullName,
    logo: insurer.logo,
    cover,
    coverLabel: getCoverLabel(cover),
    vehicleClass,
    subclass,
    certificate: getCertificateType(cover, vehicleClass),
    price,
    ...extra,
  };
}

function insurerAllowed(rate, insurerFilter) {
  return insurerFilter === 'all' || rate.insurer === insurerFilter;
}

function fixedCoverQuotes(rates, cover, vehicleClass, insurerFilter) {
  return rates
    .filter((rate) => rate.class === vehicleClass)
    .filter((rate) => insurerAllowed(rate, insurerFilter))
    .map((rate) => withInsurer(rate, cover, vehicleClass, 'Not specified', commercialPrice(rate, null), { metric: 'fixed' }))
    .filter(Boolean);
}

export function calculateQuotes({
  cover,
  vehicleClass,
  subclass,
  tonnage,
  passengers,
  sumInsured,
  insurerFilter = 'all',
  privateExtras = [],
  commercialExtras = [],
}) {
  let quotes = [];

  if (cover === 'commercial') {
    const metric = getMetricForSelection(cover, vehicleClass, subclass);
    const capacity = metric === 'passengers' ? Number(passengers) : Number(tonnage);
    quotes = rateData.commercialRates
      .filter((group) => group.class === vehicleClass && group.subclass === subclass)
      .filter((group) => insurerAllowed(group, insurerFilter))
      .map((group) => withInsurer(group, cover, vehicleClass, subclass, commercialPrice(group, capacity), { metric: group.metric }))
      .filter(Boolean);
  } else if (cover === 'private') {
    quotes = fixedCoverQuotes(rateData.privateRates, cover, vehicleClass, insurerFilter);
  } else if (cover === 'motorcycle') {
    quotes = fixedCoverQuotes(rateData.motorcycleRates, cover, vehicleClass, insurerFilter);
  } else if (cover === 'motorcycleComm') {
    quotes = fixedCoverQuotes(rateData.motorcycleCommercialRates, cover, vehicleClass, insurerFilter);
  } else if (cover === 'tor') {
    quotes = rateData.torRates
      .filter((rate) => rate.class === vehicleClass)
      .filter((rate) => subclass === 'Not specified' || rate.subclass === subclass)
      .filter((rate) => insurerAllowed(rate, insurerFilter))
      .map((rate) => withInsurer(rate, cover, vehicleClass, subclass, rate.price))
      .filter(Boolean);
  } else if (cover === 'privateComp') {
    const extras = getPrivateExtrasTotal(privateExtras);
    quotes = rateData.privateComprehensiveRates
      .filter((rate) => insurerAllowed(rate, insurerFilter))
      .map((rate) => withInsurer(rate, cover, vehicleClass, subclass, comprehensivePrice(rate, sumInsured, extras)))
      .filter(Boolean);
  } else if (cover === 'commercialComp') {
    const extras = rateData.commercialExtras
      .filter((item) => commercialExtras.includes(item.id))
      .reduce((sum, item) => sum + item.price, 0);
    quotes = rateData.commercialComprehensiveRates
      .filter((rate) => insurerAllowed(rate, insurerFilter))
      .map((rate) => withInsurer(rate, cover, vehicleClass, subclass, comprehensivePrice(rate, sumInsured, extras)))
      .filter(Boolean);
  }

  return quotes.sort((a, b) => a.price - b.price || a.insurerName.localeCompare(b.insurerName));
}

export function formatMoney(value) {
  if (value == null || !Number.isFinite(Number(value))) return '—';
  return `KES ${Number(value).toLocaleString('en-KE', { maximumFractionDigits: 0 })}`;
}

export function getEndDate(startDate, cover) {
  if (!startDate) return '';
  const date = new Date(`${startDate}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return '';
  date.setUTCDate(date.getUTCDate() + (cover === 'tor' ? 29 : 364));
  return date.toISOString().slice(0, 10);
}

export function getTodayISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getInsurerCoverAvailability() {
  const availability = Object.fromEntries(rateData.insurers.map((insurer) => [insurer.id, []]));
  const addAvailability = (rates, cover) => rates.forEach((rate) => {
    if (!availability[rate.insurer].includes(cover)) availability[rate.insurer].push(cover);
  });
  addAvailability(rateData.commercialRates, 'commercial');
  addAvailability(rateData.privateRates, 'private');
  addAvailability(rateData.motorcycleRates, 'motorcycle');
  addAvailability(rateData.motorcycleCommercialRates, 'motorcycleComm');
  rateData.torRates.forEach((rate) => {
    if (!availability[rate.insurer].includes('tor')) availability[rate.insurer].push('tor');
  });
  rateData.privateComprehensiveRates.forEach((rate) => {
    if (!availability[rate.insurer].includes('privateComp')) availability[rate.insurer].push('privateComp');
  });
  rateData.commercialComprehensiveRates.forEach((rate) => {
    if (!availability[rate.insurer].includes('commercialComp')) availability[rate.insurer].push('commercialComp');
  });
  return availability;
}
