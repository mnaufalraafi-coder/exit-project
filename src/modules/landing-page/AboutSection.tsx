
import { Target, ShieldCheck, Users, Eye, Rocket } from "lucide-react";

const benefits = [
  {
    icon: Target,
    title: "Likuiditas Posisi Investasi",
    description:
      "Memungkinkan investor keluar dari posisi investasi sebelum jatuh tempo dengan menghubungkan pihak penjual dan pembeli posisi.",
  },
  {
    icon: ShieldCheck,
    title: "Proses Transparan & Terstruktur",
    description:
      "Setiap tahap negosiasi dan take-over tercatat dengan jelas sehingga memberikan kejelasan bagi kedua belah pihak.",
  },
  {
    icon: Users,
    title: "Ekosistem Investor Terhubung",
    description:
      "Menjembatani investor yang ingin melepas posisi dengan investor yang mencari peluang di pasar P2P Lending dan SCF.",
  },
];

const teamMembers = [
  {
    name: "Raisa Ramadhani",
    role: "Scrum Master",
    initials: "RR",
  },
  {
    name: "Nazwa Reviana",
    role: "System Analyst",
    initials: "NR",
  },
  {
    name: "Wiji Sejati",
    role: "UI / UX Designer",
    initials: "WS",
  },
  {
    name: "M. Naufal Raafi",
    role: "Vibe Coder",
    initials: "NR",
  },
  {
    name: "Fikri Fadhillah Juanda",
    role: "QA / Tester",
    initials: "FF",
  },
];

export default function AboutSection() {
  return (
    <section id="tentang" className="py-20 md:py-28 bg-ivory">
      <div className="max-w-7xl mx-auto px-6 md:px-12">

        {/* ABOUT EXIT */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <p className="text-gold-dark font-semibold text-sm tracking-widest uppercase mb-3">
            Tentang EXIT
          </p>

          <h2 className="text-3xl md:text-4xl font-bold text-navy mb-6">
            Mengenal Lebih Dekat EXIT
          </h2>

          <p className="text-text-secondary text-base md:text-lg leading-relaxed">
            EXIT merupakan platform perantara pasar sekunder yang
            mempertemukan investor dalam proses take-over posisi investasi
            pada instrumen P2P Lending dan Securities Crowdfunding (SCF).
            Melalui EXIT, investor memiliki kesempatan untuk mengalihkan
            posisi investasinya sebelum jatuh tempo kepada investor lain
            secara lebih fleksibel, transparan, dan terstruktur.
          </p>
        </div>

        {/* BENEFITS */}
        <div className="mb-24">
          <div className="text-center mb-12">
            <p className="text-gold-dark font-semibold text-sm tracking-widest uppercase mb-3">
              Our Advantages
            </p>

            <h3 className="text-2xl md:text-3xl font-bold text-navy">
              Mengapa Memilih EXIT?
            </h3>

            <p className="text-text-secondary text-sm md:text-base mt-3 max-w-2xl mx-auto">
              EXIT hadir untuk memberikan alternatif pengelolaan posisi
              investasi yang lebih fleksibel melalui ekosistem pasar sekunder.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {benefits.map((item, index) => (
              <div
                key={index}
                className="bg-exit-white rounded-2xl border border-border p-8 hover:shadow-md hover:-translate-y-1 transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-xl bg-gold/10 flex items-center justify-center mb-5">
                  <item.icon className="w-6 h-6 text-gold-dark" />
                </div>

                <h4 className="text-lg font-bold text-navy mb-3">
                  {item.title}
                </h4>

                <p className="text-text-secondary text-sm leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* VISION AND MISSION */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-24">
          {/* VISION */}
          <div className="bg-navy rounded-2xl p-8 md:p-10 text-white">
            <div className="w-12 h-12 rounded-xl bg-gold/15 flex items-center justify-center mb-6">
              <Eye className="w-6 h-6 text-gold" />
            </div>

            <p className="text-gold font-semibold text-sm tracking-widest uppercase mb-3">
              Our Vision
            </p>

            <h3 className="text-2xl font-bold mb-4">
              Visi Kami
            </h3>

            <p className="text-white/80 leading-relaxed text-sm md:text-base">
              Menjadi platform pasar sekunder yang menghubungkan investor
              dalam menciptakan ekosistem investasi yang lebih fleksibel,
              transparan, dan mudah diakses.
            </p>
          </div>

          {/* MISSION */}
          <div className="bg-exit-white rounded-2xl border border-border p-8 md:p-10">
            <div className="w-12 h-12 rounded-xl bg-gold/10 flex items-center justify-center mb-6">
              <Rocket className="w-6 h-6 text-gold-dark" />
            </div>

            <p className="text-gold-dark font-semibold text-sm tracking-widest uppercase mb-3">
              Our Mission
            </p>

            <h3 className="text-2xl font-bold text-navy mb-4">
              Misi Kami
            </h3>

            <ul className="space-y-3 text-text-secondary text-sm md:text-base leading-relaxed">
              <li className="flex gap-3">
                <span className="text-gold-dark font-bold">01.</span>
                <span>
                  Memfasilitasi proses pengalihan posisi investasi sebelum
                  jatuh tempo.
                </span>
              </li>

              <li className="flex gap-3">
                <span className="text-gold-dark font-bold">02.</span>
                <span>
                  Membangun proses transaksi yang transparan dan terstruktur
                  bagi investor.
                </span>
              </li>

              <li className="flex gap-3">
                <span className="text-gold-dark font-bold">03.</span>
                <span>
                  Menghubungkan investor dengan peluang investasi melalui
                  ekosistem pasar sekunder.
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* OUR TEAM */}
        <div>
          <div className="text-center mb-12">
            <p className="text-gold-dark font-semibold text-sm tracking-widest uppercase mb-3">
              Meet The People Behind EXIT
            </p>

            <h3 className="text-2xl md:text-3xl font-bold text-navy">
              Our Team
            </h3>

            <p className="text-text-secondary text-sm md:text-base mt-3 max-w-xl mx-auto">
              Di balik pengembangan EXIT, terdapat tim yang bekerja sama
              dengan peran dan tanggung jawab masing-masing untuk
              menghadirkan solusi investasi yang lebih fleksibel.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {teamMembers.map((member) => (
              <div
                key={member.name}
                className="bg-exit-white border border-border rounded-2xl p-6 text-center hover:shadow-md hover:-translate-y-1 transition-all duration-300"
              >
                <div className="w-20 h-20 mx-auto rounded-full bg-navy flex items-center justify-center mb-5 border-4 border-gold/20">
                  <span className="text-xl font-bold text-gold">
                    {member.initials}
                  </span>
                </div>

                <h4 className="text-sm font-bold text-navy leading-relaxed">
                  {member.name}
                </h4>

                <p className="text-xs font-semibold text-gold-dark mt-2">
                  {member.role}
                </p>

                <div className="w-8 h-1 rounded-full bg-gold mx-auto mt-4" />
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
