'use client';
import React, { useMemo, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Check, DollarSign, Home, MapPin, Search as SearchIcon, TrendingUp, X } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

type Listing = {
  id: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  price: number;
  beds: number;
  baths: number;
  sqft: number;
  lotSqft?: number;
  yearBuilt?: number;
  hoa?: number;
  propertyTaxAnnual?: number;
  insuranceAnnual?: number;
  description?: string;
  img?: string;
  daysOnMarket?: number;
  rentEstimate?: number;
  neighborhood?: string;
  priceHistory?: { date: string; price: number }[];
  comps?: Comp[];
};

type Comp = {
  id: string;
  address: string;
  beds: number;
  baths: number;
  sqft: number;
  soldPrice: number;
  soldDate: string;
  distanceMi: number;
};

const MOCK_LISTINGS: Listing[] = [
  {
    id: 'JCNJ-001',
    address: '123 Grove St',
    city: 'Jersey City',
    state: 'NJ',
    zip: '07302',
    price: 849000,
    beds: 3,
    baths: 2,
    sqft: 1450,
    lotSqft: 900,
    yearBuilt: 1990,
    hoa: 0,
    propertyTaxAnnual: 13200,
    insuranceAnnual: 1800,
    description: 'Bright 3BR near PATH. Light cosmetic updates could push rents higher. Close to schools and retail.',
    img: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?q=80&w=1200&auto=format&fit=crop',
    daysOnMarket: 14,
    rentEstimate: 4700,
    neighborhood: 'Downtown',
    priceHistory: [
      { date: '2024-08-01', price: 820000 },
      { date: '2025-02-01', price: 830000 },
      { date: '2025-06-01', price: 849000 },
    ],
    comps: [
      { id: 'comp-1', address: '145 Bay St', beds: 3, baths: 2, sqft: 1500, soldPrice: 875000, soldDate: '2025-06-15', distanceMi: 0.4 },
      { id: 'comp-2', address: '88 Morgan St', beds: 2, baths: 2, sqft: 1200, soldPrice: 815000, soldDate: '2025-05-28', distanceMi: 0.6 },
      { id: 'comp-3', address: '201 Marin Blvd', beds: 3, baths: 2, sqft: 1420, soldPrice: 860000, soldDate: '2025-07-07', distanceMi: 0.5 },
    ],
  },
  {
    id: 'DAL-002',
    address: '4321 Henderson Ave',
    city: 'Dallas',
    state: 'TX',
    zip: '75206',
    price: 515000,
    beds: 4,
    baths: 3,
    sqft: 1850,
    lotSqft: 4800,
    yearBuilt: 1985,
    hoa: 25 * 12,
    propertyTaxAnnual: 9800,
    insuranceAnnual: 1600,
    description: 'Solid 4/3 with ADU potential. Needs kitchen + bath refresh. Strong rental demand near schools.',
    img: 'https://images.unsplash.com/photo-1523217582562-09d0def993a6?q=80&w=1200&auto=format&fit=crop',
    daysOnMarket: 7,
    rentEstimate: 3200,
    neighborhood: 'Lower Greenville',
    priceHistory: [
      { date: '2024-08-01', price: 489000 },
      { date: '2025-01-01', price: 505000 },
      { date: '2025-07-01', price: 515000 },
    ],
    comps: [
      { id: 'comp-1', address: '1000 Greenville Ave', beds: 3, baths: 2, sqft: 1650, soldPrice: 510000, soldDate: '2025-06-01', distanceMi: 0.8 },
      { id: 'comp-2', address: '77 Belmont Ave', beds: 4, baths: 3, sqft: 1950, soldPrice: 540000, soldDate: '2025-05-12', distanceMi: 0.9 },
    ],
  },
];

function currency(n?: number) {
  if (n === undefined || Number.isNaN(n)) return '-';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
}
function monthlyPI(principal: number, annualRatePct: number, termYears: number) {
  const r = annualRatePct / 100 / 12;
  const n = termYears * 12;
  if (r === 0) return principal / n;
  return (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
}
function pct(n?: number) {
  if (n === undefined || Number.isNaN(n)) return '-';
  return `${(n * 100).toFixed(1)}%`;
}

const VITE_DATA_MODE = process.env.NEXT_PUBLIC_VITE_DATA_MODE ?? 'mock';

async function searchRapidApi(query: string) {
  const res = await fetch(`/api/search?location=${encodeURIComponent(query)}`);
  if (!res.ok) throw new Error('Search failed');
  const data = await res.json();
  const items = (data?.results ?? data?.data ?? []).slice(0, 30);
  const mapped: Listing[] = items.map((it: any, i: number) => ({
    id: it.zpid?.toString?.() ?? it.id ?? `rapid-${i}`,
    address: it.address?.streetAddress ?? it.address ?? '',
    city: it.address?.city ?? it.city ?? '',
    state: it.address?.state ?? it.state ?? '',
    zip: it.address?.zipcode ?? it.zipcode ?? it.zip ?? '',
    price: it.price ?? it.unformattedPrice ?? 0,
    beds: it.bedrooms ?? it.beds ?? 0,
    baths: it.bathrooms ?? it.baths ?? 0,
    sqft: it.livingArea ?? it.area ?? it.sqft ?? 0,
    lotSqft: it.lotArea ?? it.lotAreaValue ?? undefined,
    yearBuilt: it.yearBuilt ?? undefined,
    hoa: it.hoaFee ?? it.hoa ?? undefined,
    propertyTaxAnnual: it.taxAnnualAmount ?? undefined,
    insuranceAnnual: undefined,
    description: it.hdpData?.homeInfo?.description ?? it.description ?? '',
    img: it.imgSrc ?? it.photos?.[0]?.url ?? undefined,
    daysOnMarket: it.daysOnZillow ?? it.dom ?? undefined,
    rentEstimate: it.rentZestimate ?? undefined,
    neighborhood: it.neighborhood?.name ?? undefined,
    priceHistory: [],
    comps: [],
  }));
  return mapped;
}

const DataProvider = {
  async search(query: string): Promise<Listing[]> {
    if (VITE_DATA_MODE === 'rapidapi') return searchRapidApi(query);
    const q = query.toLowerCase();
    return MOCK_LISTINGS.filter(
      (l) =>
        l.address.toLowerCase().includes(q) ||
        l.city.toLowerCase().includes(q) ||
        l.state.toLowerCase().includes(q) ||
        l.zip.includes(q)
    );
  },
  async byId(id: string): Promise<Listing | undefined> {
    if (VITE_DATA_MODE === 'mock') return MOCK_LISTINGS.find((l) => l.id === id);
    return undefined;
  },
};

function Metric({ label, value, hint }: { label: string; value: React.ReactNode; hint?: string }) {
  return (
    <div className="flex flex-col p-3 rounded-xl bg-muted/40 border border-border min-w-[140px]">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-lg font-semibold">{value}</span>
      {hint && <span className="text-[11px] text-muted-foreground mt-1">{hint}</span>}
    </div>
  );
}

function ListingCard({ l, onOpen }: { l: Listing; onOpen: (id: string) => void }) {
  const pricePerSqft = l.sqft ? l.price / l.sqft : undefined;
  return (
    <div className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer rounded-2xl border" onClick={() => onOpen(l.id)}>
      <div className="h-40 w-full bg-gray-100">
        {l.img ? (
          <img src={l.img} alt={l.address} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full grid place-items-center text-muted-foreground">
            <Home className="h-8 w-8" />
          </div>
        )}
      </div>
      <div className="p-4 space-y-2">
        <div className="flex items-center justify-between">
          <div className="font-semibold text-lg">{currency(l.price)}</div>
          <Badge variant="secondary">{l.daysOnMarket ?? '-'} DOM</Badge>
        </div>
        <div className="text-sm text-muted-foreground flex items-center gap-1">
          <MapPin className="h-4 w-4" /> {l.address}, {l.city}, {l.state} {l.zip}
        </div>
        <div className="text-sm text-muted-foreground">
          {l.beds} bd • {l.baths} ba • {l.sqft.toLocaleString()} sqft
          {pricePerSqft ? <span className="ml-2">• {currency(pricePerSqft)}/sqft</span> : null}
        </div>
      </div>
    </div>
  );
}

function Details({ listing, open, onClose }: { listing?: Listing; open: boolean; onClose: () => void }) {
  const [dpPct, setDpPct] = useState(20);
  const [rate, setRate] = useState(6.5);
  const [term, setTerm] = useState(30);
  const [vacancyPct, setVacancyPct] = useState(5);
  const [maintPct, setMaintPct] = useState(8);
  const [pmPct, setPmPct] = useState(8);

  const fin = useMemo(() => {
    if (!listing) return null;
    const price = listing.price;
    const down = (dpPct / 100) * price;
    const loanAmount = Math.max(price - down, 0);
    const pi = monthlyPI(loanAmount, rate, term);

    const hoa = listing.hoa ?? 0;
    const tax = listing.propertyTaxAnnual ?? 0;
    const ins = listing.insuranceAnnual ?? 0;

    const rent = listing.rentEstimate ?? 0;
    const vacancy = (vacancyPct / 100) * (rent * 12);
    const maintenance = (maintPct / 100) * (rent * 12);
    const pm = (pmPct / 100) * (rent * 12);

    const operating = hoa + tax + ins + vacancy + maintenance + pm;
    const noi = rent * 12 - operating;
    const annualPI = pi * 12;
    const capRate = noi / price;
    const dscr = annualPI > 0 ? noi / annualPI : undefined;
    const cashFlowMonthly = (noi - annualPI) / 12;
    const coc = down > 0 ? (cashFlowMonthly * 12) / down : undefined;
    const pricePerSqft = listing.sqft ? listing.price / listing.sqft : undefined;

    const compsAvgPsf = listing.comps && listing.comps.length
      ? listing.comps.reduce((sum, c) => sum + c.soldPrice / c.sqft, 0) / listing.comps.length
      : undefined;
    const arv = compsAvgPsf && listing.sqft ? compsAvgPsf * listing.sqft : undefined;
    const equityUpside = arv ? arv - price : undefined;

    return { price, down, loanAmount, pi, hoa, tax, ins, rent, vacancy, maintenance, pm, operating, noi, annualPI, capRate, dscr, cashFlowMonthly, coc, pricePerSqft, arv, equityUpside };
  }, [listing, dpPct, rate, term, vacancyPct, maintPct, pmPct]);

  if (!listing) return null;

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full sm:max-w-3xl overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-start justify-between w-full">
            <span>
              {listing.address}, {listing.city}, {listing.state} {listing.zip}
            </span>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-5 w-5" />
            </Button>
          </SheetTitle>
        </SheetHeader>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl overflow-hidden bg-gray-100">
            {listing.img ? (
              <img src={listing.img} alt={listing.address} className="w-full h-64 object-cover" />
            ) : (
              <div className="w-full h-64 grid place-items-center text-muted-foreground">
                <Home className="h-8 w-8" />
              </div>
            )}
          </div>
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2 items-center">
              <Badge><Home className="h-3.5 w-3.5 mr-1" />{listing.beds} bd</Badge>
              <Badge variant="secondary">{listing.baths} ba</Badge>
              <Badge variant="outline">{listing.sqft.toLocaleString()} sqft</Badge>
              {listing.yearBuilt && <Badge variant="secondary">Built {listing.yearBuilt}</Badge>}
              {listing.daysOnMarket !== undefined && (
                <Badge variant="outline">{listing.daysOnMarket} days on market</Badge>
              )}
            </div>
            <div className="text-3xl font-bold">{currency(listing.price)}</div>
            <p className="text-sm text-muted-foreground leading-relaxed">{listing.description}</p>

            <div className="grid grid-cols-2 gap-2">
              <Metric label="Rent Est." value={currency(listing.rentEstimate)} />
              <Metric label="$ / sqft" value={currency(fin?.pricePerSqft)} />
              <Metric label="Property Tax (yr)" value={currency(listing.propertyTaxAnnual)} />
              <Metric label="Insurance (yr)" value={currency(listing.insuranceAnnual)} />
            </div>
          </div>
        </div>

        <div className="mt-6 p-4 rounded-2xl border">
          <h3 className="font-semibold mb-4 flex items-center gap-2"><DollarSign className="h-4 w-4"/> Financing Assumptions</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <Control label={`Down Payment ${dpPct}%`} value={`${dpPct}%`}>
              <Slider value={[dpPct]} onValueChange={(v) => setDpPct(v[0])} min={0} max={50} step={1} />
            </Control>
            <Control label={`Interest Rate ${rate}%`} value={`${rate}%`}>
              <Slider value={[rate]} onValueChange={(v) => setRate(v[0])} min={0} max={12} step={0.125} />
            </Control>
            <Control label={`Term ${term} yrs`} value={`${term} yrs`}>
              <Slider value={[term]} onValueChange={(v) => setTerm(v[0])} min={10} max={40} step={1} />
            </Control>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-6">
            <Control label={`Vacancy ${vacancyPct}%`} value={`${vacancyPct}%`}>
              <Slider value={[vacancyPct]} onValueChange={(v) => setVacancyPct(v[0])} min={0} max={15} step={1} />
            </Control>
            <Control label={`Maintenance ${maintPct}%`} value={`${maintPct}%`}>
              <Slider value={[maintPct]} onValueChange={(v) => setMaintPct(v[0])} min={0} max={20} step={1} />
            </Control>
            <Control label={`Property Mgmt ${pmPct}%`} value={`${pmPct}%`}>
              <Slider value={[pmPct]} onValueChange={(v) => setPmPct(v[0])} min={0} max={15} step={1} />
            </Control>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
            <Metric label="Monthly P&I" value={currency(fin?.pi)} />
            <Metric label="NOI (yr)" value={currency(fin?.noi)} />
            <Metric label="Cap Rate" value={pct(fin?.capRate)} />
            <Metric label="DSCR" value={fin?.dscr?.toFixed(2) ?? '-'} />
            <Metric label="Cash Flow / mo" value={currency(fin?.cashFlowMonthly)} />
            <Metric label="CoC Return" value={pct(fin?.coc)} />
            <Metric label="ARV (est)" value={currency(fin?.arv)} />
            <Metric label="Upside vs Price" value={currency(fin?.equityUpside)} />
          </div>
        </div>

        <Tabs defaultValue="overview" className="mt-6">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="financials">Financials</TabsTrigger>
            <TabsTrigger value="comps">Comps</TabsTrigger>
            <TabsTrigger value="trend">Trends</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="rounded-2xl border">
              <div className="p-4 grid grid-cols-2 md:grid-cols-4 gap-3">
                <Metric label="Beds" value={listing.beds} />
                <Metric label="Baths" value={listing.baths} />
                <Metric label="Sqft" value={listing.sqft.toLocaleString()} />
                <Metric label="Lot Sqft" value={listing.lotSqft?.toLocaleString() ?? '-'} />
                <Metric label="Year Built" value={listing.yearBuilt ?? '-'} />
                <Metric label="HOA (yr)" value={currency(listing.hoa)} />
                <Metric label="Neighborhood" value={listing.neighborhood ?? '-'} />
                <Metric label="Days on Market" value={listing.daysOnMarket ?? '-'} />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="financials" className="space-y-4">
            <div className="rounded-2xl border">
              <div className="p-4 space-y-3">
                <h4 className="font-semibold">Annual Operating Breakdown</h4>
                <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                  <Metric label="Rent (yr)" value={currency((listing.rentEstimate ?? 0) * 12)} />
                  <Metric label="Vacancy" value={currency((vacancyPct / 100) * (listing.rentEstimate ?? 0) * 12)} />
                  <Metric label="Maintenance" value={currency((maintPct / 100) * (listing.rentEstimate ?? 0) * 12)} />
                  <Metric label="Mgmt" value={currency((pmPct / 100) * (listing.rentEstimate ?? 0) * 12)} />
                  <Metric label="Taxes" value={currency(listing.propertyTaxAnnual)} />
                  <Metric label="Insurance" value={currency(listing.insuranceAnnual)} />
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <Metric label="Operating (yr)" value={currency(fin?.operating)} />
                  <Metric label="NOI (yr)" value={currency(fin?.noi)} />
                  <Metric label="Debt Service (yr)" value={currency(fin?.annualPI)} />
                  <Metric label="Cash Flow (yr)" value={currency((fin?.cashFlowMonthly ?? 0) * 12)} />
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="comps" className="space-y-3">
            {listing.comps && listing.comps.length ? (
              <div className="grid gap-2">
                {listing.comps.map((c) => (
                  <div key={c.id} className="p-3 rounded-xl border flex items-center justify-between">
                    <div>
                      <div className="font-medium">{c.address}</div>
                      <div className="text-sm text-muted-foreground">
                        {c.beds} bd • {c.baths} ba • {c.sqft.toLocaleString()} sqft • {c.distanceMi.toFixed(1)} mi away
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">{currency(c.soldPrice)}</div>
                      <div className="text-xs text-muted-foreground">Sold {new Date(c.soldDate).toLocaleDateString()}</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-sm text-muted-foreground">No comps available.</div>
            )}
          </TabsContent>

          <TabsContent value="trend" className="space-y-3">
            <div className="rounded-2xl border">
              <div className="p-4">
                <h4 className="font-semibold mb-2 flex items-center gap-2"><TrendingUp className="h-4 w-4"/> Price History</h4>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={listing.priceHistory ?? []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" tickFormatter={(d) => new Date(d).toLocaleDateString()} />
                      <YAxis tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} />
                      <Tooltip formatter={(v: number) => currency(v)} labelFormatter={(l) => new Date(l).toLocaleDateString()} />
                      <Line type="monotone" dataKey="price" strokeWidth={2} dot />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </SheetContent>
    </Sheet>
  );
}

function Control({ label, value, children }: { label: string; value?: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium">{label}</span>
        {value && <span className="text-xs text-muted-foreground">{value}</span>}
      </div>
      {children}
    </div>
  );
}

export default function App() {
  const [q, setQ] = useState('');
  const [results, setResults] = useState<Listing[]>(MOCK_LISTINGS);
  const [openId, setOpenId] = useState<string | null>(null);
  const openListing = results.find((r) => r.id === openId);

  async function handleSearch(e?: React.FormEvent) {
    e?.preventDefault();
    const data = await DataProvider.search(q);
    setResults(data);
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-20 backdrop-blur bg-white/80 border-b">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
          <div className="h-9 w-9 rounded-2xl grid place-items-center bg-primary/10">
            <Home className="h-5 w-5" />
          </div>
          <div className="font-semibold">Investor Finder</div>
          <Badge variant="secondary" className="ml-2">MVP</Badge>

          <form onSubmit={handleSearch} className="ml-auto flex items-center gap-2 w-full sm:w-auto">
            <div className="relative w-full sm:w-[420px]">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                className="pl-9"
                placeholder="Search city, state, ZIP, or address (e.g., Jersey City or 07302)"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
            <Button type="submit">Search</Button>
          </form>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex flex-wrap gap-2 mb-4">
          <Badge className="cursor-pointer" onClick={() => setQ('Jersey City')}>Jersey City</Badge>
          <Badge className="cursor-pointer" onClick={() => setQ('Dallas')}>Dallas</Badge>
          <Badge className="cursor-pointer" onClick={() => setQ('07302')}>07302</Badge>
          <Badge className="cursor-pointer" onClick={() => setQ('75206')}>75206</Badge>
          <Button variant="ghost" size="sm" onClick={() => setQ('')}>Clear</Button>
        </div>

        {results.length ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {results.map((l) => (
              <ListingCard key={l.id} l={l} onOpen={(id) => setOpenId(id)} />
            ))}
          </div>
        ) : (
          <EmptyState onSample={() => setResults(MOCK_LISTINGS)} />
        )}
      </main>

      <Details listing={openListing} open={!!openId} onClose={() => setOpenId(null)} />

      <footer className="max-w-6xl mx-auto px-4 py-10 text-xs text-muted-foreground">
        <div className="flex flex-wrap items-center gap-2">
          <Check className="h-3.5 w-3.5" />
          This demo uses mock data by default. Set env var NEXT_PUBLIC_VITE_DATA_MODE=rapidapi and add your key in Vercel to fetch live data.
          Metrics included: Cap Rate, DSCR, CoC, NOI, ARV (est), P&I, Cash Flow, $/sqft, DOM, taxes, insurance, HOA, rent, comps.
        </div>
      </footer>
    </div>
  );
}

function EmptyState({ onSample }: { onSample: () => void }) {
  return (
    <div className="border rounded-2xl p-8 grid place-items-center text-center">
      <div className="max-w-md space-y-3">
        <div className="h-12 w-12 mx-auto rounded-2xl grid place-items-center bg-muted">
          <MapPin className="h-6 w-6" />
        </div>
        <h3 className="text-lg font-semibold">Search for a U.S. city, ZIP, or address</h3>
        <p className="text-sm text-muted-foreground">
          Type in the search bar above. Click a result to see investor-grade metrics, comps, and trends.
        </p>
        <div className="flex items-center justify-center gap-2">
          <Button onClick={onSample} variant="secondary">Load Sample Listings</Button>
        </div>
      </div>
    </div>
  );
}
