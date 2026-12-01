const WA_NUMBER = "6285600027984";
const WA_DISPLAY = "0856 0002 7984";

const STANDARD_BONUSES = [
  "Buku Vaksin Resmi & Riwayat Obat Cacing",
  "Garansi Kesehatan Awal 7 Hari",
  "Gratis Sample Pakan Puppy Premium (500 gr)",
  "Video Call / Cek Kondisi Langsung Sebelum Serah Terima",
  "Pendampingan Konsultasi Perawatan Pasca Adopsi"
];

const DOGS_DATA = [
  {
    id: 1,
    name: "Golden Retriever",
    image: "https://images.pexels.com/photos/13590585/pexels-photo-13590585.jpeg?auto=compress&cs=tinysrgb&w=800",
    gallery: [
      {
        src: "https://images.pexels.com/photos/13590585/pexels-photo-13590585.jpeg?auto=compress&cs=tinysrgb&w=800",
        label: "Tampak Utama",
        style: "object-fit: cover; object-position: center;"
      },
      {
        src: "https://images.pexels.com/photos/17414483/pexels-photo-17414483.jpeg?auto=compress&cs=tinysrgb&w=800",
        label: "Sudut Potret",
        style: "object-fit: cover; object-position: center top;"
      },
      {
        src: "https://images.pexels.com/photos/13590585/pexels-photo-13590585.jpeg?auto=compress&cs=tinysrgb&w=800",
        label: "Close-Up Wajah",
        style: "object-fit: cover; object-position: center 22%; transform: scale(1.45);"
      },
      {
        src: "https://images.pexels.com/photos/13590585/pexels-photo-13590585.jpeg?auto=compress&cs=tinysrgb&w=800",
        label: "Postur Utuh",
        style: "object-fit: contain; background: #FFFDF4;"
      }
    ],
    category: "besar",
    badge: "Best Seller",
    rating: "4.9",
    price: 4500000,
    oldPrice: 5500000,
    sold: 48,
    stock: 6,
    age: "2.5 Bulan",
    vaccine: "Vaksin E4 & Obat Cacing",
    coatColor: "Krem Keemasan (Light–Medium Gold)",
    adultSize: "Besar (25 – 34 kg)",
    shedding: "Sedang (Disisir 2–3x seminggu)",
    temperament: "Ramah, Cerdas, Penyayang Keluarga",
    traits: { friendly: 98, energy: 85, trainable: 95, grooming: 70 },
    desc: "Anakan Golden Retriever sehat bertulang kokoh dengan bulu keemasan lembut. Sangat ramah dengan anak-anak, nafsu makan lahap, dan termasuk ras paling cepat menangkap perintah."
  },
  {
    id: 2,
    name: "Toy / American Poodle",
    image: "https://images.pexels.com/photos/11380218/pexels-photo-11380218.jpeg?auto=compress&cs=tinysrgb&w=800",
    category: "kecil",
    badge: "Best Seller",
    rating: "5.0",
    price: 3800000,
    oldPrice: 4600000,
    sold: 54,
    stock: 5,
    age: "2 Bulan",
    vaccine: "Vaksin E4 & Obat Cacing",
    coatColor: "Apricot / Cokelat Red / Cream",
    adultSize: "Kecil (3 – 5 kg)",
    shedding: "Sangat Rendah (Hipoalergenik)",
    temperament: "Lincah, Minim Rontok, Sangat Pintar",
    traits: { friendly: 92, energy: 80, trainable: 98, grooming: 85 },
    desc: "Anakan Poodle berbulu keriting lebat yang tidak mudah rontok dan tidak berbau. Ukurannya mungil sehingga ideal dipelihara di dalam rumah, kost besar, maupun apartemen."
  },
  {
    id: 3,
    name: "Pomeranian",
    image: "https://images.pexels.com/photos/17880515/pexels-photo-17880515.jpeg?auto=compress&cs=tinysrgb&w=800",
    category: "kecil",
    badge: "Best Seller",
    rating: "4.9",
    price: 4200000,
    oldPrice: 5000000,
    sold: 41,
    stock: 4,
    age: "2 Bulan",
    vaccine: "Vaksin E4 & Vitamin Bulu",
    coatColor: "Orange Sable / Cream / Putih",
    adultSize: "Mini (2 – 3.5 kg)",
    shedding: "Sedang (Perlu sisir rutin)",
    temperament: "Menggemaskan, Aktif, Setia",
    traits: { friendly: 88, energy: 82, trainable: 82, grooming: 80 },
    desc: "Pomeranian mini berbulu double-coat tebal seperti boneka beruang kecil dengan moncong pendek yang manis. Kondisi aktif, bebas kutu, dan terbiasa makan dry food puppy."
  },
  {
    id: 4,
    name: "Welsh Corgi",
    image: "https://images.pexels.com/photos/14576470/pexels-photo-14576470.jpeg?auto=compress&cs=tinysrgb&w=800",
    category: "sedang",
    badge: "Best Seller",
    rating: "4.9",
    price: 7500000,
    oldPrice: 8800000,
    sold: 33,
    stock: 3,
    age: "3 Bulan",
    vaccine: "Vaksin Lengkap + Stambum",
    coatColor: "Red & White / Tricolor",
    adultSize: "Sedang (10 – 13 kg)",
    shedding: "Sedang – Tinggi",
    temperament: "Ceria, Ekspresif, Energik",
    traits: { friendly: 94, energy: 88, trainable: 90, grooming: 65 },
    desc: "Pembroke Welsh Corgi berkaki pendek ikonik dengan telinga tegak lebar dan ekspresi ceria. Struktur tulang padat, sangat suka bermain, dan akrab dengan semua anggota keluarga."
  },
  {
    id: 5,
    name: "American Shepherd",
    image: "https://images.pexels.com/photos/18201405/pexels-photo-18201405.jpeg?auto=compress&cs=tinysrgb&w=800",
    category: "sedang",
    badge: "Populer",
    rating: "4.8",
    price: 5200000,
    oldPrice: 6200000,
    sold: 27,
    stock: 5,
    age: "2.5 Bulan",
    vaccine: "Vaksin E4 & Obat Cacing",
    coatColor: "Blue Merle / Black Tricolor",
    adultSize: "Sedang (14 – 22 kg)",
    shedding: "Sedang",
    temperament: "Sangat Cerdas, Tangkas, Protektif",
    traits: { friendly: 86, energy: 95, trainable: 96, grooming: 70 },
    desc: "Anakan Shepherd dengan corak bulu kontras yang unik dan sorot mata tajam penuh kecerdasan. Sangat patuh, lincah, cocok untuk pemilik aktif maupun penjaga rumah."
  },
  {
    id: 6,
    name: "Beagle",
    image: "https://images.pexels.com/photos/20182082/pexels-photo-20182082.jpeg?auto=compress&cs=tinysrgb&w=800",
    category: "sedang",
    badge: "Populer",
    rating: "4.8",
    price: 3500000,
    oldPrice: 4300000,
    sold: 36,
    stock: 7,
    age: "2.5 Bulan",
    vaccine: "Vaksin E4 & Obat Cacing",
    coatColor: "Tricolor (Cokelat, Hitam, Putih)",
    adultSize: "Sedang (9 – 11 kg)",
    shedding: "Rendah (Bulu pendek mudah dirawat)",
    temperament: "Periang, Penasaran, Ramah Anak",
    traits: { friendly: 96, energy: 88, trainable: 78, grooming: 45 },
    desc: "Beagle tricolor sehat dengan telinga panjang menjuntai yang lucu. Berbulu pendek halus sehingga perawatannya praktis dan sangat mudah akrab dengan anak-anak."
  },
  {
    id: 7,
    name: "Shiba Inu",
    image: "https://images.pexels.com/photos/4587979/pexels-photo-4587979.jpeg?auto=compress&cs=tinysrgb&w=800",
    category: "sedang",
    badge: "Populer",
    rating: "4.9",
    price: 8500000,
    oldPrice: 9800000,
    sold: 22,
    stock: 2,
    age: "3 Bulan",
    vaccine: "Vaksin Lengkap + Microchip",
    coatColor: "Red Sesame / Cream",
    adultSize: "Sedang (8 – 11 kg)",
    shedding: "Sedang (Rontok musiman)",
    temperament: "Mandiri, Sangat Bersih, Setia",
    traits: { friendly: 80, energy: 80, trainable: 76, grooming: 55 },
    desc: "Ras asli Jepang berwajah mirip rubah mungil dengan ekor melingkar khas. Terkenal super bersih seperti kucing, tidak berbau badan, dan sangat setia pada pemiliknya."
  },
  {
    id: 8,
    name: "Siberian Husky",
    image: "https://images.pexels.com/photos/9809399/pexels-photo-9809399.jpeg?auto=compress&cs=tinysrgb&w=800",
    category: "besar",
    badge: "Populer",
    rating: "4.9",
    price: 5800000,
    oldPrice: 6900000,
    sold: 29,
    stock: 4,
    age: "2.5 Bulan",
    vaccine: "Vaksin E4 & Obat Cacing",
    coatColor: "Grey & White / Black & White",
    adultSize: "Besar (18 – 27 kg)",
    shedding: "Tinggi (Bulu tebal double-coat)",
    temperament: "Gagah, Ramah, Ekspresif",
    traits: { friendly: 92, energy: 96, trainable: 75, grooming: 80 },
    desc: "Anakan Husky bermata cerah dengan corak masker wajah simetris dan bulu lebat menawan. Terbiasa di ruangan sejuk, berstamina prima, dan sangat suka berinteraksi."
  },
  {
    id: 9,
    name: "French Bulldog",
    image: "https://images.pexels.com/photos/33163395/pexels-photo-33163395.jpeg?auto=compress&cs=tinysrgb&w=800",
    category: "kecil",
    badge: "Ready Adopt",
    rating: "4.9",
    price: 6800000,
    oldPrice: 7900000,
    sold: 19,
    stock: 3,
    age: "3 Bulan",
    vaccine: "Vaksin E4 & Obat Cacing",
    coatColor: "Fawn / Pied / Cream",
    adultSize: "Kecil – Padat (9 – 12 kg)",
    shedding: "Rendah (Bulu pendek licin)",
    temperament: "Tenang, Manja, Minim Gonggongan",
    traits: { friendly: 93, energy: 62, trainable: 82, grooming: 45 },
    desc: "French Bulldog bertubuh kekar mungil dengan telinga kelelawar khas. Tidak butuh olahraga berat dan jarang menggonggong sehingga sangat nyaman untuk hunian indoor."
  },
  {
    id: 10,
    name: "Maltese",
    image: "https://images.pexels.com/photos/26201109/pexels-photo-26201109.jpeg?auto=compress&cs=tinysrgb&w=800",
    category: "kecil",
    badge: "Ready Adopt",
    rating: "4.9",
    price: 4400000,
    oldPrice: 5200000,
    sold: 24,
    stock: 5,
    age: "2 Bulan",
    vaccine: "Vaksin E4 & Vitamin Bulu",
    coatColor: "Putih Bersih (Pure White)",
    adultSize: "Mini (2.5 – 4 kg)",
    shedding: "Sangat Rendah (Hipoalergenik)",
    temperament: "Lembut, Manja, Elegan",
    traits: { friendly: 94, energy: 70, trainable: 85, grooming: 85 },
    desc: "Maltese berbulu putih halus seperti kapas dengan mata bulat hitam yang menggemaskan. Sangat manja, senang dipeluk, dan minim rontok untuk dipelihara di dalam ruangan."
  },
  {
    id: 11,
    name: "Samoyed",
    image: "https://images.pexels.com/photos/19774830/pexels-photo-19774830.jpeg?auto=compress&cs=tinysrgb&w=800",
    category: "besar",
    badge: "Ready Adopt",
    rating: "5.0",
    price: 7800000,
    oldPrice: 9000000,
    sold: 15,
    stock: 2,
    age: "3 Bulan",
    vaccine: "Vaksin Lengkap + Obat Cacing",
    coatColor: "Putih Salju (Snow White)",
    adultSize: "Besar (20 – 28 kg)",
    shedding: "Tinggi (Bulu putih super lebat)",
    temperament: "Lembut, Ramah, Selalu Tersenyum",
    traits: { friendly: 98, energy: 86, trainable: 84, grooming: 90 },
    desc: "Si awan putih berbulu super tebal dengan ekspresi 'Sammy Smile' yang ikonik. Berkarakter lembut, sabar dengan anak-anak, dan perawatannya terjaga di ruangan sejuk."
  },
  {
    id: 12,
    name: "Dachshund",
    image: "https://images.pexels.com/photos/9082859/pexels-photo-9082859.jpeg?auto=compress&cs=tinysrgb&w=800",
    category: "kecil",
    badge: "Ready Adopt",
    rating: "4.8",
    price: 3200000,
    oldPrice: 3900000,
    sold: 21,
    stock: 6,
    age: "2 Bulan",
    vaccine: "Vaksin E4 & Obat Cacing",
    coatColor: "Black & Tan / Cokelat Red",
    adultSize: "Kecil (5 – 9 kg)",
    shedding: "Rendah (Bulu pendek mengilap)",
    temperament: "Berani, Lucu, Mudah Dirawat",
    traits: { friendly: 86, energy: 78, trainable: 80, grooming: 40 },
    desc: "Anjing bertubuh panjang berkaki pendek yang ikonik dan ekspresif. Perawatan bulunya sangat praktis, mudah beradaptasi, dan cocok bagi pemilik anjing pemula."
  }
];

const SERVICES_DATA = [
  {
    icon: "fa-paw",
    title: "Konsultasi Adopsi",
    price: "Gratis Konsultasi",
    desc: "Bantuan pemilihan ras anak anjing sesuai gaya hidup dan ukuran rumah, lengkap dengan panduan persiapan awal."
  },
  {
    icon: "fa-bath",
    title: "Grooming & Spa",
    price: "Mulai Rp 120.000",
    desc: "Mandi sehat, potong kuku, pembersihan telinga, styling bulu rapi, serta perawatan anti kutu dan jamur."
  },
  {
    icon: "fa-house-chimney",
    title: "Pet Hotel & Penitipan",
    price: "Mulai Rp 95.000 / malam",
    desc: "Ruangan ber-AC bersih, jadwal bermain rutin, makanan bergizi, dan update foto/video harian langsung ke WhatsApp."
  },
  {
    icon: "fa-syringe",
    title: "Vaksinasi & Kesehatan",
    price: "Mulai Rp 180.000",
    desc: "Jadwal vaksinasi berkala, pemberian obat cacing, dan pengecekan nutrisi pertumbuhan anak anjing."
  },
  {
    icon: "fa-truck-fast",
    title: "Pengiriman Pet Cargo",
    price: "Dalam & Luar Kota",
    desc: "Layanan antar menggunakan pet cargo berstandar keamanan tinggi agar anak anjing sampai di rumah dengan nyaman."
  },
  {
    icon: "fa-graduation-cap",
    title: "Basic Puppy Training",
    price: "Mulai Rp 450.000",
    desc: "Pelatihan dasar seperti toilet training, perintah duduk (sit), diam (stay), dan pembiasaan sosialisasi sejak dini."
  }
];

const BLOG_DATA = [
  {
    id: 1,
    title: "Manfaat Mengajak Anak Anjing Bermain Setiap Hari",
    date: "18 November 2026",
    category: "Perawatan & Aktivitas",
    image: "https://images.pexels.com/photos/13590585/pexels-photo-13590585.jpeg?auto=compress&cs=tinysrgb&w=600",
    excerpt: "Bermain bukan sekadar hiburan, tapi kunci utama melatih motorik, kecerdasan, dan ikatan emosional dengan anak anjing.",
    content: [
      "Mengajak anak anjing bermain minimal 20–30 menit setiap hari membantu menyalurkan energi berlebih sehingga mereka tidak mudah bosan atau menggigit perabot rumah.",
      "Permainan sederhana seperti lempar bola (fetch) atau tarik tambang lembut (tug of war) efektif melatih koordinasi otot, fokus, dan kepatuhan dasar.",
      "Selain manfaat fisik, waktu bermain rutin juga memperkuat rasa percaya (bonding) anak anjing kepada pemiliknya, membuat mereka tumbuh menjadi anjing dewasa yang ramah dan stabil secara emosional."
    ]
  },
  {
    id: 2,
    title: "Pentingnya Vaksinasi Pertama Untuk Anak Anjing",
    date: "14 November 2026",
    category: "Kesehatan",
    image: "https://images.pexels.com/photos/20182082/pexels-photo-20182082.jpeg?auto=compress&cs=tinysrgb&w=600",
    excerpt: "Kenali jadwal vaksinasi pertama sejak usia 6–8 minggu untuk melindungi anak anjing dari virus berbahaya seperti Parvo dan Distemper.",
    content: [
      "Sistem kekebalan tubuh anak anjing yang baru disapih masih sangat rentan. Vaksinasi pertama umumnya dimulai pada usia 6 hingga 8 minggu untuk melindungi dari penyakit fatal seperti Canine Parvovirus, Distemper, dan Hepatitis.",
      "Pastikan anak anjing dalam kondisi fit (tidak demam, diare, atau muntah) dan sudah diberi obat cacing sebelum jadwal vaksinasi dilakukan.",
      "Di Rumah Puppies & Pets, setiap anakan yang siap adopsi sudah mendapatkan vaksin tahap awal lengkap dengan buku vaksin resmi agar pemilik baru tinggal melanjutkan jadwal booster-nya."
    ]
  },
  {
    id: 3,
    title: "Cara Mengenali Tanda-Tanda Anak Anjing yang Sehat dan Aktif",
    date: "10 November 2026",
    category: "Panduan Adopsi",
    image: "https://images.pexels.com/photos/11380218/pexels-photo-11380218.jpeg?auto=compress&cs=tinysrgb&w=600",
    excerpt: "Sebelum mengadopsi, perhatikan 5 indikator fisik mulai dari kejernihan mata, kondisi hidung, hingga nafsu makan.",
    content: [
      "Anak anjing yang sehat memiliki mata yang jernih dan cerah tanpa kotoran berlebih, hidung yang sedikit lembap (tidak kering pecah-pecah atau berlendir kental), serta telinga yang bersih dan tidak berbau menyengat.",
      "Periksa juga kulit dan bulunya: bulu yang sehat terasa lembut, mengilap, tidak rontok berlebihan, dan bebas dari kutu maupun kerak jamur.",
      "Dari sisi perilaku, anak anjing sehat terlihat responsif saat dipanggil, penasaran dengan lingkungan sekitar, nafsu makannya baik, dan fesesnya berbentuk padat."
    ]
  },
  {
    id: 4,
    title: "Pilihan Makanan Terbaik Untuk Pertumbuhan Anak Anjing",
    date: "5 November 2026",
    category: "Nutrisi",
    image: "https://images.pexels.com/photos/14576470/pexels-photo-14576470.jpeg?auto=compress&cs=tinysrgb&w=600",
    excerpt: "Anak anjing membutuhkan komposisi protein, kalsium, dan DHA lebih tinggi dibanding anjing dewasa. Simak panduan porsinya.",
    content: [
      "Pilih pakan khusus bertuliskan 'Puppy Formula' karena dirancang dengan kadar protein hewani tinggi, kalsium seimbang untuk tulang, serta DHA untuk perkembangan otak.",
      "Untuk anak anjing usia 2–3 bulan, berikan makan 3 hingga 4 kali sehari dalam porsi kecil. Kamu bisa melembutkan dry food (kibble) dengan sedikit air hangat agar lebih mudah dicerna.",
      "Hindari memberikan makanan manusia berbumbu, cokelat, bawang, anggur, atau tulang ayam matang yang mudah pecah dan berbahaya bagi pencernaan."
    ]
  },
  {
    id: 5,
    title: "Tips Merawat Anak Anjing yang Baru Dibawa Pulang",
    date: "1 November 2026",
    category: "Tips Pemula",
    image: "https://images.pexels.com/photos/17880515/pexels-photo-17880515.jpeg?auto=compress&cs=tinysrgb&w=600",
    excerpt: "Minggu pertama adalah masa adaptasi paling krusial. Buat rumah barunya terasa aman dan nyaman sejak hari pertama.",
    content: [
      "Siapkan area tidur khusus yang tenang, alas empuk, mangkuk makan-minum, dan pee pad sebelum anak anjing tiba di rumah.",
      "Pada 2–3 hari pertama, biarkan ia mengenali lingkungan barunya secara perlahan tanpa terlalu banyak orang yang menggendong sekaligus agar tidak stres.",
      "Pertahankan merek makanan yang sebelumnya ia konsumsi minimal selama 1 minggu pertama. Jika ingin mengganti merek pakan, lakukan transisi bertahap selama 5–7 hari agar pencernaannya tetap aman."
    ]
  }
];