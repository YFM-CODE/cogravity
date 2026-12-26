export interface NavLinkItem {
    href: string;
    label: string;
    drawerLabel: string;
}

export interface HeroSlideItem {
    src: string;
    alt: string;
    code: string;
}

export interface MetricCardItem {
    eyebrow: string;
    value: string;
    title: string;
    description: string;
}

export interface AgentRoleTabItem {
    eyebrow: string;
    status: string;
    title: string;
    description: string;
}

export interface RoadmapPhaseItem {
    year: string;
    shortLabel: string;
    title: string;
    description: string;
    imageSrc: string;
    imageAlt: string;
}

export interface EcosystemCardItem {
    eyebrow: string;
    title: string;
    description: string;
    imageSrc: string;
    imageAlt: string;
    desktopSpan: 'lg:col-span-7' | 'lg:col-span-5' | 'lg:col-span-4';
    imageHeightClass: string;
    dark?: boolean;
}

export const NAV_LINKS: readonly NavLinkItem[] = [
    { href: '#cerita', label: 'Cerita', drawerLabel: 'Cerita Agen' },
    { href: '#agen-ai', label: 'Agen AI', drawerLabel: 'Cara Kerja Agen AI' },
    { href: '#peta-jalan', label: 'Peta Jalan', drawerLabel: 'Peta Jalan 2025–2030' },
    { href: '#ekosistem', label: 'Ekosistem', drawerLabel: 'Ekosistem Kebun' },
];

export const HERO_SLIDES: readonly HeroSlideItem[] = [
    {
        src: '/images/welcome/lahan_kebun_utara.jpg',
        alt: 'Lahan kebun modern Agen di pagi hari',
        code: '01',
    },
    {
        src: '/images/welcome/lahan_kebun_selatan.jpg',
        alt: 'Hamparan bedengan terkelola Agen',
        code: '02',
    },
    {
        src: '/images/welcome/roadmap_2030_nasional.jpg',
        alt: 'Ekosistem agribisnis modern Indonesia',
        code: '03',
    },
];

export const STORY_STATEMENT =
    'Setiap keputusan kebun dimulai dari catatan lapangan yang jujur. Agen mengubah pesan WhatsApp mandor, foto nota pupuk, dan progres bedengan menjadi neraca operasional yang terukur seketika.';

export const STORY_WORDS: readonly string[] = STORY_STATEMENT.split(/\s+/);

export const METRIC_CARDS: readonly MetricCardItem[] = [
    {
        eyebrow: 'Produktivitas Admin',
        value: '+38,4%',
        title: 'Efisiensi Rekap',
        description: 'Pemangkasan waktu rekap belanja harian dan upah pekerja per musim.',
    },
    {
        eyebrow: 'Validasi Keuangan',
        value: '99,2%',
        title: 'Akurasi Margin',
        description: 'Pencocokan otomatis biaya input, tenaga kerja, dan hasil panen.',
    },
    {
        eyebrow: 'Agen Lapangan',
        value: '24/7',
        title: 'Ekstraksi WhatsApp',
        description: 'Membaca foto nota dan laporan suara mandor langsung dari kebun.',
    },
    {
        eyebrow: 'Tata Kelola Lahan',
        value: '100%',
        title: 'Kepatuhan SOP',
        description: 'Setiap revisi dosis dan jadwal tanam tercatat beserta persetujuannya.',
    },
];

export const AGENT_ROLES: readonly AgentRoleTabItem[] = [
    {
        eyebrow: '01 · WhatsApp Ekstraktor',
        status: 'Aktif',
        title: 'Agen Lapangan & WhatsApp',
        description:
            'Mandor cukup kirim foto nota pupuk atau pesan singkat di WhatsApp; agen mengekstrak item, nominal, dan memasukkannya ke Buku Kas.',
    },
    {
        eyebrow: '02 · Agronomi & Kepatuhan',
        status: 'Terjadwal',
        title: 'Agen Lahan & SOP Kebun',
        description:
            'Memantau kondisi bedengan, mengingatkan jadwal pemupukan, dan mengajukan persetujuan revisi SOP saat cuaca atau hama berubah.',
    },
    {
        eyebrow: '03 · Analis Finansial',
        status: 'Real-Time',
        title: 'Agen Panen & Neraca Musim',
        description:
            'Menghitung HPP per kilogram panen, memantau arus kas masuk-keluar, dan memproyeksikan laba bersih setiap lahan kebun.',
    },
];

export const ROADMAP_PHASES: readonly RoadmapPhaseItem[] = [
    {
        year: '2025-2026',
        shortLabel: 'Digitalisasi Lahan',
        title: 'Digitalisasi Lahan & Bedengan',
        description:
            'Pemetaan seluruh lahan kebun, komoditas, dan catatan lapangan secara real-time menggantikan buku tulis manual.',
        imageSrc: '/images/welcome/lahan_kebun_utara.jpg',
        imageAlt: 'Fase 2025-2026 Digitalisasi Lahan',
    },
    {
        year: '2027',
        shortLabel: 'WhatsApp & Agen AI',
        title: 'Otomatisasi WhatsApp & Tim Agen AI',
        description:
            'Laporan harian mandor, ekstraksi nota belanja, dan foto lapangan langsung diproses otomatis oleh Agen AI via WhatsApp.',
        imageSrc: '/images/welcome/roadmap_2026_wa_agen.jpg',
        imageAlt: 'Fase 2027 Otomatisasi WhatsApp',
    },
    {
        year: '2028',
        shortLabel: 'Standardisasi SOP',
        title: 'Standardisasi SOP Lintas Komoditas',
        description:
            'Penerapan SOP terukur untuk cabai, melon, dan hortikultura dengan sistem persetujuan revisi dan kendali stok terpusat.',
        imageSrc: '/images/welcome/roadmap_2027_sop_komoditas.jpg',
        imageAlt: 'Fase 2028 Standardisasi SOP',
    },
    {
        year: '2029',
        shortLabel: 'Arus Kas & Laba',
        title: 'Optimalisasi Arus Kas & Laba Musim',
        description:
            'Kalkulasi otomatis HPP, upah, dan hasil panen di setiap siklus tanam untuk mengoptimalkan profitabilitas bersih kebun.',
        imageSrc: '/images/welcome/roadmap_2028_panen_kas.jpg',
        imageAlt: 'Fase 2029 Optimalisasi Arus Kas',
    },
    {
        year: '2030',
        shortLabel: 'Skala Nasional',
        title: 'Ekosistem Agri-ERP Cerdas Skala Nasional',
        description:
            'Pengelolaan multi-kebun berskala lintas wilayah dengan analitik prediktif berbasis AI untuk ketahanan pangan modern.',
        imageSrc: '/images/welcome/roadmap_2030_nasional.jpg',
        imageAlt: 'Fase 2030 Ekosistem Agri-ERP Nasional',
    },
];

export const ECOSYSTEM_CARDS: readonly EcosystemCardItem[] = [
    {
        eyebrow: '01 · Pemetaan Lahan',
        title: 'Lahan & Bedengan',
        description:
            'Pantau luas lahan, varietas komoditas, usia tanam, serta status kesehatan tiap bedengan secara visual.',
        imageSrc: '/images/welcome/lahan_kebun_utara.jpg',
        imageAlt: 'Lahan dan Bedengan',
        desktopSpan: 'lg:col-span-7',
        imageHeightClass: 'h-40 lg:h-56',
    },
    {
        eyebrow: '02 · Kecerdasan Agen',
        title: 'Tim Agen AI & WhatsApp',
        description:
            'Asisten AI 24/7 yang membaca foto nota, suara mandor, dan menyusun laporan otomatis dari grup WhatsApp.',
        imageSrc: '/images/welcome/roadmap_2026_wa_agen.jpg',
        imageAlt: 'Tim Agen AI dan WhatsApp',
        desktopSpan: 'lg:col-span-5',
        imageHeightClass: 'h-40 lg:h-56',
        dark: true,
    },
    {
        eyebrow: '03 · Tata Kelola',
        title: 'SOP & Revisi Kebun',
        description:
            'Standar pemupukan dan penyemprotan terukur dengan alur persetujuan revisi yang transparan.',
        imageSrc: '/images/welcome/roadmap_2027_sop_komoditas.jpg',
        imageAlt: 'SOP dan Revisi Kebun',
        desktopSpan: 'lg:col-span-4',
        imageHeightClass: 'h-40 lg:h-44',
    },
    {
        eyebrow: '04 · Finansial',
        title: 'Panen & Kas',
        description:
            'Catat hasil timbangan panen, belanja input, dan pantau margin laba bersih per musim tanam.',
        imageSrc: '/images/welcome/roadmap_2028_panen_kas.jpg',
        imageAlt: 'Panen dan Kas',
        desktopSpan: 'lg:col-span-4',
        imageHeightClass: 'h-40 lg:h-44',
    },
    {
        eyebrow: '05 · Sumber Daya',
        title: 'Alat, Bahan & Pekerja',
        description:
            'Kendali stok pupuk, pestisida, peralatan semprot, hingga absensi dan upah tim pekerja kebun.',
        imageSrc: '/images/welcome/lahan_kebun_selatan.jpg',
        imageAlt: 'Alat Bahan dan Pekerja',
        desktopSpan: 'lg:col-span-4',
        imageHeightClass: 'h-40 lg:h-44',
    },
];
