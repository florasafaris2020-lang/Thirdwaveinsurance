import React, { useEffect, useMemo, useRef, useState } from 'react';
import { rateData } from './data.js';
import { vehicleData } from './vehicleData.js';
import { buildLogBookUpdates, parseLogBookText } from './logbookParser.js';
import { readLogBookText } from './logbookOcr.js';
import {
  calculateQuotes,
  coverOptions,
  formatMoney,
  getCertificateType,
  getClassOptions,
  getCoverLabel,
  getDefaultClass,
  getDefaultSubclass,
  getEndDate,
  getInsurerCoverAvailability,
  getMetricForSelection,
  getSubclassOptions,
  getTodayISO,
  insurerById,
} from './quoteEngine.js';

const iconPaths = {
  arrow: ['M5 12h14', 'm13 6 6 6-6 6'],
  check: ['M20 6 9 17l-5-5'],
  chevron: ['m6 9 6 6 6-6'],
  clock: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z', 'M12 6v6l4 2'],
  car: ['m5 17-2-2v-4l2-5h10l3 5h3a2 2 0 0 1 2 2v4h-2', 'M7 17h10', 'M5 11h14', 'M7 7l1-3h8l1 3', 'M7 17a2 2 0 1 0 4 0', 'M15 17a2 2 0 1 0 4 0'],
  truck: ['M3 6h11v10H3z', 'M14 10h4l3 3v3h-7z', 'M7 19a2 2 0 1 0 4 0', 'M17 19a2 2 0 1 0 4 0'],
  shield: ['M12 3 4 6v5c0 5 3.5 8.5 8 10 4.5-1.5 8-5 8-10V6l-8-3Z', 'm9 12 2 2 4-4'],
  briefcase: ['M4 7h16v13H4z', 'M9 7V4h6v3', 'M4 12h16', 'M10 12v2h4v-2'],
  phone: ['M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z'],
  message: ['M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z', 'M8 9h8', 'M8 13h5'],
  upload: ['M12 16V4', 'm7 9 5-5 5 5', 'M4 15v5h16v-5'],
  lock: ['M5 11h14v10H5z', 'M8 11V7a4 4 0 0 1 8 0v4'],
  info: ['M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z', 'M12 11v6', 'M12 7h.01'],
  users: ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z', 'M22 21v-2a4 4 0 0 0-3-3.9', 'M16 3.1a4 4 0 0 1 0 7.8'],
  gauge: ['M20 13a8 8 0 1 0-16 0', 'm12 13 4-4', 'M4 17h16'],
  file: ['M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z', 'M14 2v6h6', 'M8 13h8', 'M8 17h6'],
  plus: ['M12 5v14', 'M5 12h14'],
  minus: ['M5 12h14'],
  search: ['M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z', 'm21 21-4.3-4.3'],
  spark: ['m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z', 'm19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z'],
};

function publicAsset(path) {
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;
}

function Icon({ name, size = 20, className = '' }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {(iconPaths[name] || iconPaths.info).map((path) => <path key={path} d={path} />)}
    </svg>
  );
}

const vehicleArt = {
  car: (
    <g>
      <path d="M10 47 L16 35 Q18 31 24 31 L42 31 L53 17 Q56 14 61 14 L73 14 Q79 14 83 18 L94 31 L103 34 Q111 36 111 43 L111 47 Z" fill="#e6f4ee" />
      <path d="M47 31 L57 19 L66 19 L66 31 Z" fill="#bfe3d6" />
      <path d="M70 19 L79 19 L88 31 L70 31 Z" fill="#bfe3d6" />
      <circle cx="33" cy="47" r="9" fill="var(--navy)" /><circle cx="33" cy="47" r="3.6" fill="#e6f4ee" />
      <circle cx="90" cy="47" r="9" fill="var(--navy)" /><circle cx="90" cy="47" r="3.6" fill="#e6f4ee" />
    </g>
  ),
  van: (
    <g>
      <path d="M12 48 V22 Q12 16 18 16 L78 16 Q84 16 88 20 L104 36 Q110 38 110 44 V48 Z" fill="#e6f4ee" />
      <path d="M20 24 H44 V34 H20 Z" fill="#bfe3d6" />
      <path d="M50 24 H72 V34 H50 Z" fill="#bfe3d6" />
      <path d="M78 22 L96 36 H78 Z" fill="#bfe3d6" />
      <circle cx="34" cy="48" r="9" fill="var(--navy)" /><circle cx="34" cy="48" r="3.6" fill="#e6f4ee" />
      <circle cx="90" cy="48" r="9" fill="var(--navy)" /><circle cx="90" cy="48" r="3.6" fill="#e6f4ee" />
    </g>
  ),
  motorcycle: (
    <g>
      <circle cx="30" cy="46" r="11" fill="none" stroke="currentColor" strokeWidth="3" /><circle cx="30" cy="46" r="3.2" fill="currentColor" />
      <circle cx="92" cy="46" r="11" fill="none" stroke="currentColor" strokeWidth="3" /><circle cx="92" cy="46" r="3.2" fill="currentColor" />
      <path d="M30 46 L48 27 L74 27 L82 22 L92 46" fill="none" />
      <path d="M46 27 L52 42 H74 L80 27 Z" fill="#bfe3d6" />
      <path d="M68 27 H84 L86 32 H70 Z" fill="var(--navy)" stroke="none" />
      <path d="M80 21 L88 15 H98" fill="none" />
    </g>
  ),
  tuktuk: (
    <g>
      <path d="M8 48 V16 Q8 9 16 9 H46 Q54 9 58 16 L68 34 L94 40 Q102 42 102 48 Z" fill="#e6f4ee" />
      <path d="M16 18 H44 L48 31 H16 Z" fill="#bfe3d6" />
      <path d="M53 17 L58 18 L66 31 H54 Z" fill="#bfe3d6" />
      <circle cx="30" cy="48" r="10" fill="var(--navy)" /><circle cx="30" cy="48" r="4" fill="#e6f4ee" />
      <circle cx="92" cy="48" r="7" fill="var(--navy)" /><circle cx="92" cy="48" r="2.8" fill="#e6f4ee" />
    </g>
  ),
  lorry: (
    <g>
      <rect x="8" y="14" width="56" height="28" rx="3" fill="#e6f4ee" />
      <path d="M20 14 V42 M32 14 V42 M44 14 V42" fill="none" strokeWidth="1.4" opacity=".35" />
      <path d="M68 42 V22 Q68 18 72 18 H88 Q92 18 94 22 L102 32 H108 Q110 32 110 36 V42 Z" fill="#e6f4ee" />
      <path d="M74 22 H88 L96 32 H74 Z" fill="#bfe3d6" />
      <circle cx="24" cy="44" r="9" fill="var(--navy)" /><circle cx="24" cy="44" r="3.6" fill="#e6f4ee" />
      <circle cx="54" cy="44" r="9" fill="var(--navy)" /><circle cx="54" cy="44" r="3.6" fill="#e6f4ee" />
      <circle cx="94" cy="44" r="9" fill="var(--navy)" /><circle cx="94" cy="44" r="3.6" fill="#e6f4ee" />
    </g>
  ),
};

const heroVehicles = [
  { type: 'car', label: 'Motor vehicle' },
  { type: 'van', label: 'Motor van' },
  { type: 'motorcycle', label: 'Motor cycle' },
  { type: 'tuktuk', label: 'Tuk-tuk' },
  { type: 'lorry', label: 'Lorry' },
];

function VehicleArt({ type }) {
  return (
    <svg viewBox="0 0 120 62" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {vehicleArt[type]}
    </svg>
  );
}

function CursorIcon({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M5 3.5 19.2 12l-6.1 1.1-3.1 5.4L5 3.5Z" stroke="white" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="m13.2 13.2 4.2 5.1" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function Brand({ footer = false }) {
  return (
    <div className={`brand ${footer ? 'brand-footer' : ''}`}>
      <img src={publicAsset('/assets/3w-logo.jpg')} alt="Third Wave Solutions 3W logo" />
      <div className="brand-copy">
        <strong>Third Wave</strong>
        <span>Solutions</span>
        <small className="brand-tagline">We allow you to compare and choose your best insurer and price</small>
      </div>
    </div>
  );
}

function Field({ label, htmlFor, required = false, help, children, className = '' }) {
  return (
    <div className={`field ${className}`}>
      <label htmlFor={htmlFor}>{label}{required && <span className="required-mark"> *</span>}</label>
      {children}
      {help && <small className="field-help">{help}</small>}
    </div>
  );
}

function NumberSpinner({ id, name, label, value, onChange, min = 1, max = 100, step = 1, required = false, help }) {
  const change = (next) => {
    if (next === '') return onChange('');
    const number = Number(next);
    if (!Number.isFinite(number)) return;
    onChange(Math.min(max, Math.max(min, number)));
  };
  const current = Number(value) || min;
  return (
    <Field label={label} htmlFor={id} required={required} help={help}>
      <div className="number-spinner">
        <button type="button" aria-label={`Decrease ${label}`} onClick={() => change(Math.max(min, current - step))}><Icon name="minus" size={16} /></button>
        <input id={id} name={name} type="number" inputMode="decimal" min={min} max={max} step={step} value={value} required={required} onChange={(event) => change(event.target.value)} />
        <button type="button" aria-label={`Increase ${label}`} onClick={() => change(Math.min(max, current + step))}><Icon name="plus" size={16} /></button>
      </div>
    </Field>
  );
}

function FileField({ id, name, label, required = false, help, onChange }) {
  const [fileName, setFileName] = useState('');
  return (
    <Field label={label} htmlFor={id} required={required} help={help || 'PDF, JPG, or PNG — up to 5 MB.'}>
      <label className="file-drop" htmlFor={id}>
        <span className="file-drop-icon"><Icon name="upload" size={20} /></span>
        <span><strong>{fileName || 'Choose file'}</strong><small>{fileName ? 'Ready to upload' : 'Click to browse'}</small></span>
        <Icon name="chevron" size={16} />
      </label>
      <input className="file-input" id={id} name={name} type="file" accept=".pdf,.jpg,.jpeg,.png" required={required} onChange={(event) => { setFileName(event.target.files?.[0]?.name || ''); onChange?.(event); }} />
    </Field>
  );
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
const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const APPLICATIONS_BACKEND_ENDPOINT = import.meta.env.VITE_APPLICATIONS_ENDPOINT
  || (SUPABASE_URL && SUPABASE_ANON_KEY
    ? `${SUPABASE_URL}/functions/v1/insurance-applications`
    : '');
const WHATSAPP_NUMBER = '254101490036';

function initialForm() {
  const cover = 'commercial';
  const vehicleClass = getDefaultClass(cover);
  return {
    insuredName: '',
    cover,
    vehicleClass,
    subclass: getDefaultSubclass(cover, vehicleClass),
    vehicleNumber: '',
    chassisNumber: '',
    bodyType: '',
    bodyTypeOther: '',
    vehicleMake: '',
    vehicleMakeOther: '',
    vehicleModel: '',
    vehicleModelOther: '',
    yearOfManufacture: '',
    engineNumber: '',
    insuredPIN: '',
    sumInsured: '',
    policyStatus: '',
    policyDetails: '',
    tonnage: 5,
    passengers: 10,
    startDate: getTodayISO(),
    email: '',
    phoneNumber: '',
  };
}

function QuoteSummary({ selectedQuote, form, certificate, endDate, onContinue }) {
  if (!selectedQuote) {
    return (
      <div className="summary-card summary-empty">
        <span className="summary-icon"><Icon name="shield" size={25} /></span>
        <div>
          <span className="eyebrow">Your selection</span>
          <h3>Choose an insurer</h3>
          <p>Select a quote from the comparison to see your summary here.</p>
        </div>
      </div>
    );
  }
  return (
    <div className="summary-card summary-selected">
      <div className="summary-card-heading">
        <span className="eyebrow">Your selection</span>
        <span className="selected-pill"><Icon name="check" size={13} /> Selected</span>
      </div>
      <div className="summary-insurer">
        <img src={publicAsset(selectedQuote.logo)} alt="" />
        <div><strong>{selectedQuote.insurerName}</strong><span>{selectedQuote.coverLabel}</span></div>
      </div>
      <div className="summary-price">{formatMoney(selectedQuote.price)}<small>estimated premium</small></div>
      <dl className="summary-details">
        <div><dt>Class</dt><dd>{selectedQuote.vehicleClass}</dd></div>
        <div><dt>Certificate</dt><dd>{certificate}</dd></div>
        <div><dt>Cover period</dt><dd>{form.startDate || '—'} to {endDate || '—'}</dd></div>
      </dl>
      <button className="button button-primary button-full" type="button" onClick={onContinue}>Continue with this quote <Icon name="arrow" size={17} /></button>
    </div>
  );
}

function QuoteCard({ quote, lowest, selected, onSelect }) {
  return (
    <article className={`quote-card ${lowest ? 'is-lowest' : ''} ${selected ? 'is-selected' : ''}`}>
      {lowest && <div className="lowest-flag"><CursorIcon size={19} /><span>Lowest price</span></div>}
      <div className="quote-card-top">
        <div className="quote-logo"><img src={publicAsset(quote.logo)} alt={`${quote.insurerName} logo`} /></div>
        <div className="quote-insurer"><h3>{quote.insurerName}</h3><span>{quote.coverLabel} · {quote.vehicleClass}</span></div>
        {selected && <span className="quote-selected-check"><Icon name="check" size={16} /></span>}
      </div>
      <div className="quote-price">{formatMoney(quote.price)}<small>estimated premium</small></div>
      <div className="quote-meta"><span>{quote.certificate}</span>{quote.subclass !== 'Not specified' && <span>{quote.subclass}</span>}</div>
      <button type="button" className={`button quote-button ${selected ? 'button-selected' : ''}`} onClick={() => onSelect(quote)}>
        {selected ? <><Icon name="check" size={16} /> Selected</> : <>Choose insurer <Icon name="arrow" size={16} /></>}
      </button>
    </article>
  );
}

function QuotePaymentDetails({ quote, form, certificate, endDate }) {
  const vehicleMake = form.vehicleMake === 'Other' ? form.vehicleMakeOther : form.vehicleMake;
  const vehicleModel = form.vehicleModel === 'Other' ? form.vehicleModelOther : form.vehicleModel;
  const message = [
    'Hello, I would like to proceed with this motor insurance quote.',
    `Insured: ${form.insuredName || 'Not provided'}`,
    `Insurer: ${quote.insurerName}`,
    `Cover: ${quote.coverLabel}`,
    `Class: ${quote.vehicleClass}`,
    `Certificate: ${certificate}`,
    `Vehicle: ${[form.vehicleNumber, vehicleMake, vehicleModel].filter(Boolean).join(' ') || 'Details to follow'}`,
    `Cover period: ${form.startDate || '—'} to ${endDate || '—'}`,
    `Estimated premium: ${formatMoney(quote.price)}`,
    'Please confirm the final payable premium and payment instructions before I pay.',
  ].join('\n');
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

  return (
    <section className="quote-payment-card" id="quote-payment-details" aria-labelledby="quote-payment-title">
      <span className="eyebrow">Your quote & payment</span>
      <h3 id="quote-payment-title">{quote.insurerName}</h3>
      <p className="quote-payment-cover">{quote.coverLabel} · {quote.vehicleClass}</p>
      <div className="quote-payment-amount">{formatMoney(quote.price)}<small>estimated premium — final amount must be confirmed</small></div>
      <div className="quote-payment-instructions">
        <strong>M-Pesa Pochi la Biashara</strong>
        <span>0721371381 · Account: S. LAKHANI</span>
        <small>Please confirm the final amount with us before making payment.</small>
      </div>
      <a className="button button-whatsapp button-full" href={whatsappUrl} target="_blank" rel="noreferrer">
        <Icon name="message" size={18} /> Send quote details on WhatsApp
      </a>
      <p className="quote-payment-note">WhatsApp will open with your quote details ready to send to 0101490036.</p>
    </section>
  );
}

export default function App() {
  const [form, setForm] = useState(initialForm);
  const [selectedInsurer, setSelectedInsurer] = useState('');
  const [insurerFilter, setInsurerFilter] = useState('all');
  const [privateExtras, setPrivateExtras] = useState([]);
  const [commercialExtras, setCommercialExtras] = useState([]);
  const [status, setStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [logBookStatus, setLogBookStatus] = useState(null);
  const [logBookReading, setLogBookReading] = useState(false);
  const [showNameNote, setShowNameNote] = useState(false);
  const logBookRunRef = useRef(0);
  const formRef = useRef(null);

  const certificate = getCertificateType(form.cover, form.vehicleClass);
  const endDate = getEndDate(form.startDate, form.cover);
  const isComprehensive = form.cover === 'privateComp' || form.cover === 'commercialComp';
  const metric = getMetricForSelection(form.cover, form.vehicleClass, form.subclass);
  const showTonnage = metric === 'tonnage' || form.cover === 'commercialComp';
  const showPassengers = metric === 'passengers' || form.cover === 'commercialComp';
  const classOptions = getClassOptions(form.cover);
  const subclassOptions = getSubclassOptions(form.cover, form.vehicleClass);

  const quotes = useMemo(() => calculateQuotes({
    cover: form.cover,
    vehicleClass: form.vehicleClass,
    subclass: form.subclass,
    tonnage: form.tonnage,
    passengers: form.passengers,
    sumInsured: form.sumInsured,
    insurerFilter,
    privateExtras,
    commercialExtras,
  }), [form.cover, form.vehicleClass, form.subclass, form.tonnage, form.passengers, form.sumInsured, insurerFilter, privateExtras, commercialExtras]);

  const quoteReady = isComprehensive ? Number(form.sumInsured) > 0 : metric === 'fixed' || (metric === 'tonnage' ? Number(form.tonnage) > 0 : Number(form.passengers) > 0);
  const selectedQuote = quotes.find((quote) => quote.insurerId === selectedInsurer);
  const availability = useMemo(() => getInsurerCoverAvailability(), []);

  useEffect(() => {
    if (selectedInsurer && !quotes.some((quote) => quote.insurerId === selectedInsurer)) setSelectedInsurer('');
  }, [quotes, selectedInsurer]);

  const updateField = (field, value) => setForm((previous) => ({ ...previous, [field]: value }));
  const continueWithQuote = () => {
    document.getElementById('quote-payment-details')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const clearVehicleSelections = (previous) => ({
    ...previous,
    bodyType: '',
    bodyTypeOther: '',
    vehicleMake: '',
    vehicleMakeOther: '',
    vehicleModel: '',
    vehicleModelOther: '',
  });

  const selectCover = (cover, scroll = false) => {
    const vehicleClass = getDefaultClass(cover);
    setForm((previous) => ({
      ...clearVehicleSelections(previous),
      cover,
      vehicleClass,
      subclass: getDefaultSubclass(cover, vehicleClass),
      sumInsured: cover === 'privateComp' || cover === 'commercialComp' ? previous.sumInsured : '',
    }));
    setSelectedInsurer('');
    setStatus(null);
    if (scroll) document.getElementById('quote')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const selectClass = (vehicleClass) => {
    setForm((previous) => ({
      ...clearVehicleSelections(previous),
      vehicleClass,
      subclass: getDefaultSubclass(previous.cover, vehicleClass),
    }));
    setSelectedInsurer('');
  };

  const selectSubclass = (subclass) => {
    updateField('subclass', subclass);
    setSelectedInsurer('');
  };

  const selectInsurer = (quote) => {
    setSelectedInsurer(quote.insurerId);
    setStatus(null);
  };

  const isMotorcycle = certificate === 'Type D - Motor Cycle' || certificate === 'Type D - PSV';
  const isTukTuk = form.vehicleClass === 'Tuk Tuk Commercial';
  const bodyMode = isMotorcycle ? 'motorcycle' : ['Type B - Commercial Vehicle', 'Type C - Private Car'].includes(certificate) ? 'vehicle' : 'text';
  const useMotorcycleCatalog = bodyMode === 'motorcycle' || isTukTuk;
  const bodyOptions = useMotorcycleCatalog ? vehicleData.motorcycleBodyTypes : vehicleData.motorVehicleBodyTypes;
  const bodyIndex = useMotorcycleCatalog ? motorcycleBodyIndex : carBodyIndex;
  const allMakes = useMotorcycleCatalog ? Object.keys(vehicleData.motorcycleModels) : vehicleData.carMakes;
  const allModels = useMotorcycleCatalog ? vehicleData.motorcycleModels : vehicleData.carModels;
  const tukTukBodies = ['Tricycle (tuk-tuk)', 'Electric tricycle'].filter((body) => bodyOptions.includes(body));
  const modelsForMake = form.vehicleMake && form.vehicleMake !== 'Other' ? (allModels[form.vehicleMake] || []) : [];
  const bodiesForModel = (make, model) => {
    if (bodyMode === 'text' || !make || make === 'Other' || !model || model === 'Other') return [];
    return (bodyIndex[make]?.[model] || []).filter((body) => bodyOptions.includes(body));
  };
  const matchedBodies = bodiesForModel(form.vehicleMake, form.vehicleModel);
  const bodySelectOptions = isTukTuk ? (matchedBodies.length ? matchedBodies : tukTukBodies) : bodyOptions;

  const handleBodyType = (value) => {
    setForm((previous) => ({
      ...previous,
      bodyType: value,
      bodyTypeOther: value === 'Other' ? previous.bodyTypeOther : '',
    }));
  };
  const handleMake = (value) => {
    setForm((previous) => ({
      ...previous,
      vehicleMake: value,
      vehicleMakeOther: value === 'Other' ? previous.vehicleMakeOther : '',
      vehicleModel: value === 'Other' ? 'Other' : '',
      vehicleModelOther: '',
      bodyType: '',
      bodyTypeOther: '',
    }));
  };
  const handleModel = (value) => setForm((previous) => {
    const matchedBodies = bodiesForModel(previous.vehicleMake, value);
    return {
      ...previous,
      vehicleModel: value,
      vehicleModelOther: value === 'Other' ? previous.vehicleModelOther : '',
      bodyType: matchedBodies[0] || '',
      bodyTypeOther: '',
    };
  });

  const handleLogBookChange = async (event) => {
    const file = event.target.files?.[0];
    const runId = logBookRunRef.current + 1;
    logBookRunRef.current = runId;
    if (!file) {
      setLogBookReading(false);
      setLogBookStatus(null);
      setShowNameNote(false);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setLogBookReading(false);
      setShowNameNote(false);
      setLogBookStatus({ type: 'error', message: 'The log book must be 5 MB or smaller. Please choose a smaller file.' });
      return;
    }
    setLogBookReading(true);
    setShowNameNote(false);
    setLogBookStatus({ type: 'info', message: 'Reading your log book. This can take a few seconds…' });
    try {
      const text = await readLogBookText(file);
      if (logBookRunRef.current !== runId) return;
      const updates = buildLogBookUpdates(parseLogBookText(text), certificate, { showPassengers, vehicleClass: form.vehicleClass });
      if (!Object.keys(updates).length) {
        setShowNameNote(false);
        setLogBookStatus({ type: 'warning', message: 'We could not read the details from this file. Please fill in the fields below by hand.' });
      } else {
        setForm((previous) => ({ ...previous, ...updates }));
        setShowNameNote(!updates.insuredName);
        setLogBookStatus({ type: 'success', message: 'Log book read. Please check the filled fields below and correct anything that is wrong.' });
      }
    } catch {
      if (logBookRunRef.current !== runId) return;
      setLogBookStatus({ type: 'warning', message: 'We could not read the log book. Please fill in the fields below by hand.' });
    } finally {
      if (logBookRunRef.current === runId) setLogBookReading(false);
    }
  };

  const togglePrivateExtra = (id) => {
    setPrivateExtras((previous) => (
      previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id]
    ));
  };

  const toggleCommercialExtra = (id) => {
    setCommercialExtras((previous) => previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id]);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus(null);
    const element = formRef.current;
    if (!element.checkValidity()) {
      element.reportValidity();
      setStatus({ type: 'error', message: 'Please complete the required fields and attach the required documents.' });
      return;
    }
    if (!selectedQuote) {
      setStatus({ type: 'error', message: 'Choose an insurer from the comparison results before submitting.' });
      document.getElementById('results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    const fileInputs = [...element.querySelectorAll('input[type="file"]')];
    for (const input of fileInputs) {
      const file = input.files?.[0];
      if (file && file.size > 5 * 1024 * 1024) {
        input.setCustomValidity('Each document must be 5 MB or smaller.');
        input.reportValidity();
        setStatus({ type: 'error', message: 'Each document must be 5 MB or smaller.' });
        return;
      }
      input.setCustomValidity('');
    }

    if (!APPLICATIONS_BACKEND_ENDPOINT) {
      setStatus({ type: 'error', message: 'Online applications are not configured yet. Please call or WhatsApp 0101490036.' });
      return;
    }

    const data = new FormData(element);
    for (const input of fileInputs) {
      if (!input.files?.[0]) data.delete(input.name);
    }
    const quoteDetails = {
      cover: getCoverLabel(form.cover),
      coverId: form.cover,
      vehicleClass: form.vehicleClass,
      subclass: form.subclass,
      certificateType: certificate,
      tonnage: showTonnage ? form.tonnage : null,
      passengers: showPassengers ? form.passengers : null,
      sumInsured: isComprehensive ? form.sumInsured : null,
      policyStatus: form.policyStatus,
      policyDetails: form.policyStatus === 'Existing policy' ? form.policyDetails : '',
      insurer: selectedQuote.insurerName,
      estimatedPremium: selectedQuote.price,
      startDate: form.startDate,
      endDate,
      privateExtras: form.cover === 'privateComp' ? privateExtras : [],
      commercialExtras: form.cover === 'commercialComp' ? commercialExtras : [],
    };
    data.set('Quote_Insurer', selectedQuote.insurerName);
    data.set('Estimated_Premium_KES', String(selectedQuote.price));
    data.set('Quote_Details', JSON.stringify(quoteDetails, null, 2));

    const endpoint = APPLICATIONS_BACKEND_ENDPOINT;
    const headers = {
      Accept: 'application/json',
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    };

    setSubmitting(true);
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: data,
      });
      const responseText = await response.text();
      let result = {};
      if (responseText) {
        try {
          result = JSON.parse(responseText);
        } catch {
          throw new Error('The form service returned an unreadable response. Please try again.');
        }
      }
      if (!response.ok || result.ok === false) {
        const serviceError = result.errors?.map((item) => item.message).filter(Boolean).join(' ');
        throw new Error(serviceError || result.error || result.message || 'Your application could not be sent. Please try again.');
      }
      setStatus({
        type: 'success',
        message: result.reference
          ? `Your application has been received and saved. Reference ${result.reference}. We will contact you to confirm your cover.`
          : 'Your application has been received and saved. We will contact you to confirm your cover.',
      });
    } catch (error) {
      setStatus({ type: 'error', message: error.message || 'The application could not be saved. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <a href="#top" className="brand-link" aria-label="Third Wave Solutions home"><Brand /></a>
          <nav className="main-nav" aria-label="Main navigation">
            <a href="#covers">Cover options</a>
            <a href="#quote">Compare quotes</a>
            <a href="#insurers">Insurers</a>
            <a href="#contact">Contact</a>
          </nav>
          <a className="header-contact" href="tel:+254101490036"><Icon name="phone" size={17} /><span>S. Lakhani</span><strong>0101490036</strong></a>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-inner">
            <div className="hero-copy">
              <h1>One vehicle.<br /><span>Every cover.</span> Best price.</h1>
              <p>Compare motor insurance options from trusted Kenyan insurers, all in one place. Enter your vehicle details and choose the cover that works for you.</p>
              <div className="hero-actions">
                <a className="button button-primary" href="#quote">Compare quotes <Icon name="arrow" size={18} /></a>
                <a className="button button-quiet" href="#covers">Explore cover options</a>
              </div>
              <div className="hero-proof">
                <span><Icon name="check" size={15} /> 8 insurer options</span>
                <span><Icon name="check" size={15} /> {coverOptions.length} cover options</span>
                <span><Icon name="check" size={15} /> Lowest price highlighted</span>
              </div>
            </div>
            <div className="hero-visual" aria-hidden="true">
              <div className="hero-orbit orbit-one" />
              <div className="hero-orbit orbit-two" />
              <div className="hero-gallery">
                <div className="hero-gallery-grid">
                  {heroVehicles.map((vehicle) => (
                    <div className="hero-vehicle" key={vehicle.type}>
                      <VehicleArt type={vehicle.type} />
                      <span>{vehicle.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="cover-section section-wrap" id="covers">
          <div className="section-heading heading-row">
            <div><span className="eyebrow">Cover options</span><h2>What do you need to insure?</h2></div>
            <p>Select a cover page to start a comparison.</p>
          </div>
          <div className="cover-grid">
            {coverOptions.map((cover) => (
              <button type="button" key={cover.id} className={`cover-card ${form.cover === cover.id ? 'cover-card-active' : ''}`} onClick={() => selectCover(cover.id, true)}>
                <span className="cover-card-icon"><Icon name={cover.icon} size={25} /></span>
                <span className="cover-card-copy"><strong>{cover.label}</strong><small>{cover.description}</small></span>
                <span className="cover-card-arrow"><Icon name="arrow" size={18} /></span>
              </button>
            ))}
          </div>
        </section>

        <section className="quote-section section-wrap" id="quote">
          <div className="section-heading heading-row quote-heading">
            <div><span className="eyebrow">Quote workspace</span><h2>Tell us about your vehicle</h2><p>Your comparison updates as you change the cover, class, or capacity.</p></div>
            <span className="quote-step"><span>1</span> Details <Icon name="arrow" size={15} /><span>2</span> Compare <Icon name="arrow" size={15} /><span>3</span> Apply</span>
          </div>
          <div className="quote-workspace">
            <form className="application-form" id="application-details" ref={formRef} onSubmit={handleSubmit} noValidate encType="multipart/form-data">
              <div className="logbook-panel">
                <div className="form-section-title"><span>01</span><div><h3>Start with your log book</h3><p>Upload your vehicle log book first. We will read it and fill the vehicle fields below. Check and correct the details before you submit.</p></div></div>
                <FileField id="logBook" name="log_book" label="Vehicle Log Book" required help="PDF, JPG, or PNG — up to 5 MB. The vehicle details below fill in from your log book." onChange={handleLogBookChange} />
                {logBookStatus && <div className={`form-status logbook-status ${logBookStatus.type}`} role="status" aria-live="polite"><Icon name={logBookStatus.type === 'success' ? 'check' : 'info'} size={19} /><span>{logBookStatus.message}</span></div>}
              </div>
              <div className="form-section-title"><span>02</span><div><h3>Cover & certificate</h3><p>Certificate type is set automatically from your class.</p></div></div>
              <div className="field-grid">
                <Field label="Insured Name" htmlFor="insuredName" required help={showNameNote && !form.insuredName ? 'We could not read the owner name. Please type the name from your log book by hand.' : undefined}>
                  <input id="insuredName" name="Insured_Name" autoComplete="name" value={form.insuredName} onChange={(event) => updateField('insuredName', event.target.value)} required placeholder="Full name or business name" />
                </Field>
                <Field label="Type of Cover" htmlFor="coverageType" required>
                  <select id="coverageType" name="Coverage_Type" value={form.cover} onChange={(event) => selectCover(event.target.value)} required>
                    {coverOptions.map((cover) => <option key={cover.id} value={cover.id}>{cover.label}</option>)}
                  </select>
                </Field>
                <Field label="Class" htmlFor="vehicleClass" required>
                  <select id="vehicleClass" name="Class" value={form.vehicleClass} onChange={(event) => selectClass(event.target.value)} required>
                    {classOptions.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
                  </select>
                </Field>
                {subclassOptions.length > 1 || subclassOptions[0] !== 'Not specified' ? (
                  <Field label="Sub class / vehicle use" htmlFor="subclass" required>
                    <select id="subclass" name="Sub_Class" value={form.subclass} onChange={(event) => selectSubclass(event.target.value)} required>
                      {subclassOptions.map((item) => <option key={item} value={item}>{item}</option>)}
                    </select>
                  </Field>
                ) : <input type="hidden" name="Sub_Class" value={form.subclass} />}
                <Field label="Certificate Type" htmlFor="certificateType" required help="Automatically linked to your Type of Cover and class.">
                  <div className="readonly-input"><input id="certificateType" name="Certificate_Type" value={certificate} readOnly aria-readonly="true" /><Icon name="lock" size={16} /></div>
                </Field>
              </div>

              {(showTonnage || showPassengers) && (
                <div className="capacity-panel">
                  <div className="capacity-title"><Icon name="gauge" size={19} /><div><strong>Vehicle capacity</strong><span>{metric === 'passengers' ? 'Passenger count is used for this class.' : metric === 'tonnage' ? 'Tonnage is used for this class.' : 'Enter the details for your application.'}</span></div></div>
                  <div className="field-grid capacity-grid">
                    {showTonnage && <NumberSpinner id="tonnage" name="Tonnage" label="Tonnage (tons)" value={form.tonnage} onChange={(value) => updateField('tonnage', value)} min={0.5} max={100} step={0.5} required={metric === 'tonnage'} help={metric === 'tonnage' ? 'Required for this vehicle use.' : 'Optional for this cover.'} />}
                    {showPassengers && <NumberSpinner id="passengers" name="No_of_Passengers" label="No. of passengers" value={form.passengers} onChange={(value) => updateField('passengers', value)} min={1} max={100} step={1} required={metric === 'passengers'} help={metric === 'passengers' ? 'Required for this vehicle use.' : 'Optional for this cover.'} />}
                  </div>
                </div>
              )}

              <div className="form-section-title form-section-spaced"><span>03</span><div><h3>Vehicle details</h3><p>Use the details exactly as shown on your log book. They fill in automatically from the log book above.</p></div></div>
              <div className="field-grid">
                <Field label="Vehicle Registration Number" htmlFor="vehicleNumber" required>
                  <input id="vehicleNumber" name="Vehicle_Number" value={form.vehicleNumber} onChange={(event) => updateField('vehicleNumber', event.target.value)} required placeholder="e.g. KDA 123A" />
                </Field>
                <Field label="Chassis Number" htmlFor="chassisNumber" required>
                  <input id="chassisNumber" name="Chassis_Number" value={form.chassisNumber} onChange={(event) => updateField('chassisNumber', event.target.value)} required placeholder="Chassis number" />
                </Field>
                <Field label="Vehicle Make" htmlFor="vehicleMake" required>
                  <select id="vehicleMake" name="Vehicle_Make" value={form.vehicleMake} onChange={(event) => handleMake(event.target.value)} required={form.vehicleMake !== 'Other'}>
                    <option value="">-- Select {isMotorcycle ? 'motorcycle' : 'vehicle'} make --</option>
                    {allMakes.map((make) => <option key={make} value={make}>{make}</option>)}
                    <option value="Other">Other (not listed)</option>
                  </select>
                </Field>
                {form.vehicleMake === 'Other' && (
                  <Field label="Vehicle Make Detail" htmlFor="vehicleMakeOther" required>
                    <input id="vehicleMakeOther" name="Vehicle_Make_Other" value={form.vehicleMakeOther} onChange={(event) => updateField('vehicleMakeOther', event.target.value)} required placeholder="Write the make exactly as shown on the log book" />
                  </Field>
                )}
                <Field label="Vehicle Model" htmlFor="vehicleModel" required>
                  <select id="vehicleModel" name="Vehicle_Model" value={form.vehicleModel} onChange={(event) => handleModel(event.target.value)} required={!!form.vehicleMake && form.vehicleMake !== 'Other' && form.vehicleModel !== 'Other'} disabled={!form.vehicleMake || form.vehicleMake === 'Other'}>
                    <option value="">{!form.vehicleMake ? '-- Select vehicle make first --' : form.vehicleMake === 'Other' ? '-- Not listed --' : `-- Select ${isMotorcycle ? 'motorcycle' : 'vehicle'} model --`}</option>
                    {modelsForMake.map((model) => <option key={model} value={model}>{model}</option>)}
                    <option value="Other">Other (not listed)</option>
                  </select>
                </Field>
                {form.vehicleModel === 'Other' && (
                  <Field label="Vehicle Model Detail" htmlFor="vehicleModelOther" required>
                    <input id="vehicleModelOther" name="Vehicle_Model_Other" value={form.vehicleModelOther} onChange={(event) => updateField('vehicleModelOther', event.target.value)} required placeholder="Write the model exactly as shown on the log book" />
                  </Field>
                )}
                <Field label="Body Type" htmlFor={bodyMode === 'text' ? 'bodyType' : 'bodyTypeSelect'} required>
                  {bodyMode === 'text' ? (
                    <input id="bodyType" name="Body_Type" value={form.bodyType} onChange={(event) => handleBodyType(event.target.value)} required placeholder="Write the body type from your log book" />
                  ) : (
                    <select id="bodyTypeSelect" name="Body_Type" value={form.bodyType} onChange={(event) => handleBodyType(event.target.value)} required={form.bodyType !== 'Other'}>
                      <option value="">-- Select body type --</option>
                      {bodySelectOptions.map((option) => <option key={option} value={option}>{option}</option>)}
                      <option value="Other">Other (not listed)</option>
                    </select>
                  )}
                  <small className="field-help">{bodyMode === 'text' ? 'Write the body type from your log book.' : 'Fills in automatically from the vehicle make and model. Change it only if your log book shows a different body type.'}</small>
                </Field>
                {bodyMode !== 'text' && form.bodyType === 'Other' && (
                  <Field label="Body Type Detail" htmlFor="bodyTypeOther" required>
                    <input id="bodyTypeOther" name="Body_Type_Other" value={form.bodyTypeOther} onChange={(event) => updateField('bodyTypeOther', event.target.value)} required placeholder="e.g. Three-wheeler passenger" />
                  </Field>
                )}
                <Field label="Year of Manufacture" htmlFor="yearOfManufacture" required>
                  <input id="yearOfManufacture" name="Year_of_Manufacture" type="number" min="1950" max={new Date().getFullYear() + 1} value={form.yearOfManufacture} onChange={(event) => updateField('yearOfManufacture', event.target.value)} required placeholder="e.g. 2020" />
                </Field>
                <Field label="Engine Number" htmlFor="engineNumber" required>
                  <input id="engineNumber" name="Engine_Number" value={form.engineNumber} onChange={(event) => updateField('engineNumber', event.target.value)} required placeholder="Engine number" />
                </Field>
                <Field label="Insured KRA PIN" htmlFor="insuredPIN" required>
                  <input id="insuredPIN" name="Insured_PIN" value={form.insuredPIN} onChange={(event) => updateField('insuredPIN', event.target.value)} required placeholder="KRA PIN" />
                </Field>
                <Field label="Sum Insured (Vehicle Value in KES)" htmlFor="sumInsured" required={isComprehensive} help={isComprehensive ? 'Required for Comprehensive cover.' : 'Only required for Comprehensive cover.'}>
                  <input id="sumInsured" name="Sum_Insured" type="number" min="1" step="1000" value={form.sumInsured} onChange={(event) => updateField('sumInsured', event.target.value)} required={isComprehensive} disabled={!isComprehensive} placeholder={isComprehensive ? 'e.g. 1,000,000' : 'Not required for this cover'} />
                </Field>
                <Field label="Provide details" htmlFor="policyStatus" required help="Say if the vehicle has an existing policy or needs a new policy.">
                  <select id="policyStatus" name="Policy_Status" value={form.policyStatus} onChange={(event) => updateField('policyStatus', event.target.value)} required>
                    <option value="">-- Select existing or new policy --</option>
                    <option value="Existing policy">Existing policy</option>
                    <option value="New policy">New policy</option>
                  </select>
                </Field>
                {form.policyStatus === 'Existing policy' && (
                  <Field label="Policy details" htmlFor="policyDetails" required help="Write the current insurer and policy number.">
                    <input id="policyDetails" name="Policy_Details" value={form.policyDetails} onChange={(event) => updateField('policyDetails', event.target.value)} required placeholder="e.g. Current insurer and policy number" />
                  </Field>
                )}
              </div>

              {form.cover === 'privateComp' && (
                <div className="extras-panel">
                  <div className="extras-title"><Icon name="plus" size={18} /><div><strong>Private cover extras</strong><span>Select any extras you need. They are added to every insurer’s final quote total.</span></div></div>
                  <div className="extra-checkboxes private-extra-checkboxes">
                    {rateData.privateExtras.filter((extra) => extra.id !== 'none' && extra.id !== 'bundle').map((extra) => (
                      <label key={extra.id} className={privateExtras.includes(extra.id) ? 'extra-checkbox checked' : 'extra-checkbox'}>
                        <input type="checkbox" name="Private_Extras" value={extra.id} checked={privateExtras.includes(extra.id)} onChange={() => togglePrivateExtra(extra.id)} />
                        <span><strong>{extra.label}</strong><small>+ {formatMoney(extra.price)}</small></span>
                      </label>
                    ))}
                  </div>
                  <small className="extras-help">Optional benefits add to every quote. Select all three to get the bundle price of {formatMoney(rateData.privateExtras.find((extra) => extra.id === 'bundle')?.price || 0)}.</small>
                </div>
              )}
              {form.cover === 'commercialComp' && (
                <div className="extras-panel">
                  <div className="extras-title"><Icon name="plus" size={18} /><div><strong>Commercial cover extras</strong><span>Select any add-ons you need.</span></div></div>
                  <div className="extra-checkboxes">
                    {rateData.commercialExtras.map((extra) => (
                      <label key={extra.id} className={commercialExtras.includes(extra.id) ? 'extra-checkbox checked' : 'extra-checkbox'}>
                        <input type="checkbox" name="Commercial_Extras" value={extra.id} checked={commercialExtras.includes(extra.id)} onChange={() => toggleCommercialExtra(extra.id)} />
                        <span><strong>{extra.label}</strong><small>{formatMoney(extra.price)}</small></span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              <div className="form-section-title form-section-spaced"><span>04</span><div><h3>Cover period & contact</h3><p>TOR is a 30-day cover. Other covers are 365 days.</p></div></div>
              <div className="field-grid">
                <Field label="Start Date" htmlFor="startDate" required>
                  <input id="startDate" name="Start_Date" type="date" value={form.startDate} onChange={(event) => updateField('startDate', event.target.value)} required />
                </Field>
                <Field label="End Date" htmlFor="endDate" required help={form.cover === 'tor' ? 'Calculated for a 30-day TOR cover.' : 'Calculated for a 365-day cover.'}>
                  <input id="endDate" name="End_Date" type="date" value={endDate} readOnly required />
                </Field>
                <Field label="Email Address" htmlFor="email" required>
                  <input id="email" name="Email_Address" type="email" autoComplete="email" value={form.email} onChange={(event) => updateField('email', event.target.value)} required placeholder="you@example.com" />
                </Field>
                <Field label="Phone Number" htmlFor="phoneNumber" required>
                  <input id="phoneNumber" name="Phone_Number" type="tel" autoComplete="tel" value={form.phoneNumber} onChange={(event) => updateField('phoneNumber', event.target.value)} required placeholder="e.g. 0712 345 678" />
                </Field>
              </div>

              <fieldset className="documents-fieldset">
                <legend>Required Documents</legend>
                <p className="doc-hint">Upload each document separately. PDF, JPG, or PNG — up to 5 MB each.</p>
                <div className="document-grid">
                  <FileField id="idCard" name="id_card" label="ID Card" required />
                  <FileField id="kraPinCertificate" name="kra_pin" label="KRA PIN Certificate" required />
                </div>
                <FileField id="vehicleFrontPhoto" name="vehicle_front_photo" label="Front picture of vehicle" help="Optional — a clear photo of the front of the vehicle. PDF, JPG, or PNG, up to 5 MB." />
              </fieldset>

              {status && <div className={`form-status ${status.type}`} role="status" aria-live="polite"><Icon name={status.type === 'success' ? 'check' : 'info'} size={19} /><span>{status.message}</span></div>}
              <div className="form-actions">
                <button className="button button-primary submit-button" type="submit" disabled={submitting || logBookReading}>{submitting ? 'Saving application…' : logBookReading ? 'Reading log book…' : 'Submit Application for Approval'} {!submitting && !logBookReading && <Icon name="arrow" size={18} />}</button>
                <p>Applications are subject to underwriting review. Submitting does not constitute approval.</p>
              </div>
            </form>

            <aside className="results-column">
              <QuoteSummary selectedQuote={selectedQuote} form={form} certificate={certificate} endDate={endDate} onContinue={continueWithQuote} />
              {selectedQuote && <QuotePaymentDetails quote={selectedQuote} form={form} certificate={certificate} endDate={endDate} />}
              <section className="results-panel" id="results">
                <div className="results-panel-heading">
                  <div><span className="eyebrow">Live comparison</span><h2>Choose your insurer</h2></div>
                  <span className="quote-count">{quotes.length} {quotes.length === 1 ? 'quote' : 'quotes'}</span>
                </div>
                <div className="insurer-filter">
                  <label htmlFor="insurerFilter">Filter by insurer</label>
                  <select id="insurerFilter" value={insurerFilter} onChange={(event) => { setInsurerFilter(event.target.value); setSelectedInsurer(''); }}>
                    <option value="all">All insurers</option>
                    {rateData.insurers.map((insurer) => <option key={insurer.id} value={insurer.id}>{insurer.name}</option>)}
                  </select>
                </div>
                {!quoteReady ? (
                  <div className="empty-quotes"><span><Icon name="info" size={25} /></span><h3>Enter the vehicle value</h3><p>Add the sum insured above to see comprehensive cover comparisons.</p></div>
                ) : quotes.length === 0 ? (
                  <div className="empty-quotes"><span><Icon name="search" size={25} /></span><h3>No supplied rate for this selection</h3><p>Try another class, sub class, or insurer filter. You can also contact S. Lakhani for help.</p><a href="tel:+254101490036">Call 0101490036</a></div>
                ) : (
                  <div className="quote-list">
                    {quotes.map((quote) => <QuoteCard key={quote.id} quote={quote} lowest={quote.price === quotes[0].price} selected={selectedInsurer === quote.insurerId} onSelect={selectInsurer} />)}
                  </div>
                )}
                <div className="results-note"><Icon name="info" size={15} /><span>Final estimated premiums in KES. Cover is subject to insurer underwriting and policy terms.</span></div>
              </section>
              <div className="help-card">
                <span className="help-card-icon"><Icon name="message" size={22} /></span>
                <div><strong>Need a hand?</strong><p>Speak to S. Lakhani for cover guidance.</p><a href="tel:+254101490036"><Icon name="phone" size={15} /> 0101490036</a><a href="https://wa.me/254101490036" target="_blank" rel="noreferrer"><Icon name="message" size={15} /> WhatsApp</a></div>
              </div>
            </aside>
          </div>
        </section>

        <section className="insurers-section section-wrap" id="insurers">
          <div className="section-heading heading-row">
            <div><span className="eyebrow">Insurance partners</span><h2>All insurer options, one comparison</h2></div>
            <p>Select an insurer to filter the current quote list.</p>
          </div>
          <div className="insurer-grid">
            {rateData.insurers.map((insurer) => (
              <button type="button" className={`insurer-card ${insurerFilter === insurer.id ? 'insurer-card-active' : ''}`} key={insurer.id} onClick={() => { setInsurerFilter(insurer.id); setSelectedInsurer(''); document.getElementById('results')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}>
                <span className="insurer-logo"><img src={publicAsset(insurer.logo)} alt={`${insurer.name} logo`} /></span>
                <span className="insurer-card-copy"><strong>{insurer.name}</strong><small>{availability[insurer.id].map((cover) => getCoverLabel(cover)).join(' · ') || 'Contact for cover options'}</small></span>
                <Icon name="arrow" size={17} />
              </button>
            ))}
          </div>
        </section>

        <section className="assurance-section section-wrap">
          <div className="assurance-card">
            <div><span className="eyebrow">A clearer way to choose</span><h2>Compare first. Apply with confidence.</h2><p>Your quote summary stays with you while you complete the application. Our team will help confirm the right cover and next steps.</p></div>
            <div className="assurance-steps"><span><b>1</b> Enter vehicle details</span><span><b>2</b> Pick your insurer</span><span><b>3</b> Submit your application</span></div>
            <a className="button button-light" href="https://wa.me/254101490036" target="_blank" rel="noreferrer"><Icon name="message" size={18} /> Chat with S. Lakhani</a>
          </div>
        </section>
      </main>

      <footer className="site-footer" id="contact">
        <div className="footer-inner">
          <div className="footer-brand-column">
            <Brand footer />
            <p>Motor insurance comparison and application support for private and commercial vehicles.</p>
            <div className="footer-contact"><span>Contact</span><strong>S. Lakhani</strong><a href="tel:+254101490036"><Icon name="phone" size={16} /> Tel / WhatsApp: 0101490036</a><a href="https://wa.me/254101490036" target="_blank" rel="noreferrer"><Icon name="message" size={16} /> WhatsApp us</a></div>
          </div>
          <div className="footer-payment-column">
            <span className="eyebrow footer-eyebrow">Payment details</span>
            <h3>Lipa na M-Pesa <span>· Pochi la Biashara</span></h3>
            <div className="payment-card">
              <img src={publicAsset('/assets/pochi-la-biashara.jpg')} alt="Lipa na M-Pesa Pochi la Biashara payment details for S. Lakhani" />
              <div className="payment-text"><span>M-Pesa Pochi la Biashara</span><strong>0721371381</strong><small>Account: S. LAKHANI</small><small>Simple. Transparent. Honest. For You</small></div>
            </div>
          </div>
          <div className="footer-links-column"><span className="eyebrow footer-eyebrow">Quick links</span><a href="#covers">Cover options</a><a href="#quote">Compare quotes</a><a href="#insurers">Insurers</a><a href="#application-details">Application form</a></div>
        </div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} Third Wave Solutions. All rights reserved.</span><span>Estimates are subject to underwriting and policy terms.</span></div>
      </footer>
    </div>
  );
}
