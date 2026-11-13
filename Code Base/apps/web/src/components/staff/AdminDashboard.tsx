import React, { useState, useEffect, useMemo } from 'react';
import { 
  Download, 
  ChevronDown, 
  Clock, 
  Users, 
  CheckCircle2, 
  ListOrdered, 
  Hourglass, 
  AlertTriangle, 
  ShieldAlert, 
  MapPin, 
  Activity, 
  RefreshCw, 
  Zap, 
  ArrowUpRight, 
  CreditCard, 
  Flame, 
  Stethoscope, 
  HeartPulse, 
  TrendingUp, 
  Building2, 
  Hospital, 
  SlidersHorizontal, 
  Layers, 
  Radio, 
  Check, 
  ExternalLink,
  FileText,
  ShieldCheck
} from 'lucide-react';
import { 
  apiGetAdminFootfall, 
  apiGetOutbreakAlerts, 
  apiSimulateOutbreak, 
  apiResetOutbreak, 
  apiDownloadAnonymizedCsv,
  AdminFootfallResponse,
  OutbreakSurveillanceResponse
} from '../../lib/apiClient';

interface FacilityOption {
  id: string;
  name: string;
  fullName: string;
  district: string;
  type: 'DHH' | 'MCH' | 'STATEWIDE' | 'CAPITAL';
  beds: number;
  badge: string;
}

const FACILITY_OPTIONS: FacilityOption[] = [
  {
    id: 'kendrapara',
    name: 'Kendrapara DHH (District Headquarter Hospital)',
    fullName: 'Kendrapara District Headquarter Hospital',
    district: 'Kendrapara',
    type: 'DHH',
    beds: 350,
    badge: 'Live Kendrapara DHH',
  },
  {
    id: 'all',
    name: 'All Odisha (Statewide Surveillance)',
    fullName: 'Statewide Health Surveillance & OPD Grid (30 Districts)',
    district: 'All Odisha',
    type: 'STATEWIDE',
    beds: 18450,
    badge: 'Statewide Grid Active',
  },
  {
    id: 'cuttack',
    name: 'Cuttack SCB Medical College',
    fullName: 'SCB Medical College & Hospital, Cuttack',
    district: 'Cuttack',
    type: 'MCH',
    beds: 2100,
    badge: 'Live Cuttack SCB MCH',
  },
  {
    id: 'khordha',
    name: 'Khordha Capital Hospital',
    fullName: 'Capital Hospital, Bhubaneswar, Khordha',
    district: 'Khordha',
    type: 'CAPITAL',
    beds: 750,
    badge: 'Live Capital Hospital',
  },
  {
    id: 'ganjam',
    name: 'Ganjam MKCG MCH',
    fullName: 'MKCG Medical College & Hospital, Berhampur',
    district: 'Ganjam',
    type: 'MCH',
    beds: 1250,
    badge: 'Live Ganjam MKCG',
  },
  {
    id: 'sambalpur',
    name: 'Sambalpur VIMSAR',
    fullName: 'Veer Surendra Sai Institute of Medical Sciences (VIMSAR), Burla',
    district: 'Sambalpur',
    type: 'MCH',
    beds: 1050,
    badge: 'Live Sambalpur VIMSAR',
  },
  {
    id: 'balasore',
    name: 'Balasore Fakir Mohan MCH',
    fullName: 'Fakir Mohan Medical College & Hospital, Balasore',
    district: 'Balasore',
    type: 'MCH',
    beds: 650,
    badge: 'Live Balasore FMMCH',
  },
  {
    id: 'puri',
    name: 'Puri District Hospital',
    fullName: 'District Headquarter Hospital, Puri',
    district: 'Puri',
    type: 'DHH',
    beds: 450,
    badge: 'Live Puri DHH',
  },
];

// District origin inflow profiles
const DISTRICT_INFLOWS: Record<string, Array<{ district: string; count: number; percentage: number; isPrimary?: boolean }>> = {
  kendrapara: [
    { district: 'Kendrapara', count: 86, percentage: 68, isPrimary: true },
    { district: 'Cuttack', count: 15, percentage: 12 },
    { district: 'Jajpur', count: 10, percentage: 8 },
    { district: 'Jagatsinghpur', count: 6, percentage: 5 },
    { district: 'Khordha', count: 4, percentage: 3 },
    { district: 'Bhadrak', count: 3, percentage: 2 },
    { district: 'Balasore', count: 1, percentage: 1 },
    { district: 'Others (Mayurbhanj / Dhenkanal)', count: 1, percentage: 1 },
  ],
  all: [
    { district: 'Coastal Central (Khordha, Cuttack, Puri, Kendrapara)', count: 562, percentage: 38, isPrimary: true },
    { district: 'Northern Odisha (Mayurbhanj, Balasore, Keonjhar)', count: 325, percentage: 22 },
    { district: 'Western Odisha (Sambalpur, Bargarh, Sundargarh)', count: 310, percentage: 21 },
    { district: 'Southern Odisha (Ganjam, Gajapati, Koraput)', count: 283, percentage: 19 },
  ],
  cuttack: [
    { district: 'Cuttack', count: 214, percentage: 52, isPrimary: true },
    { district: 'Kendrapara', count: 58, percentage: 14 },
    { district: 'Jajpur', count: 45, percentage: 11 },
    { district: 'Jagatsinghpur', count: 37, percentage: 9 },
    { district: 'Dhenkanal', count: 29, percentage: 7 },
    { district: 'Khordha', count: 16, percentage: 4 },
    { district: 'Others', count: 13, percentage: 3 },
  ],
  khordha: [
    { district: 'Khordha (Bhubaneswar Urban & Rural)', count: 205, percentage: 64, isPrimary: true },
    { district: 'Puri', count: 45, percentage: 14 },
    { district: 'Cuttack', count: 32, percentage: 10 },
    { district: 'Nayagarh', count: 19, percentage: 6 },
    { district: 'Ganjam', count: 13, percentage: 4 },
    { district: 'Others', count: 6, percentage: 2 },
  ],
  ganjam: [
    { district: 'Ganjam (Berhampur & Blocks)', count: 200, percentage: 70, isPrimary: true },
    { district: 'Gajapati', count: 40, percentage: 14 },
    { district: 'Kandhamal', count: 23, percentage: 8 },
    { district: 'Rayagada', count: 14, percentage: 5 },
    { district: 'Others', count: 8, percentage: 3 },
  ],
  sambalpur: [
    { district: 'Sambalpur', count: 151, percentage: 58, isPrimary: true },
    { district: 'Bargarh', count: 42, percentage: 16 },
    { district: 'Jharsuguda', count: 31, percentage: 12 },
    { district: 'Deogarh', count: 21, percentage: 8 },
    { district: 'Subarnapur & Sonepur', count: 15, percentage: 6 },
  ],
  balasore: [
    { district: 'Balasore', count: 136, percentage: 70, isPrimary: true },
    { district: 'Bhadrak', count: 29, percentage: 15 },
    { district: 'Mayurbhanj', count: 20, percentage: 10 },
    { district: 'Others', count: 10, percentage: 5 },
  ],
  puri: [
    { district: 'Puri', count: 122, percentage: 72, isPrimary: true },
    { district: 'Khordha', count: 26, percentage: 15 },
    { district: 'Ganjam', count: 14, percentage: 8 },
    { district: 'Others', count: 8, percentage: 5 },
  ],
};

// District Surveillance Profiles for non-Kendrapara selections
interface DistrictBlockWatch {
  block_name: string;
  pin_code: string;
  status: 'NORMAL' | 'WARNING' | 'CRITICAL';
  total_cases: number;
  phc_count: number;
  active_syndrome?: string;
}

const DISTRICT_BLOCK_PROFILES: Record<string, { blocks: DistrictBlockWatch[]; advisory?: string; alertTitle?: string }> = {
  cuttack: {
    alertTitle: 'Vector-Borne Disease Sentinel Watch (IDSP Cuttack)',
    advisory: 'Salepur block reporting 8 Dengue NS1 confirmed cases. Rapid fever surveillance & Malathion fogging active.',
    blocks: [
      { block_name: 'Cuttack Sadar', pin_code: '753001', status: 'NORMAL', total_cases: 32, phc_count: 8 },
      { block_name: 'Salepur', pin_code: '754202', status: 'WARNING', total_cases: 28, phc_count: 6, active_syndrome: 'Dengue / AFI' },
      { block_name: 'Mahanga', pin_code: '754206', status: 'NORMAL', total_cases: 14, phc_count: 5 },
      { block_name: 'Nischintakoili', pin_code: '754207', status: 'NORMAL', total_cases: 11, phc_count: 4 },
      { block_name: 'Banki', pin_code: '754008', status: 'NORMAL', total_cases: 15, phc_count: 6 },
      { block_name: 'Athagarh', pin_code: '754029', status: 'NORMAL', total_cases: 12, phc_count: 5 },
      { block_name: 'Baramba', pin_code: '754031', status: 'NORMAL', total_cases: 9, phc_count: 4 },
      { block_name: 'Tigiria', pin_code: '754030', status: 'NORMAL', total_cases: 7, phc_count: 3 },
      { block_name: 'Tangi-Choudwar', pin_code: '754022', status: 'NORMAL', total_cases: 16, phc_count: 5 },
    ],
  },
  khordha: {
    alertTitle: 'Metropolitan Urban Health Surveillance (Khordha CDMO)',
    advisory: 'Urban Bhubaneswar influenza-like illness (ILI/ARI) tracking within expected seasonal baseline. 14 UPHCs synced.',
    blocks: [
      { block_name: 'Bhubaneswar Urban', pin_code: '751001', status: 'NORMAL', total_cases: 68, phc_count: 14 },
      { block_name: 'Jatni', pin_code: '752050', status: 'NORMAL', total_cases: 22, phc_count: 5 },
      { block_name: 'Khordha Sadar', pin_code: '752055', status: 'NORMAL', total_cases: 19, phc_count: 6 },
      { block_name: 'Begunia', pin_code: '752062', status: 'NORMAL', total_cases: 12, phc_count: 4 },
      { block_name: 'Bolagarh', pin_code: '752066', status: 'NORMAL', total_cases: 9, phc_count: 4 },
      { block_name: 'Balianta', pin_code: '752100', status: 'NORMAL', total_cases: 14, phc_count: 4 },
      { block_name: 'Balipatna', pin_code: '752102', status: 'NORMAL', total_cases: 11, phc_count: 4 },
      { block_name: 'Banapur', pin_code: '752031', status: 'NORMAL', total_cases: 13, phc_count: 5 },
      { block_name: 'Chilika', pin_code: '752030', status: 'NORMAL', total_cases: 12, phc_count: 5 },
    ],
  },
  ganjam: {
    alertTitle: 'Scrub Typhus & Zoonotic Surveillance Grid (MKCG / Ganjam)',
    advisory: 'Hinjilicut block reporting 5 Scrub Typhus cases. Doxycycline prophylaxis stocked across primary health centers.',
    blocks: [
      { block_name: 'Berhampur City', pin_code: '760001', status: 'NORMAL', total_cases: 48, phc_count: 10 },
      { block_name: 'Hinjilicut', pin_code: '761102', status: 'WARNING', total_cases: 21, phc_count: 5, active_syndrome: 'Scrub Typhus' },
      { block_name: 'Chatrapur', pin_code: '761020', status: 'NORMAL', total_cases: 16, phc_count: 5 },
      { block_name: 'Bhanjanagar', pin_code: '761126', status: 'NORMAL', total_cases: 18, phc_count: 6 },
      { block_name: 'Aska', pin_code: '761110', status: 'NORMAL', total_cases: 15, phc_count: 5 },
      { block_name: 'Digapahandi', pin_code: '761012', status: 'NORMAL', total_cases: 11, phc_count: 4 },
      { block_name: 'Rangeilunda', pin_code: '760007', status: 'NORMAL', total_cases: 12, phc_count: 4 },
      { block_name: 'Polasara', pin_code: '761105', status: 'NORMAL', total_cases: 9, phc_count: 4 },
    ],
  },
  sambalpur: {
    alertTitle: 'Western Odisha Haemoglobinopathy & Vector Matrix (VIMSAR Burla)',
    advisory: 'VIMSAR sickle cell emergency admissions stable; seasonal falciparum malaria rapid antigen checks deployed in Kuchinda & Jamankira.',
    blocks: [
      { block_name: 'Sambalpur Sadar', pin_code: '768001', status: 'NORMAL', total_cases: 36, phc_count: 7 },
      { block_name: 'Rengali', pin_code: '768212', status: 'NORMAL', total_cases: 14, phc_count: 4 },
      { block_name: 'Jujumura', pin_code: '768105', status: 'NORMAL', total_cases: 11, phc_count: 4 },
      { block_name: 'Maneswar', pin_code: '768005', status: 'NORMAL', total_cases: 13, phc_count: 5 },
      { block_name: 'Dhankauda', pin_code: '768006', status: 'NORMAL', total_cases: 15, phc_count: 5 },
      { block_name: 'Kuchinda', pin_code: '768222', status: 'NORMAL', total_cases: 17, phc_count: 6 },
      { block_name: 'Bamra', pin_code: '768221', status: 'NORMAL', total_cases: 10, phc_count: 4 },
      { block_name: 'Jamankira', pin_code: '768107', status: 'NORMAL', total_cases: 9, phc_count: 4 },
      { block_name: 'Rairakhol', pin_code: '768106', status: 'NORMAL', total_cases: 10, phc_count: 4 },
    ],
  },
  all: {
    alertTitle: 'All Odisha Integrated Disease Surveillance Program (IDSP / IHIP)',
    advisory: '30 districts reporting live. Active surveillance flags: Kendrapara (ADD Marshaghai simulation), Cuttack (Dengue Salepur), Ganjam (Scrub Typhus). State IDSP reporting compliance: 98.4%.',
    blocks: [
      { block_name: 'Kendrapara District', pin_code: '754211', status: 'WARNING', total_cases: 126, phc_count: 48, active_syndrome: 'ADD Alert' },
      { block_name: 'Cuttack District', pin_code: '753001', status: 'WARNING', total_cases: 412, phc_count: 62, active_syndrome: 'Dengue Watch' },
      { block_name: 'Khordha District', pin_code: '751001', status: 'NORMAL', total_cases: 320, phc_count: 54 },
      { block_name: 'Ganjam District', pin_code: '760001', status: 'WARNING', total_cases: 285, phc_count: 58, active_syndrome: 'Scrub Typhus' },
      { block_name: 'Sambalpur District', pin_code: '768001', status: 'NORMAL', total_cases: 260, phc_count: 42 },
      { block_name: 'Balasore District', pin_code: '756001', status: 'NORMAL', total_cases: 195, phc_count: 38 },
      { block_name: 'Puri District', pin_code: '752001', status: 'NORMAL', total_cases: 170, phc_count: 36 },
      { block_name: 'Mayurbhanj District', pin_code: '757001', status: 'NORMAL', total_cases: 215, phc_count: 46 },
      { block_name: 'Sundargarh District', pin_code: '770001', status: 'NORMAL', total_cases: 180, phc_count: 40 },
    ],
  },
};

export const AdminDashboard: React.FC = () => {
  const [selectedFacilityId, setSelectedFacilityId] = useState<string>('kendrapara');
  const [selectedShift, setSelectedShift] = useState<string>('Morning Shift (08:00 - 14:00)');
  const [selectedDept, setSelectedDept] = useState<string>('All Departments');
  const [selectedTierFilter, setSelectedTierFilter] = useState<string>('All 4 Tiers');
  const [footfall, setFootfall] = useState<AdminFootfallResponse | null>(null);
  const [outbreak, setOutbreak] = useState<OutbreakSurveillanceResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [simulating, setSimulating] = useState<boolean>(false);
  const [exporting, setExporting] = useState<boolean>(false);
  const [lastSyncTime, setLastSyncTime] = useState<string>(() =>
    new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' IST'
  );

  const currentFacility = useMemo(() => {
    return FACILITY_OPTIONS.find((f) => f.id === selectedFacilityId) || FACILITY_OPTIONS[0];
  }, [selectedFacilityId]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [fRes, oRes] = await Promise.all([
        apiGetAdminFootfall(selectedFacilityId),
        apiGetOutbreakAlerts(selectedFacilityId),
      ]);
      if (fRes.data) setFootfall(fRes.data);
      if (oRes.data) setOutbreak(oRes.data);
      setLastSyncTime(
        new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' IST'
      );
    } catch (err) {
      console.warn('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 15000);
    return () => clearInterval(interval);
  }, [selectedFacilityId]);

  const handleSimulateCluster = async () => {
    setSimulating(true);
    try {
      // Inject 5 cases of ADD in Marshaghai block (PIN: 754213)
      await apiSimulateOutbreak('ADD', '754213', 5);
      await fetchDashboardData();
    } catch (err) {
      console.error('Simulation error:', err);
    } finally {
      setSimulating(false);
    }
  };

  const handleResetCluster = async () => {
    setSimulating(true);
    try {
      await apiResetOutbreak();
      await fetchDashboardData();
    } catch (err) {
      console.error('Reset error:', err);
    } finally {
      setSimulating(false);
    }
  };

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      await apiDownloadAnonymizedCsv(selectedFacilityId);
    } catch (err) {
      alert('Could not download CSV export. Please ensure you are logged in as Admin or IT Compliance.');
    } finally {
      setExporting(false);
    }
  };

  // Facility-adjusted KPI calculations
  const isKendrapara = selectedFacilityId === 'kendrapara';
  const isStatewide = selectedFacilityId === 'all';

  const registeredCount = useMemo(() => {
    if (footfall?.summary.registered_today && isKendrapara) return footfall.summary.registered_today;
    if (isStatewide) return 1480;
    if (selectedFacilityId === 'cuttack') return 412;
    if (selectedFacilityId === 'khordha') return 320;
    if (selectedFacilityId === 'ganjam') return 285;
    if (selectedFacilityId === 'sambalpur') return 260;
    if (selectedFacilityId === 'balasore') return 195;
    if (selectedFacilityId === 'puri') return 170;
    return footfall?.summary.registered_today ?? 126;
  }, [footfall, selectedFacilityId, isKendrapara, isStatewide]);

  const seenCount = useMemo(() => {
    if (footfall?.summary.seen_by_care_team && isKendrapara) return footfall.summary.seen_by_care_team;
    if (isStatewide) return 1248;
    return Math.floor(registeredCount * 0.85);
  }, [footfall, registeredCount, isKendrapara, isStatewide]);

  const waitingCount = useMemo(() => {
    if (footfall?.summary.currently_waiting && isKendrapara) return footfall.summary.currently_waiting;
    if (isStatewide) return 232;
    return Math.max(6, registeredCount - seenCount);
  }, [footfall, registeredCount, seenCount, isKendrapara, isStatewide]);

  const medianWait = useMemo(() => {
    if (footfall?.summary.median_wait_minutes && isKendrapara) return footfall.summary.median_wait_minutes;
    if (isStatewide) return 16;
    if (selectedFacilityId === 'cuttack') return 19;
    if (selectedFacilityId === 'khordha') return 15;
    return 14;
  }, [footfall, selectedFacilityId, isKendrapara, isStatewide]);

  const bskyAmount = useMemo(() => {
    if (footfall?.bsky_metrics?.total_amount_inr && isKendrapara) {
      return `₹${(footfall.bsky_metrics.total_amount_inr).toLocaleString('en-IN')}`;
    }
    if (isStatewide) return '₹58,40,000';
    if (selectedFacilityId === 'cuttack') return '₹16,90,000';
    if (selectedFacilityId === 'khordha') return '₹12,40,000';
    if (selectedFacilityId === 'ganjam') return '₹10,80,000';
    if (selectedFacilityId === 'sambalpur') return '₹9,75,000';
    return '₹4,85,000';
  }, [footfall, selectedFacilityId, isKendrapara, isStatewide]);

  const bskyClaimsCount = useMemo(() => {
    if (footfall?.bsky_metrics?.auto_approved && isKendrapara) return footfall.bsky_metrics.auto_approved;
    if (isStatewide) return 1120;
    if (selectedFacilityId === 'cuttack') return 310;
    if (selectedFacilityId === 'khordha') return 240;
    if (selectedFacilityId === 'ganjam') return 215;
    return 94;
  }, [footfall, selectedFacilityId, isKendrapara, isStatewide]);

  const redEmergencyCount = useMemo(() => {
    if (footfall?.tiers.red.count && isKendrapara) return footfall.tiers.red.count;
    if (isStatewide) return 28;
    if (selectedFacilityId === 'cuttack') return 9;
    if (selectedFacilityId === 'khordha') return 5;
    if (selectedFacilityId === 'ganjam') return 6;
    return 2;
  }, [footfall, selectedFacilityId, isKendrapara, isStatewide]);

  // Dynamic Tiers
  const redCount = isKendrapara ? (footfall?.tiers.red.count ?? 2) : Math.max(1, Math.floor(waitingCount * 0.1));
  const redWait = isKendrapara ? (footfall?.tiers.red.mean_wait_min ?? 2) : 2.5;
  const orangeCount = isKendrapara ? (footfall?.tiers.orange.count ?? 4) : Math.max(2, Math.floor(waitingCount * 0.25));
  const orangeWait = isKendrapara ? (footfall?.tiers.orange.mean_wait_min ?? 13) : 14;
  const yellowCount = isKendrapara ? (footfall?.tiers.yellow.count ?? 7) : Math.max(3, Math.floor(waitingCount * 0.4));
  const yellowWait = isKendrapara ? (footfall?.tiers.yellow.mean_wait_min ?? 38) : 36;
  const greenCount = isKendrapara ? (footfall?.tiers.green.count ?? 5) : Math.max(2, Math.floor(waitingCount * 0.25));
  const greenWait = isKendrapara ? (footfall?.tiers.green.mean_wait_min ?? 55) : 52;

  // Patient Inflow Distribution
  const currentInflow = useMemo(() => {
    return DISTRICT_INFLOWS[selectedFacilityId] || DISTRICT_INFLOWS.kendrapara;
  }, [selectedFacilityId]);

  // Hourly Arrivals Chart Data
  const hourlyArrivals = useMemo(() => {
    if (footfall?.hourly_arrivals && isKendrapara) return footfall.hourly_arrivals;
    const factor = registeredCount / 126;
    return [
      { time: '08:00', count: Math.round(18 * factor), height: '48%' },
      { time: '08:30', count: Math.round(34 * factor), height: '92%', isPeak: true },
      { time: '09:00', count: Math.round(28 * factor), height: '76%' },
      { time: '09:30', count: Math.round(24 * factor), height: '65%' },
      { time: '10:00', count: Math.round(14 * factor), height: '38%' },
      { time: '10:30', count: Math.round(8 * factor), height: '22%' },
    ];
  }, [footfall, isKendrapara, registeredCount]);

  // Kendrapara 9 Blocks
  const kendraparaBlocks = outbreak?.blocks || [
    { block_name: 'Kendrapara Sadar', pin_code: '754211', status: 'NORMAL' as const, total_cases: 14, alerts_count: 0, phc_count: 6 },
    { block_name: 'Marshaghai', pin_code: '754213', status: 'NORMAL' as const, total_cases: 19, alerts_count: 0, phc_count: 5 },
    { block_name: 'Pattamundai', pin_code: '754215', status: 'NORMAL' as const, total_cases: 16, alerts_count: 0, phc_count: 7 },
    { block_name: 'Derabish', pin_code: '754208', status: 'NORMAL' as const, total_cases: 8, alerts_count: 0, phc_count: 4 },
    { block_name: 'Mahakalapada', pin_code: '754224', status: 'NORMAL' as const, total_cases: 11, alerts_count: 0, phc_count: 6 },
    { block_name: 'Rajnagar', pin_code: '754225', status: 'NORMAL' as const, total_cases: 9, alerts_count: 0, phc_count: 5 },
    { block_name: 'Aul', pin_code: '754219', status: 'NORMAL' as const, total_cases: 12, alerts_count: 0, phc_count: 5 },
    { block_name: 'Garadpur', pin_code: '754221', status: 'NORMAL' as const, total_cases: 7, alerts_count: 0, phc_count: 4 },
    { block_name: 'Rajkanika', pin_code: '754227', status: 'NORMAL' as const, total_cases: 10, alerts_count: 0, phc_count: 6 },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 font-sans">
      {/* 1. Header with Multi-District & Statewide Switcher, Export & Sync */}
      <div className="bg-white rounded-3xl border border-[#DCE5DE] p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-[#E7F0E9] flex items-center justify-center text-[#28665C]">
                <Hospital size={20} />
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-[#203B38] tracking-tight">
                Hospital Operations Cockpit
              </h1>
              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-black tracking-wide flex items-center gap-1.5 shadow-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                {currentFacility.badge}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#556963] font-medium max-w-3xl">
              {currentFacility.fullName} • Integrated OPD Queue Engine • BSKY Cashless Pre-Auth • Real-Time Spatial Epidemiological Surveillance
            </p>
          </div>

          {/* Action Buttons: Export & Sync */}
          <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto shrink-0">
            <button
              type="button"
              onClick={fetchDashboardData}
              disabled={loading}
              className="h-11 px-4 rounded-xl bg-white border border-[#CBD5CD] hover:bg-slate-50 active:scale-[0.98] text-[#203B38] font-bold text-xs flex items-center gap-2 transition-all shadow-xs"
              title="Refresh telemetry"
            >
              <RefreshCw size={15} className={`text-[#28665C] ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? 'Syncing...' : 'Live Sync'}</span>
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={exporting}
              className="h-11 px-5 rounded-xl bg-[#28665C] hover:bg-[#1f5048] active:scale-[0.98] text-white font-bold text-xs sm:text-sm shadow-sm flex items-center gap-2.5 transition-all"
            >
              <Download size={16} />
              <span>{exporting ? 'Generating...' : 'Anonymised DPDP Export'}</span>
            </button>
          </div>
        </div>

        {/* Multi-District Dropdown & Filter Bar */}
        <div className="pt-3 border-t border-[#EEF2EF] flex flex-wrap items-center gap-3">
          {/* Main District / Facility Switcher Dropdown */}
          <div className="flex items-center gap-2 bg-[#F6F8F6] border border-[#CBD5CD] rounded-2xl px-3.5 py-1.5 shadow-2xs">
            <Building2 size={16} className="text-[#28665C] shrink-0" />
            <label htmlFor="facility-switcher" className="text-[11px] font-bold text-[#556963] uppercase tracking-wider">
              Facility Scope:
            </label>
            <select
              id="facility-switcher"
              value={selectedFacilityId}
              onChange={(e) => setSelectedFacilityId(e.target.value)}
              className="bg-transparent text-xs font-extrabold text-[#203B38] focus:outline-none cursor-pointer pr-2"
            >
              {FACILITY_OPTIONS.map((f) => (
                <option key={f.id} value={f.id} className="text-[#203B38] font-medium">
                  {f.name}
                </option>
              ))}
            </select>
          </div>

          {/* Department Filter */}
          <div className="flex items-center gap-1.5 bg-white border border-[#DCE5DE] rounded-2xl px-3 py-1.5 text-xs font-semibold text-[#203B38]">
            <span className="text-[#556963] text-[11px]">Dept:</span>
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="bg-transparent font-bold focus:outline-none cursor-pointer text-[#203B38]"
            >
              <option value="All Departments">All Departments</option>
              <option value="General Medicine OPD">General Medicine OPD</option>
              <option value="Emergency Resuscitation">Emergency Resuscitation (Red Bay)</option>
              <option value="Chronic & Geriatric">Chronic & Geriatric (NCD Clinic)</option>
            </select>
          </div>

          {/* Shift Filter */}
          <div className="flex items-center gap-1.5 bg-[#E7F0E9] border border-[#28665C] rounded-2xl px-3 py-1.5 text-xs font-bold text-[#28665C]">
            <Clock size={13} />
            <select
              value={selectedShift}
              onChange={(e) => setSelectedShift(e.target.value)}
              className="bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="Morning Shift (08:00 - 14:00)">Morning Shift (08:00 - 14:00)</option>
              <option value="Evening Shift (14:00 - 20:00)">Evening Shift (14:00 - 20:00)</option>
              <option value="Night Emergency (20:00 - 08:00)">Night Emergency (20:00 - 08:00)</option>
            </select>
          </div>

          {/* Tier Filter */}
          <div className="flex items-center gap-1.5 bg-white border border-[#DCE5DE] rounded-2xl px-3 py-1.5 text-xs font-semibold text-[#203B38]">
            <Layers size={13} className="text-[#556963]" />
            <select
              value={selectedTierFilter}
              onChange={(e) => setSelectedTierFilter(e.target.value)}
              className="bg-transparent font-bold focus:outline-none cursor-pointer text-[#203B38]"
            >
              <option value="All 4 Tiers">All 4 Tiers</option>
              <option value="Red Emergent Only">Red Emergent Only</option>
              <option value="Orange & Red">Orange & Red Priority</option>
            </select>
          </div>

          {/* Realtime Synced IST Stamp */}
          <div className="ml-auto flex items-center gap-1.5 text-[11px] font-mono text-[#556963]">
            <Radio size={12} className="text-emerald-600 animate-pulse" />
            <span>Synced: {lastSyncTime}</span>
          </div>
        </div>
      </div>

      {/* Outbreak Siren Alert Banner (Visible when active or simulated) */}
      {(outbreak?.has_active_outbreak || (isKendrapara && outbreak?.blocks?.some(b => b.status === 'CRITICAL'))) && (
        <div className="p-5 rounded-3xl bg-gradient-to-r from-red-600 via-rose-600 to-red-700 text-white shadow-lg border-2 border-red-400 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white shrink-0 border border-white/30">
              <ShieldAlert size={28} className="animate-pulse" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2.5">
                <span className="px-2.5 py-0.5 rounded-md bg-white text-red-700 text-[10px] font-black tracking-wider uppercase shadow-xs">
                  IDSP Epidemic Siren Active
                </span>
                <span className="text-xs font-bold text-red-100">
                  Marshaghai Block • Cluster Code: OD-KND-ADD-754213
                </span>
              </div>
              <p className="text-base sm:text-lg font-black tracking-tight">
                Acute Diarrheal Disease (ADD) Outbreak Alert: 19 Cases Reported (+5 Injected in 2-hr Window)
              </p>
              <p className="text-xs text-red-50 leading-relaxed max-w-3xl">
                <strong className="text-white underline">District Public Health Response Plan:</strong> Chlorination & boil-water alert issued across 5 Marshaghai Gram Panchayats. 10,000 Halogen tablets staged at Marshaghai Community Health Centre (CHC). Rapid ORS and Zinc distribution mobilized via ASHA workers.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-end md:self-auto shrink-0">
            <button
              type="button"
              onClick={handleResetCluster}
              disabled={simulating}
              className="px-4 py-2.5 rounded-xl bg-white text-red-700 hover:bg-red-50 font-black text-xs transition-all shadow-sm active:scale-[0.98]"
            >
              Reset Cluster
            </button>
          </div>
        </div>
      )}

      {/* Non-Kendrapara District Advisory Banner */}
      {!isKendrapara && DISTRICT_BLOCK_PROFILES[selectedFacilityId] && (
        <div className="p-4 rounded-3xl bg-amber-50 border border-amber-200 text-amber-950 flex items-start sm:items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center text-amber-800 shrink-0">
              <AlertTriangle size={18} />
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-wider text-amber-900">
                {DISTRICT_BLOCK_PROFILES[selectedFacilityId].alertTitle}
              </p>
              <p className="text-xs font-medium text-amber-800 mt-0.5">
                {DISTRICT_BLOCK_PROFILES[selectedFacilityId].advisory}
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-amber-200/70 text-amber-900 text-[11px] font-bold shrink-0">
            Active Watch
          </span>
        </div>
      )}

      {/* 2. Top Executive KPI Summary (6 Key Cards) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {/* KPI 1: Total Registered Today */}
        <div className="p-4 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs flex flex-col justify-between space-y-2 hover:border-[#28665C]/40 transition-colors">
          <div className="flex items-center justify-between">
            <div className="w-8 h-8 rounded-xl bg-[#E7F0E9] flex items-center justify-center text-[#28665C]">
              <Users size={16} />
            </div>
            <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
              +14% vs avg
            </span>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-black text-[#203B38] font-mono tracking-tight">
              {registeredCount}
            </p>
            <p className="text-xs font-bold text-[#203B38] mt-0.5">Registered today</p>
            <p className="text-[10px] text-[#657671]">Sequential token allocations</p>
          </div>
        </div>

        {/* KPI 2: Seen by Care Team */}
        <div className="p-4 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs flex flex-col justify-between space-y-2 hover:border-emerald-300 transition-colors">
          <div className="flex items-center justify-between">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-700">
              <CheckCircle2 size={16} />
            </div>
            <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
              85.7% done
            </span>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-black text-[#203B38] font-mono tracking-tight">
              {seenCount}
            </p>
            <p className="text-xs font-bold text-[#203B38] mt-0.5">Seen by care team</p>
            <p className="text-[10px] text-[#657671]">Signed electronic consults</p>
          </div>
        </div>

        {/* KPI 3: Currently Waiting */}
        <div className="p-4 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs flex flex-col justify-between space-y-2 hover:border-amber-300 transition-colors">
          <div className="flex items-center justify-between">
            <div className="w-8 h-8 rounded-xl bg-amber-50 flex items-center justify-center text-amber-700">
              <ListOrdered size={16} />
            </div>
            <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
              Controlled
            </span>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-black text-[#203B38] font-mono tracking-tight">
              {waitingCount}
            </p>
            <p className="text-xs font-bold text-[#203B38] mt-0.5">Currently waiting</p>
            <p className="text-[10px] text-[#657671] truncate" title={`${redCount} Red • ${orangeCount} Orange • ${yellowCount} Yellow • ${greenCount} Green`}>
              {redCount}R • {orangeCount}O • {yellowCount}Y • {greenCount}G
            </p>
          </div>
        </div>

        {/* KPI 4: Median Wait Time */}
        <div className="p-4 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs flex flex-col justify-between space-y-2 hover:border-sky-300 transition-colors">
          <div className="flex items-center justify-between">
            <div className="w-8 h-8 rounded-xl bg-sky-50 flex items-center justify-center text-sky-700">
              <Hourglass size={16} />
            </div>
            <span className="text-[10px] font-bold text-sky-800 bg-sky-100 px-2 py-0.5 rounded-full">
              &lt; 20m goal
            </span>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-black text-[#203B38] font-mono tracking-tight">
              {medianWait} <span className="text-base font-semibold">min</span>
            </p>
            <p className="text-xs font-bold text-[#203B38] mt-0.5">Median wait</p>
            <p className="text-[10px] text-[#657671]">Triage-to-doctor consult</p>
          </div>
        </div>

        {/* KPI 5: BSKY Cashless Auto-PreAuth Total */}
        <div className="p-4 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs flex flex-col justify-between space-y-2 hover:border-emerald-400 transition-colors ring-1 ring-emerald-500/10">
          <div className="flex items-center justify-between">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-800">
              <CreditCard size={16} />
            </div>
            <span className="text-[10px] font-bold text-emerald-900 bg-emerald-200/70 px-2 py-0.5 rounded-full">
              100% Cashless
            </span>
          </div>
          <div>
            <p className="text-xl sm:text-2xl font-black text-emerald-900 font-mono tracking-tight truncate" title={bskyAmount}>
              {bskyAmount}
            </p>
            <p className="text-xs font-bold text-[#203B38] mt-0.5">BSKY Auto-PreAuth</p>
            <p className="text-[10px] text-[#657671]">{bskyClaimsCount} claims pre-approved</p>
          </div>
        </div>

        {/* KPI 6: Red Tier Emergency Resuscitation Count */}
        <div className="p-4 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs flex flex-col justify-between space-y-2 hover:border-rose-400 transition-colors ring-1 ring-rose-500/10">
          <div className="flex items-center justify-between">
            <div className="w-8 h-8 rounded-xl bg-rose-50 flex items-center justify-center text-rose-700">
              <Flame size={16} />
            </div>
            <span className="text-[10px] font-bold text-rose-800 bg-rose-100 px-2 py-0.5 rounded-full">
              Immediate
            </span>
          </div>
          <div>
            <p className="text-2xl sm:text-3xl font-black text-rose-700 font-mono tracking-tight">
              {redEmergencyCount} <span className="text-sm font-semibold">cases</span>
            </p>
            <p className="text-xs font-bold text-[#203B38] mt-0.5">Red Resuscitation</p>
            <p className="text-[10px] text-[#657671]">Door-to-doc: 1.8 min mean</p>
          </div>
        </div>
      </div>

      {/* 3. 3-Chamber Live Flow & Utilization Gauges Section */}
      <div className="bg-white rounded-3xl border border-[#DCE5DE] p-6 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#F0F4F1] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <Activity size={18} className="text-[#28665C]" />
              <h2 className="text-base sm:text-lg font-black text-[#203B38] tracking-tight">
                3-Chamber Live Clinical Flow & Realtime Utilization Gauges
              </h2>
            </div>
            <p className="text-xs text-[#556963] mt-0.5">
              Deterministic clinician throughput • Chamber queue depths • Critical emergency & diagnostic instrumentation telemetry
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#E7F0E9] text-[#28665C] text-xs font-bold self-start sm:self-auto">
            OPD Wing A • Active Shift
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Chamber 1: Emergency Resuscitation */}
          <div className="p-5 rounded-2xl bg-[#FCFDFD] border border-rose-200 hover:border-rose-300 transition-all shadow-2xs space-y-4 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-rose-600" />
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="px-2 py-0.5 rounded-md bg-rose-100 text-rose-800 font-black text-[10px] uppercase tracking-wider">
                  Chamber 1 • Red Bay
                </span>
                <h3 className="text-sm font-black text-[#203B38] mt-1">
                  Emergency Resuscitation
                </h3>
                <p className="text-xs text-[#556963] font-medium flex items-center gap-1 mt-0.5">
                  <Stethoscope size={13} className="text-rose-600" />
                  Duty Physician, MD (Emergency Medicine)
                </p>
              </div>
              <div className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-ping mt-1" title="Active Resuscitation" />
            </div>

            {/* Gauge Meter */}
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#556963]">Chamber Load Gauge:</span>
                <span className="font-mono font-black text-rose-700">85% (High Activity)</span>
              </div>
              <div className="w-full h-3 rounded-full bg-rose-100 overflow-hidden p-0.5">
                <div className="h-full rounded-full bg-gradient-to-r from-amber-500 to-rose-600 transition-all duration-700" style={{ width: '85%' }} />
              </div>
            </div>

            {/* Metrics Breakdown */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-rose-100 text-xs">
              <div className="p-2.5 rounded-xl bg-white border border-rose-100">
                <span className="text-[10px] font-bold text-[#556963] block uppercase tracking-wider">Avg Stabilization</span>
                <span className="text-base font-black text-[#203B38] font-mono">12 min</span>
                <span className="text-[10px] text-emerald-700 font-semibold block">Goal: &lt; 15 min</span>
              </div>
              <div className="p-2.5 rounded-xl bg-white border border-rose-100">
                <span className="text-[10px] font-bold text-[#556963] block uppercase tracking-wider">Stat ECG Count</span>
                <span className="text-base font-black text-rose-700 font-mono">8 STAT</span>
                <span className="text-[10px] text-[#556963] font-medium block">Door-to-ECG 2.4m</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-[#556963] pt-1">
              <span>Equipment: Defib 200J Biphasic • Crash Cart Ready</span>
              <span className="font-bold text-rose-800">4 Bays Full</span>
            </div>
          </div>

          {/* Chamber 2: Chronic & Geriatric Care */}
          <div className="p-5 rounded-2xl bg-[#FCFDFD] border border-amber-200 hover:border-amber-300 transition-all shadow-2xs space-y-4 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-amber-500" />
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 font-black text-[10px] uppercase tracking-wider">
                  Chamber 2 • NCD Clinic
                </span>
                <h3 className="text-sm font-black text-[#203B38] mt-1">
                  Chronic & Geriatric Care
                </h3>
                <p className="text-xs text-[#556963] font-medium flex items-center gap-1 mt-0.5">
                  <Stethoscope size={13} className="text-amber-700" />
                  Dr. A. K. Mishra, MD (Internal Medicine)
                </p>
              </div>
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-600 mt-1" title="Consultations Active" />
            </div>

            {/* Gauge Meter */}
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#556963]">Chamber Load Gauge:</span>
                <span className="font-mono font-black text-amber-800">68% (Optimal Flow)</span>
              </div>
              <div className="w-full h-3 rounded-full bg-amber-100 overflow-hidden p-0.5">
                <div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-amber-500 transition-all duration-700" style={{ width: '68%' }} />
              </div>
            </div>

            {/* Metrics Breakdown */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-amber-100 text-xs">
              <div className="p-2.5 rounded-xl bg-white border border-amber-100">
                <span className="text-[10px] font-bold text-[#556963] block uppercase tracking-wider">NCD / HTN / T2D</span>
                <span className="text-base font-black text-[#203B38] font-mono">42 Follow-ups</span>
                <span className="text-[10px] text-[#556963] font-semibold block">Microalbuminuria Screen</span>
              </div>
              <div className="p-2.5 rounded-xl bg-white border border-amber-100">
                <span className="text-[10px] font-bold text-[#556963] block uppercase tracking-wider">BSKY Pharmacy Refill</span>
                <span className="text-base font-black text-[#28665C] font-mono">38 Dispensed</span>
                <span className="text-[10px] text-emerald-700 font-semibold block">Niramaya e-Aushadhi</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-[#556963] pt-1">
              <span>Cardiovascular Staging & Diabetic Nephropathy</span>
              <span className="font-bold text-emerald-800">5 in Waiting</span>
            </div>
          </div>

          {/* Chamber 3: General Medicine OPD */}
          <div className="p-5 rounded-2xl bg-[#FCFDFD] border border-[#28665C]/30 hover:border-[#28665C] transition-all shadow-2xs space-y-4 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-[#28665C]" />
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="px-2 py-0.5 rounded-md bg-[#E7F0E9] text-[#28665C] font-black text-[10px] uppercase tracking-wider">
                  Chamber 3 • High Velocity
                </span>
                <h3 className="text-sm font-black text-[#203B38] mt-1">
                  General Medicine OPD
                </h3>
                <p className="text-xs text-[#556963] font-medium flex items-center gap-1 mt-0.5">
                  <Stethoscope size={13} className="text-[#28665C]" />
                  Dr. Debi Prasad Jena, MD (Senior Consultant)
                </p>
              </div>
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse mt-1" title="Peak Velocity" />
            </div>

            {/* Gauge Meter */}
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#556963]">Chamber Load Gauge:</span>
                <span className="font-mono font-black text-[#28665C]">92% (Peak Velocity)</span>
              </div>
              <div className="w-full h-3 rounded-full bg-[#E7F0E9] overflow-hidden p-0.5">
                <div className="h-full rounded-full bg-gradient-to-r from-emerald-600 via-teal-600 to-[#28665C] transition-all duration-700" style={{ width: '92%' }} />
              </div>
            </div>

            {/* Metrics Breakdown */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E7F0E9] text-xs">
              <div className="p-2.5 rounded-xl bg-white border border-[#DCE5DE]">
                <span className="text-[10px] font-bold text-[#556963] block uppercase tracking-wider">Consult Velocity</span>
                <span className="text-base font-black text-[#203B38] font-mono">24 / hour</span>
                <span className="text-[10px] text-emerald-700 font-semibold block">AI Scribe Assisted</span>
              </div>
              <div className="p-2.5 rounded-xl bg-white border border-[#DCE5DE]">
                <span className="text-[10px] font-bold text-[#556963] block uppercase tracking-wider">Queue Depth</span>
                <span className="text-base font-black text-amber-700 font-mono">9 Waiting</span>
                <span className="text-[10px] text-[#556963] font-semibold block">Avg 2.5 min / consult</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-[#556963] pt-1">
              <span>Ambient Odia AI Scribe • Draft Rx in 45 sec</span>
              <span className="font-bold text-[#28665C]">Room Active</span>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Odisha Patient Origin Distribution (Geographic Inflow) */}
      <div className="bg-white rounded-3xl border border-[#DCE5DE] p-6 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#F0F4F1] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <MapPin size={18} className="text-[#28665C]" />
              <h2 className="text-base sm:text-lg font-black text-[#203B38] tracking-tight">
                Odisha Patient Origin Distribution • Geographic Catchment Inflow
              </h2>
            </div>
            <p className="text-xs text-[#556963] mt-0.5">
              Regional patient migration & referral catchment across Odisha districts • Portability of BSKY insurance coverage
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#E7F0E9] text-[#28665C] text-xs font-bold self-start sm:self-auto">
            {currentFacility.district} Inflow Cohort
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Progress Bars for Districts */}
          <div className="lg:col-span-8 space-y-3.5">
            {currentInflow.map((item) => (
              <div key={item.district} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="flex items-center gap-2 text-[#203B38]">
                    <span className="font-bold">{item.district}</span>
                    {item.isPrimary && (
                      <span className="px-2 py-0.2 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold">
                        Host District (DHH Base)
                      </span>
                    )}
                  </span>
                  <div className="flex items-center gap-3 font-mono text-xs">
                    <span className="text-[#556963]">{item.count} patients</span>
                    <span className="font-bold text-[#203B38] w-12 text-right">{item.percentage}%</span>
                  </div>
                </div>
                <div className="w-full h-2.5 rounded-full bg-[#EEF2EF] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      item.isPrimary
                        ? 'bg-[#28665C]'
                        : item.percentage > 10
                        ? 'bg-[#5B8D82]'
                        : 'bg-[#98B5AB]'
                    }`}
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Catchment & BSKY Portability Insights Card */}
          <div className="lg:col-span-4 p-5 rounded-2xl bg-[#F6F8F6] border border-[#CBD5CD] space-y-3.5">
            <div className="flex items-center gap-2 text-xs font-extrabold text-[#203B38] uppercase tracking-wider">
              <ShieldCheck size={16} className="text-[#28665C]" />
              Catchment Radius & Portability
            </div>
            <p className="text-xs text-[#556963] leading-relaxed">
              <strong className="text-[#203B38]">80% of registered footfall</strong> originates within a 35 km transit radius. Neighbouring district inflow primarily enters via the Cuttack-Chandabali highway and Marshaghai riverine bridges.
            </p>
            <div className="pt-2 border-t border-[#DCE5DE] space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#556963]">BSKY Inter-District Portability:</span>
                <span className="font-bold text-emerald-800">100% Cashless</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#556963]">Cross-District Referrals:</span>
                <span className="font-bold text-[#203B38]">Zero Paperwork (TMS 2.0)</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#556963]">Transit Arrival Peak:</span>
                <span className="font-bold text-[#203B38]">08:30 - 09:30 AM (Buses)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 5. Hourly Arrivals Chart & Acuity Queue Tiers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left (7 cols): Arrivals Velocity */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#203B38]">
                Arrivals through the shift ({currentFacility.name})
              </h3>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#E7F0E9] text-[#28665C]">
                {registeredCount} total registered
              </span>
            </div>
            <p className="text-xs text-[#657671] mt-0.5">
              Registration token allocation velocity • 30-minute intervals
            </p>
          </div>

          {/* Bar Chart Graphic */}
          <div className="h-48 flex items-end justify-between gap-3 pt-6 pb-2 px-4 border-b border-[#F6F7F3]">
            {hourlyArrivals.map((bar) => (
              <div key={bar.time} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <span className="font-mono text-xs font-bold text-[#203B38]">{bar.count}</span>
                <div
                  className={`w-full max-w-[48px] rounded-xl transition-all ${
                    bar.isPeak ? 'bg-[#28665C]' : 'bg-[#98B5AB]'
                  }`}
                  style={{ height: bar.height }}
                />
                <span className="font-mono text-[11px] text-[#657671]">{bar.time}</span>
              </div>
            ))}
          </div>

          <p className="text-[11px] text-[#657671]">
            {seenCount} completed consultations + {waitingCount} in waiting queue = {registeredCount} active OPD cohort
          </p>
        </div>

        {/* Right (5 cols): Current Acuity Queue Tiers */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <h3 className="text-sm font-bold text-[#203B38]">
              Live Acuity Tiers • {waitingCount} in queue
            </h3>
            <p className="text-xs text-[#657671] mt-0.5">
              Deterministic priority distribution & wait times
            </p>
          </div>

          {/* Tiers List */}
          <div className="space-y-2.5">
            {/* Red */}
            <div className="p-3 bg-[#F6F7F3] rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-full bg-[#D92D20] text-white text-xs font-bold">
                  Red (Emergent)
                </span>
                <span className="font-mono font-bold text-sm text-[#203B38]">{redCount}</span>
              </div>
              <span className="text-xs text-[#657671] font-mono">Mean wait {redWait} min</span>
            </div>

            {/* Orange */}
            <div className="p-3 bg-[#F6F7F3] rounded-2xl flex items-center justify-between ring-2 ring-dashed ring-[#EA580C]">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-full bg-[#EA580C] text-white text-xs font-bold">
                  Orange (Very Urgent)
                </span>
                <span className="font-mono font-bold text-sm text-[#203B38]">{orangeCount}</span>
              </div>
              <span className="text-xs text-[#657671] font-mono">Mean wait {orangeWait} min</span>
            </div>

            {/* Yellow */}
            <div className="p-3 bg-[#F6F7F3] rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-full bg-[#FFF3E8] border border-[#FDBA74] text-[#80500C] text-xs font-bold">
                  Yellow (Urgent)
                </span>
                <span className="font-mono font-bold text-sm text-[#203B38]">{yellowCount}</span>
              </div>
              <span className="text-xs text-[#657671] font-mono">Mean wait {yellowWait} min</span>
            </div>

            {/* Green */}
            <div className="p-3 bg-[#F6F7F3] rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-full bg-[#E7F0E9] border border-[#DCE5DE] text-[#28665C] text-xs font-bold">
                  Green (Standard)
                </span>
                <span className="font-mono font-bold text-sm text-[#203B38]">{greenCount}</span>
              </div>
              <span className="text-xs text-[#657671] font-mono">Mean wait {greenWait} min</span>
            </div>
          </div>

          {/* Overdue Alert */}
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-center gap-2 text-xs font-bold text-amber-900">
            <Clock size={16} className="text-amber-700 shrink-0" />
            <span>Fair-waiting ceiling active • Red prioritized unconditionally</span>
          </div>
        </div>
      </div>

      {/* 6. District Syndromic Outbreak & Disease Surveillance Section */}
      <div className="p-6 rounded-3xl bg-white border border-[#DCE5DE] shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F0F4F1] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <MapPin size={18} className="text-[#28665C]" />
              <h3 className="text-base font-extrabold text-[#203B38]">
                {isKendrapara
                  ? 'Kendrapara District Syndromic Outbreak Surveillance (IDSP)'
                  : isStatewide
                  ? 'All Odisha 30-District Integrated Syndromic Surveillance Grid'
                  : `${currentFacility.district} District Administrative Blocks & Surveillance Matrix`}
              </h3>
            </div>
            <p className="text-xs text-[#657671] mt-0.5">
              {isKendrapara
                ? 'Automated spatial-temporal cluster tracking across all 9 administrative blocks • IDSP/IHIP Early Warning System'
                : isStatewide
                ? 'Statewide spatial-temporal cluster tracking across all 30 districts • Integrated Health Information Platform'
                : `Spatial syndromic tracking across ${currentFacility.district} administrative blocks & Primary Health Centres`}
            </p>
          </div>

          {/* Simulation Controls (Only for Kendrapara / Demo purposes) */}
          {isKendrapara && (
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button
                type="button"
                onClick={handleSimulateCluster}
                disabled={simulating}
                className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 font-bold text-xs flex items-center gap-1.5 transition-all active:scale-[0.98]"
              >
                <Zap size={14} className="text-rose-600" />
                <span>Simulate Cluster (Marshaghai ADD)</span>
              </button>

              <button
                type="button"
                onClick={handleResetCluster}
                disabled={simulating}
                className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-all"
              >
                Reset
              </button>
            </div>
          )}
        </div>

        {/* Blocks Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
          {isKendrapara ? (
            kendraparaBlocks.map((b) => {
              const isCritical = b.status === 'CRITICAL';
              const isWarning = b.status === 'WARNING';
              return (
                <div
                  key={b.pin_code}
                  className={`p-4 rounded-2xl border transition-all flex flex-col justify-between space-y-2.5 ${
                    isCritical
                      ? 'bg-rose-50 border-rose-300 ring-2 ring-rose-500 shadow-sm'
                      : isWarning
                      ? 'bg-amber-50 border-amber-300'
                      : 'bg-[#F6F7F3] border-[#E5EAE6] hover:border-[#28665C]/30'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-xs text-[#203B38]">{b.block_name}</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-black tracking-wide ${
                        isCritical
                          ? 'bg-rose-600 text-white animate-pulse'
                          : isWarning
                          ? 'bg-amber-600 text-white'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[#657671]">
                    <span>PIN: {b.pin_code} • {b.phc_count} PHCs</span>
                    <span className="font-mono font-bold text-[#203B38]">{b.total_cases} cases</span>
                  </div>
                </div>
              );
            })
          ) : (
            (DISTRICT_BLOCK_PROFILES[selectedFacilityId]?.blocks || DISTRICT_BLOCK_PROFILES.all.blocks).map((b) => {
              const isCritical = b.status === 'CRITICAL';
              const isWarning = b.status === 'WARNING';
              return (
                <div
                  key={b.pin_code + b.block_name}
                  className={`p-4 rounded-2xl border transition-all flex flex-col justify-between space-y-2.5 ${
                    isCritical
                      ? 'bg-rose-50 border-rose-300 ring-2 ring-rose-500 shadow-sm'
                      : isWarning
                      ? 'bg-amber-50 border-amber-300 ring-1 ring-amber-400'
                      : 'bg-[#F6F7F3] border-[#E5EAE6] hover:border-[#28665C]/30'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-xs text-[#203B38]">{b.block_name}</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-black tracking-wide ${
                        isCritical
                          ? 'bg-rose-600 text-white'
                          : isWarning
                          ? 'bg-amber-600 text-white'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[#657671]">
                    <span>PIN: {b.pin_code} • {b.phc_count} PHCs</span>
                    <span className="font-mono font-bold text-[#203B38]">
                      {b.total_cases} cases {b.active_syndrome ? `(${b.active_syndrome})` : ''}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
