// ===== MOCK FLIGHT DATA =====

const INITIAL_FLIGHTS = [
  {
    id: 'AI302',
    airline: 'Air India',
    from: 'DEL', fromCity: 'New Delhi',
    to: 'BOM', toCity: 'Mumbai',
    dep: '08:30', arr: '10:45',
    gate: 'D12', aircraft: 'Airbus A320',
    status: 'delayed',
    delayMin: 65,
    delayReason: 'Late inbound aircraft from Kolkata',
    progress: 0,
    history: [
      { time: '08:30', event: 'Scheduled departure', sub: 'Original schedule', type: 'done' },
      { time: '09:35', event: 'Revised departure (delayed +1h 5m)', sub: 'Reason: Late inbound aircraft', type: 'current' },
      { time: '11:50', event: 'Revised arrival', sub: 'Updated ETA at BOM', type: 'changed' },
    ]
  },
  {
    id: '6E441',
    airline: 'IndiGo',
    from: 'BLR', fromCity: 'Bengaluru',
    to: 'HYD', toCity: 'Hyderabad',
    dep: '09:10', arr: '10:20',
    gate: 'B3', aircraft: 'Airbus A321neo',
    status: 'boarding',
    delayMin: 0,
    delayReason: '',
    progress: 5,
    history: [
      { time: '09:10', event: 'Scheduled departure', sub: 'On time', type: 'done' },
      { time: '09:10', event: 'Boarding commenced', sub: 'Gate B3 open', type: 'current' },
      { time: '10:20', event: 'Estimated arrival at HYD', sub: 'Runway 09L', type: 'pending' },
    ]
  },
  {
    id: 'UK955',
    airline: 'Vistara',
    from: 'CCU', fromCity: 'Kolkata',
    to: 'DEL', toCity: 'New Delhi',
    dep: '07:55', arr: '10:30',
    gate: 'A7', aircraft: 'Boeing 787-9',
    status: 'ontime',
    delayMin: 0,
    delayReason: '',
    progress: 58,
    history: [
      { time: '07:55', event: 'Departed on time', sub: 'Runway 19R, CCU', type: 'done' },
      { time: '09:05', event: 'Cruising altitude reached', sub: '37,000 ft — 580 km/h', type: 'done' },
      { time: '10:30', event: 'ETA New Delhi', sub: 'Terminal 3, Gate A7', type: 'pending' },
    ]
  },
  {
    id: 'SG456',
    airline: 'SpiceJet',
    from: 'MAA', fromCity: 'Chennai',
    to: 'PNQ', toCity: 'Pune',
    dep: '11:00', arr: '12:55',
    gate: 'C9', aircraft: 'Boeing 737 MAX',
    status: 'ontime',
    delayMin: 0,
    delayReason: '',
    progress: 0,
    history: [
      { time: '11:00', event: 'Scheduled departure', sub: 'On time — MAA Terminal 1', type: 'pending' },
      { time: '12:55', event: 'Estimated arrival', sub: 'PNQ, Gate C9', type: 'pending' },
    ]
  }
];

const FLIGHT_POOL = [
  {
    id: 'IX251',
    airline: 'Air Asia India',
    from: 'GOI', fromCity: 'Goa',
    to: 'DEL', toCity: 'New Delhi',
    dep: '13:15', arr: '16:00',
    gate: 'E2', aircraft: 'Airbus A320',
    status: 'ontime',
    delayMin: 0, delayReason: '', progress: 0,
    history: [
      { time: '13:15', event: 'Scheduled departure', sub: 'Goa International Airport', type: 'pending' },
      { time: '16:00', event: 'Estimated arrival', sub: 'DEL Terminal 2', type: 'pending' },
    ]
  },
  {
    id: 'I5304',
    airline: 'Air Asia',
    from: 'AMD', fromCity: 'Ahmedabad',
    to: 'BLR', toCity: 'Bengaluru',
    dep: '14:30', arr: '16:20',
    gate: 'F11', aircraft: 'Airbus A320neo',
    status: 'delayed',
    delayMin: 40, delayReason: 'ATC slot restriction — congestion at BLR', progress: 0,
    history: [
      { time: '14:30', event: 'Scheduled departure', sub: 'Original schedule', type: 'done' },
      { time: '15:10', event: 'Revised departure (+40m)', sub: 'ATC slot restriction', type: 'current' },
      { time: '17:00', event: 'Revised ETA Bengaluru', sub: 'Updated arrival window', type: 'changed' },
    ]
  },
  {
    id: 'G8801',
    airline: 'Go First',
    from: 'BOM', fromCity: 'Mumbai',
    to: 'JAI', toCity: 'Jaipur',
    dep: '15:45', arr: '17:00',
    gate: 'G4', aircraft: 'Airbus A320',
    status: 'ontime',
    delayMin: 0, delayReason: '', progress: 0,
    history: [
      { time: '15:45', event: 'Scheduled departure', sub: 'BOM Terminal 1', type: 'pending' },
      { time: '17:00', event: 'Estimated arrival', sub: 'Jaipur International Airport', type: 'pending' },
    ]
  }
];

// Update scripts — fires on a timed interval
const UPDATE_SCRIPTS = [
  (flights) => {
    const f = flights.find(f => f.id === 'AI302');
    if (!f || f.delayMin !== 65) return null;
    f.delayMin = 80;
    f.delayReason = 'Crew scheduling change — replacement crew en route';
    f.history.push({ time: '09:50', event: 'Delay extended (+1h 20m)', sub: 'Crew scheduling change', type: 'changed' });
    return { id: 'AI302', type: 'warning', title: 'Delay increased', body: 'AI302 now delayed by 1h 20m. New departure: 09:50. Reason: Crew scheduling.' };
  },
  (flights) => {
    const f = flights.find(f => f.id === '6E441');
    if (!f || f.status === 'ontime' && f.progress > 5) return null;
    f.status = 'ontime';
    f.progress = 28;
    f.history[1].type = 'done';
    f.history.push({ time: '09:18', event: 'Departed BLR on time', sub: 'Currently cruising at 32,000 ft', type: 'current' });
    return { id: '6E441', type: 'success', title: 'Departed', body: '6E441 has departed Bengaluru. En route to Hyderabad. ETA 10:20.' };
  },
  (flights) => {
    const f = flights.find(f => f.id === 'UK955');
    if (!f || f.status === 'landed') return null;
    f.progress = Math.min(f.progress + 25, 100);
    if (f.progress >= 100) {
      f.status = 'landed';
      f.history[2].type = 'done';
      f.history.push({ time: '10:27', event: 'Landed at DEL', sub: 'On time — Terminal 3', type: 'done' });
      return { id: 'UK955', type: 'landed', title: 'Landed', body: 'UK955 landed at New Delhi (DEL). Arrived 3 minutes early.' };
    }
    return { id: 'UK955', type: 'info', title: 'In-flight update', body: `UK955 is ${f.progress}% through its journey. Estimated arrival: 10:30.` };
  },
  (flights) => {
    const f = flights.find(f => f.id === 'SG456');
    if (!f || f.status !== 'ontime') return null;
    f.status = 'boarding';
    f.history[0].type = 'done';
    f.history.splice(1, 0, { time: '10:40', event: 'Boarding started', sub: 'Gate C9 now open — priority boarding', type: 'current' });
    return { id: 'SG456', type: 'info', title: 'Now boarding', body: 'SG456 is now boarding at Gate C9. Scheduled departure at 11:00.' };
  },
  (flights) => {
    const f = flights.find(f => f.id === '6E441');
    if (!f || f.status === 'landed') return null;
    f.progress = 82;
    return { id: '6E441', type: 'info', title: 'Approaching HYD', body: '6E441 is 82% through its route. Expect landing in approx. 12 minutes.' };
  },
  (flights) => {
    const f = flights.find(f => f.id === '6E441');
    if (!f || f.status === 'landed') return null;
    f.status = 'landed';
    f.progress = 100;
    f.history.push({ time: '10:22', event: 'Landed at Hyderabad', sub: 'On time — 2 min early', type: 'done' });
    return { id: '6E441', type: 'landed', title: 'Landed', body: '6E441 has landed at Hyderabad (HYD). Arrived 2 minutes ahead of schedule.' };
  },
  (flights) => {
    const f = flights.find(f => f.id === 'SG456');
    if (!f || f.status !== 'boarding') return null;
    f.status = 'ontime';
    f.progress = 12;
    f.history.push({ time: '11:02', event: 'Departed Chennai', sub: 'Slight 2-min delay at gate', type: 'done' });
    return { id: 'SG456', type: 'success', title: 'Departed', body: 'SG456 has departed Chennai. En route to Pune. ETA 12:55.' };
  }
];
