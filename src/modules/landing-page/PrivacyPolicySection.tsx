
import {
    ShieldCheck,
    Database,
    FileText,
    Share2,
    LockKeyhole,
    Archive,
    UserRoundCheck,
    Cookie,
    RefreshCw,
    Mail,
    CheckCircle2,
    Eye,
} from "lucide-react";

const policyItems = [
    {
        id: "pendahuluan",
        title: "Pendahuluan",
        icon: ShieldCheck,
        paragraphs: [
            "EXIT (Early Investment Take Over) merupakan platform perantara yang memfasilitasi proses pengalihan posisi investasi sebelum jatuh tempo pada instrumen P2P Lending dan Securities Crowdfunding (SCF).",
            "EXIT menghargai privasi dan berkomitmen menjaga kerahasiaan, keamanan, serta perlindungan data pribadi setiap pengguna. Kebijakan Privasi ini menjelaskan jenis informasi yang dikumpulkan, tujuan penggunaannya, serta cara pengelolaannya.",
            "Dengan melakukan registrasi dan menggunakan layanan EXIT, pengguna dianggap telah membaca dan memahami ketentuan dalam Kebijakan Privasi ini.",
        ],
    },
    {
        id: "informasi",
        title: "Informasi yang Dikumpulkan",
        icon: Database,
        paragraphs: [
            "EXIT dapat mengumpulkan informasi yang diperlukan untuk proses pendaftaran, verifikasi identitas, pengelolaan akun, serta pelaksanaan layanan. Informasi yang dikumpulkan dapat meliputi:",
        ],
        bullets: [
            "Identitas dan Kontak: nama lengkap, Nomor Induk Kependudukan (NIK), foto KTP, foto verifikasi diri, tanggal lahir, alamat, email aktif, dan nomor telepon.",
            "Informasi Rekening dan Transaksi: nama pemilik rekening, nama bank, nomor rekening, serta riwayat penawaran dan permintaan take-over.",
            "Informasi Investasi: jenis instrumen, nilai posisi investasi, sisa tenor, status pembayaran, dan dokumen pendukung kepemilikan.",
            "Informasi Teknis: jenis perangkat, alamat IP, aktivitas penggunaan, dan log akses yang diperlukan untuk keamanan layanan.",
        ],
    },
    {
        id: "tujuan",
        title: "Tujuan Penggunaan Informasi",
        icon: FileText,
        paragraphs: [
            "Informasi pribadi pengguna digunakan secara proporsional untuk mendukung operasional dan keamanan layanan EXIT. Tujuan penggunaannya meliputi:",
        ],
        bullets: [
            "Membuat, mengelola, dan memverifikasi akun pengguna.",
            "Melakukan verifikasi identitas dan mendukung proses Know Your Customer (KYC) apabila diperlukan.",
            "Memfasilitasi proses penawaran, negosiasi, dan pengalihan posisi investasi.",
            "Mengirimkan pemberitahuan terkait akun, transaksi, dan aktivitas layanan.",
            "Mencegah penipuan, penyalahgunaan akun, serta aktivitas yang tidak sah.",
            "Mengevaluasi dan meningkatkan kualitas, keamanan, serta pengalaman pengguna.",
            "Memenuhi kewajiban hukum dan permintaan resmi dari pihak berwenang.",
        ],
    },
    {
        id: "pembagian",
        title: "Penggunaan & Pembagian Informasi",
        icon: Share2,
        paragraphs: [
            "EXIT tidak menjual data pribadi pengguna kepada pihak ketiga. Informasi hanya dapat dibagikan apabila diperlukan untuk menjalankan layanan, memperoleh persetujuan pengguna, atau memenuhi kewajiban hukum.",
        ],
        bullets: [
            "Pihak yang terlibat dalam proses layanan: informasi tertentu dapat diberikan kepada pihak terkait dalam proses verifikasi atau pengalihan posisi investasi sesuai kebutuhan dan kewenangannya.",
            "Penyedia layanan pendukung: informasi dapat diproses oleh penyedia teknologi, penyimpanan data, keamanan, atau layanan lain yang membantu operasional EXIT.",
            "Pihak berwenang: informasi dapat diberikan apabila diwajibkan oleh peraturan perundang-undangan atau permintaan resmi yang sah.",
            "Persetujuan pengguna: informasi dapat dibagikan untuk tujuan lain apabila pengguna telah memberikan persetujuan yang diperlukan.",
        ],
    },
    {
        id: "keamanan",
        title: "Perlindungan & Keamanan Data",
        icon: LockKeyhole,
        paragraphs: [
            "EXIT berupaya menerapkan langkah-langkah teknis dan organisatoris untuk menjaga data pribadi dari akses, perubahan, pengungkapan, kehilangan, atau penggunaan yang tidak sah.",
        ],
        bullets: [
            "Membatasi akses data hanya kepada pihak yang memiliki kewenangan dan kebutuhan kerja.",
            "Mengupayakan penggunaan sistem pengamanan dan perlindungan informasi dalam pengelolaan layanan.",
            "Menjaga kerahasiaan informasi akun dan data pribadi pengguna.",
            "Melakukan pemantauan terhadap aktivitas yang berpotensi mengganggu keamanan layanan.",
        ],
        note: "Pengguna juga bertanggung jawab menjaga kerahasiaan kata sandi, kode OTP, dan informasi akses akun. EXIT tidak akan meminta pengguna membagikan kata sandi atau kode OTP melalui komunikasi yang tidak resmi.",
    },
    {
        id: "penyimpanan",
        title: "Penyimpanan & Penghapusan Data",
        icon: Archive,
        paragraphs: [
            "Data pribadi disimpan selama diperlukan untuk tujuan pengumpulan dan penggunaan data, pengelolaan akun, pelaksanaan layanan, serta pemenuhan kewajiban hukum yang berlaku.",
            "Apabila data tidak lagi diperlukan, EXIT akan melakukan penghapusan atau tindakan lain sesuai ketentuan yang berlaku, kecuali apabila penyimpanan masih diwajibkan oleh peraturan perundang-undangan.",
            "Permintaan penghapusan data dapat diajukan melalui kanal kontak resmi EXIT. Permintaan tersebut akan ditinjau dengan mempertimbangkan kewajiban hukum dan kebutuhan operasional yang sah.",
        ],
    },
    {
        id: "hak-pengguna",
        title: "Hak Pengguna atas Data Pribadi",
        icon: UserRoundCheck,
        paragraphs: [
            "Pengguna memiliki hak atas data pribadi sesuai ketentuan peraturan perundang-undangan yang berlaku. Hak tersebut antara lain meliputi:",
        ],
        bullets: [
            "Memperoleh informasi mengenai penggunaan data pribadi.",
            "Mengakses dan meminta salinan data pribadi yang dikelola EXIT sesuai ketentuan yang berlaku.",
            "Meminta perbaikan atau pembaruan data pribadi yang tidak akurat.",
            "Meminta penghapusan atau pemusnahan data pribadi sesuai ketentuan yang berlaku.",
            "Menarik persetujuan pemrosesan data apabila pemrosesan didasarkan pada persetujuan dan penarikan tersebut dimungkinkan.",
            "Mengajukan pertanyaan atau keluhan terkait pengelolaan data pribadi.",
        ],
        note: "Pelaksanaan hak pengguna dapat dibatasi apabila terdapat kewajiban hukum atau alasan sah lainnya yang mengharuskan data tetap disimpan atau diproses.",
    },
    {
        id: "cookies",
        title: "Cookies & Teknologi Pelacakan",
        icon: Cookie,
        paragraphs: [
            "EXIT dapat menggunakan cookies atau teknologi serupa untuk mendukung fungsi website, menjaga keamanan sesi pengguna, mengingat preferensi, serta memahami penggunaan layanan.",
            "Pengguna dapat mengatur penggunaan cookies melalui pengaturan browser masing-masing. Namun, penonaktifan cookies tertentu dapat memengaruhi fungsi atau kenyamanan penggunaan website.",
            "Penggunaan teknologi analitik atau pelacakan tambahan, apabila diterapkan, akan dilakukan sesuai tujuan yang relevan dan ketentuan perlindungan data pribadi.",
        ],
    },
    {
        id: "perubahan",
        title: "Perubahan Kebijakan Privasi",
        icon: RefreshCw,
        paragraphs: [
            "EXIT dapat memperbarui Kebijakan Privasi ini dari waktu ke waktu untuk menyesuaikan perkembangan layanan, perubahan proses pengelolaan data, atau ketentuan peraturan perundang-undangan.",
            "Setiap perubahan akan ditampilkan melalui halaman Kebijakan Privasi pada website atau kanal resmi EXIT. Pengguna disarankan untuk memeriksa halaman ini secara berkala.",
            "Tanggal pembaruan terakhir akan dicantumkan pada bagian atas halaman agar pengguna dapat mengetahui versi kebijakan yang berlaku.",
        ],
    },
    {
        id: "kontak",
        title: "Kontak & Pengaduan",
        icon: Mail,
        paragraphs: [
            "Apabila pengguna memiliki pertanyaan, permintaan, atau pengaduan mengenai pengelolaan data pribadi, pengguna dapat menghubungi EXIT melalui kanal komunikasi resmi yang tercantum pada website atau aplikasi EXIT.",
            "Untuk membantu proses penanganan, pengguna disarankan menyampaikan informasi yang relevan mengenai pertanyaan atau permintaan yang diajukan. EXIT akan meninjau dan menindaklanjuti permintaan tersebut sesuai ketentuan yang berlaku.",
        ],
    },
];

const commitments = [
    "Data Terlindungi & Akses Terbatas",
    "Tidak Dijual ke Pihak Ketiga",
    "Hak Akses & Hapus Data Pribadi",
];

export default function PrivacyPolicySection() {
    return (
        <section
            id="kebijakan-privasi"
            className="bg-[#F7F7F5] py-16 md:py-24"
        >
            <div className="max-w-7xl mx-auto px-5 md:px-8">
                {/* HEADER */}
                <div className="text-center max-w-3xl mx-auto mb-12">
                    <div className="w-14 h-14 rounded-2xl bg-[#0B223D] flex items-center justify-center mx-auto mb-5">
                        <ShieldCheck className="w-7 h-7 text-[#D6AD5C]" />
                    </div>

                    <h2 className="text-3xl md:text-5xl font-bold text-[#0B223D] tracking-tight mb-4">
                        KEBIJAKAN PRIVASI
                    </h2>

                    <p className="text-sm md:text-base font-semibold text-[#0B223D]">
                        EXIT – EARLY INVESTMENT TAKE OVER ·{" "}
                        <span className="italic">Your Investment, Your Exit.</span>
                    </p>

                    <p className="text-xs md:text-sm text-gray-500 mt-4">
                        Tanggal Berlaku: 1 Desember 2026
                    </p>

                    <p className="text-gray-500 text-sm md:text-base leading-relaxed mt-4">
                        EXIT menghargai privasi dan keamanan data setiap pengguna.
                        Berikut penjelasan mengenai bagaimana EXIT mengumpulkan,
                        menggunakan, menyimpan, dan melindungi informasi pribadi Anda.
                    </p>
                </div>

                {/* PRIVACY COMMITMENTS */}
                <div className="bg-[#F2F0E9] border border-[#E8D8B6] rounded-2xl px-5 py-5 mb-10">
                    <div className="flex flex-col xl:flex-row xl:items-center gap-4">
                        <div className="flex items-center gap-3 shrink-0">
                            <span className="bg-[#0B223D] text-[#D6AD5C] text-xs font-bold px-4 py-2 rounded-full">
                                Komitmen Kami
                            </span>
                            <span className="text-xs md:text-sm text-gray-500">
                                Standar pengelolaan data pengguna EXIT:
                            </span>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            {commitments.map((item) => (
                                <div
                                    key={item}
                                    className="inline-flex items-center gap-2 bg-[#F8EED9] border border-[#E5D0A8] rounded-full px-3 py-2"
                                >
                                    <CheckCircle2 className="w-4 h-4 text-[#0B223D] shrink-0" />
                                    <span className="text-xs font-semibold text-[#26384D]">
                                        {item}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* POLICY CONTENT */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* TABLE OF CONTENTS */}
                    <aside className="lg:col-span-4">
                        <div className="bg-white border border-[#E5E2DA] rounded-2xl p-5 md:p-6 lg:sticky lg:top-24 shadow-sm">
                            <div className="flex items-center justify-between border-b border-[#E8E5DE] pb-4 mb-3">
                                <h3 className="text-sm font-bold text-[#0B223D] tracking-wide">
                                    DAFTAR ISI KEBIJAKAN
                                </h3>
                                <span className="text-xs font-semibold text-gray-500">
                                    10 Poin
                                </span>
                            </div>

                            <nav className="space-y-1">
                                {policyItems.map((item, index) => (
                                    <a
                                        key={item.id}
                                        href={`#privacy-${item.id}`}
                                        className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-gray-600 hover:bg-[#F8F6F1] hover:text-[#0B223D] transition-colors group"
                                    >
                                        <span className="w-7 h-7 shrink-0 rounded-md bg-[#EAE9E5] text-[#0B223D] flex items-center justify-center text-xs font-bold group-hover:bg-[#D6AD5C]">
                                            {String(index + 1).padStart(2, "0")}
                                        </span>
                                        <span className="font-medium leading-snug">
                                            {item.title}
                                        </span>
                                    </a>
                                ))}
                            </nav>
                        </div>
                    </aside>

                    {/* POLICY CARDS */}
                    <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-5">
                        {policyItems.map((item, index) => {
                            const Icon = item.icon;

                            return (
                                <article
                                    key={item.id}
                                    id={`privacy-${item.id}`}
                                    className="scroll-mt-28 bg-white border border-[#E5E2DA] rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow"
                                >
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="w-10 h-10 shrink-0 rounded-xl bg-[#0B223D] flex items-center justify-center">
                                            <Icon className="w-5 h-5 text-[#D6AD5C]" />
                                        </div>

                                        <div>
                                            <p className="text-xs text-gray-500 font-medium">
                                                Poin {String(index + 1).padStart(2, "0")}
                                            </p>
                                            <h3 className="text-base md:text-lg font-bold text-[#0B223D] leading-snug">
                                                {item.title}
                                            </h3>
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        {item.paragraphs.map((paragraph, paragraphIndex) => (
                                            <p
                                                key={paragraphIndex}
                                                className="text-sm text-gray-600 leading-relaxed"
                                            >
                                                {paragraph}
                                            </p>
                                        ))}
                                    </div>

                                    {item.bullets && (
                                        <ul className="mt-3 space-y-2 border-t border-[#EEECE6] pt-3">
                                            {item.bullets.map((bullet, bulletIndex) => (
                                                <li
                                                    key={bulletIndex}
                                                    className="flex items-start gap-2 text-sm text-gray-600 leading-relaxed"
                                                >
                                                    <span className="w-1.5 h-1.5 rounded-full bg-[#D6AD5C] shrink-0 mt-2" />
                                                    <span>{bullet}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    )}

                                    {item.note && (
                                        <div className="mt-4 bg-[#F8F6F1] border-l-2 border-[#D6AD5C] rounded-r-lg p-3">
                                            <p className="text-xs text-gray-600 leading-relaxed">
                                                {item.note}
                                            </p>
                                        </div>
                                    )}
                                </article>
                            );
                        })}
                    </div>
                </div>

                {/* BOTTOM NOTE */}
                <div className="mt-10 bg-[#0B223D] rounded-2xl p-6 md:p-8 text-center">
                    <Eye className="w-7 h-7 text-[#D6AD5C] mx-auto mb-3" />

                    <h3 className="text-lg md:text-xl font-bold text-white mb-2">
                        Privasi Anda Adalah Prioritas Kami
                    </h3>

                    <p className="text-sm text-white/70 max-w-2xl mx-auto leading-relaxed">
                        EXIT berkomitmen untuk mengelola informasi pribadi secara
                        bertanggung jawab dan transparan. Kami mendorong setiap pengguna
                        untuk memahami kebijakan ini sebelum menggunakan layanan EXIT.
                    </p>
                </div>
            </div>
        </section>
    );
}
