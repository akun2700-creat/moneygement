import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Bell,
  Check,
  PiggyBank,
  Receipt,
  Scale,
  ShieldCheck,
  Sparkles,
  Target,
  Wallet,
  Zap,
} from "lucide-react";
import { Logo } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme-toggle";
import { DemoButton } from "@/components/landing/demo-button";
import { formatMoney } from "@/lib/format";
import { PRO_PRICE_MONTHLY } from "@/lib/plan";

const FEATURES = [
  { icon: Wallet, title: "Multi-akun & dompet", desc: "Gabungkan saldo bank, e-wallet, tunai, dan investasi dalam satu tampilan." },
  { icon: Zap, title: "Catat super cepat", desc: "Tambah transaksi kurang dari 10 detik. Fokus ke kebiasaan, bukan ribetnya." },
  { icon: PiggyBank, title: "Budget bulanan", desc: "Atur limit per kategori, dapat peringatan saat mendekati batas." },
  { icon: Scale, title: "Net worth tracking", desc: "Pantau aset dikurangi utang, lengkap dengan grafik pertumbuhan." },
  { icon: BarChart3, title: "Analitik & insight", desc: "Lihat ke mana uangmu pergi dan dapat saran otomatis tiap bulan." },
  { icon: Target, title: "Tujuan keuangan", desc: "Dana darurat, beli laptop, liburan — lacak progres tiap tujuan." },
  { icon: Receipt, title: "Scan struk (Pro)", desc: "Foto struk, biarkan AI mengisi jumlah, merchant, dan kategori." },
  { icon: Bell, title: "Transaksi berulang", desc: "Gaji, cicilan, dan langganan tercatat otomatis tiap periode." },
];

const FEATURE_CHIPS = [
  "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  "bg-pink-500/10 text-pink-600 dark:text-pink-400",
  "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
];

const STEPS = [
  { n: 1, title: "Daftar & atur tujuan", desc: "Buat akun, pilih mata uang IDR, dan tentukan tujuan keuanganmu." },
  { n: 2, title: "Tambahkan akun & catat", desc: "Masukkan saldo awal tiap akun, lalu catat pemasukan & pengeluaran." },
  { n: 3, title: "Pahami & rencanakan", desc: "Lihat dashboard, ikuti insight, dan capai tujuan finansialmu." },
];

const TESTIMONIALS = [
  { name: "Dina, Fresh Graduate", quote: "Akhirnya tahu ke mana gaji pertama habis. Sekarang dana daruratku jalan terus tiap bulan." },
  { name: "Bagus, Freelancer", quote: "Income-ku naik turun, Moneygement bantu aku lihat cashflow dan pisahin biaya kerja." },
  { name: "Sarah & Raka, Pasangan Muda", quote: "Budget rumah tangga jadi kelihatan. Cicilan dan tagihan nggak lagi nyelip." },
];

const FAQS = [
  { q: "Apakah Moneygement gratis?", a: "Ya. Paket Free mencakup 3 akun, 100 transaksi/bulan, dashboard, dan budgeting. Upgrade ke Pro untuk fitur tak terbatas." },
  { q: "Apakah data keuangan saya aman?", a: "Privasi adalah prioritas. Setiap pengguna hanya bisa melihat datanya sendiri, dengan Row Level Security di sisi server saat terhubung ke akun." },
  { q: "Bisakah dipakai untuk e-wallet & paylater?", a: "Tentu. Moneygement dibuat untuk Indonesia — ada tipe e-wallet, paylater, cicilan, kos, reksa dana, emas, dan lainnya." },
  { q: "Apakah harus install aplikasi?", a: "Tidak. Moneygement adalah web app mobile-first, bisa dibuka langsung dari browser HP maupun laptop." },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Logo />
          <nav className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex">
            <a href="#fitur" className="hover:text-foreground">Fitur</a>
            <a href="#cara" className="hover:text-foreground">Cara Kerja</a>
            <Link href="/pricing" className="hover:text-foreground">Harga</Link>
            <a href="#faq" className="hover:text-foreground">FAQ</a>
          </nav>
          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            <Link href="/login">
              <Button variant="ghost" size="sm">Masuk</Button>
            </Link>
            <Link href="/signup">
              <Button variant="gradient" size="sm">Mulai Gratis</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-24 left-1/2 size-[520px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
        <div
          className="grid-bg pointer-events-none absolute inset-x-0 top-0 -z-10 opacity-50"
          style={{
            height: "520px",
            maskImage: "linear-gradient(180deg, black, transparent)",
            WebkitMaskImage: "linear-gradient(180deg, black, transparent)",
          }}
        />
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 lg:grid-cols-2 lg:py-24">
          <div className="animate-fade-in">
            <Badge className="mb-4">
              <Sparkles className="mr-1 size-3" /> Money tracker untuk Indonesia
            </Badge>
            <h1 className="text-4xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl">
              Kelola uang <span className="text-primary">tanpa ribet.</span>
            </h1>
            <p className="mt-4 max-w-md text-lg text-muted-foreground">
              Catat pemasukan, pantau pengeluaran, atur budget, dan lihat
              perkembangan asetmu dalam satu dashboard simpel.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/signup">
                <Button variant="gradient" size="xl" className="gap-2 hover:shadow-glow">
                  Mulai Gratis <ArrowRight className="size-4" />
                </Button>
              </Link>
              <DemoButton size="xl" variant="outline" />
            </div>
            <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
              <ShieldCheck className="size-4 text-primary" />
              Gratis selamanya untuk fitur dasar · Tanpa kartu kredit
            </p>
            <div className="mt-8 flex items-center gap-6 text-xs text-muted-foreground">
              <div>
                <div className="num text-xl font-bold text-foreground">10k+</div>
                pengguna aktif
              </div>
              <div className="h-8 w-px bg-border" />
              <div>
                <div className="num text-xl font-bold text-foreground">Rp4,2T</div>
                tercatat
              </div>
              <div className="h-8 w-px bg-border" />
              <div>
                <div className="num text-xl font-bold text-foreground">4.8★</div>
                Play Store
              </div>
            </div>
          </div>
          <HeroPreview />
        </div>
      </section>

      {/* Problem */}
      <section className="border-y bg-card/40">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-center text-2xl font-bold tracking-tight sm:text-3xl">
            Uang terasa cepat habis, tapi nggak tahu ke mana?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-muted-foreground">
            Kamu nggak sendirian. Ini masalah yang Moneygement bantu selesaikan.
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {[
              { t: "Saldo tersebar", d: "Bank, GoPay, OVO, tunai, reksa dana — semua terpisah dan susah dijumlah." },
              { t: "Lupa budget", d: "Niat hemat, tapi tahu-tahu sudah kebablasan di tengah bulan." },
              { t: "Tanpa gambaran", d: "Nggak ada laporan bulanan, jadi sulit ambil keputusan finansial." },
            ].map((p) => (
              <div key={p.t} className="rounded-xl border bg-card p-5">
                <p className="font-semibold text-foreground">{p.t}</p>
                <p className="mt-1.5 text-sm text-muted-foreground">{p.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="fitur" className="mx-auto max-w-6xl px-4 py-16 lg:py-24">
        <div className="text-center">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Semua yang kamu butuh untuk sehat finansial
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
            Dari catat harian sampai net worth — semuanya dalam satu tempat.
          </p>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f, i) => (
            <div key={f.title} className="card-hover rounded-2xl border bg-card p-5">
              <span
                className={`flex size-10 items-center justify-center rounded-xl ${
                  FEATURE_CHIPS[i % FEATURE_CHIPS.length]
                }`}
              >
                <f.icon className="size-5" />
              </span>
              <p className="mt-3 font-semibold text-foreground">{f.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="cara" className="border-y bg-card/40">
        <div className="mx-auto max-w-6xl px-4 py-16 lg:py-24">
          <h2 className="text-center text-2xl font-bold tracking-tight sm:text-3xl">
            Mulai dalam 3 langkah
          </h2>
          <div className="mt-12 grid gap-8 sm:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.n} className="text-center">
                <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
                  {s.n}
                </span>
                <p className="mt-4 font-semibold text-foreground">{s.title}</p>
                <p className="mt-1.5 text-sm text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-6xl px-4 py-16 lg:py-24">
        <h2 className="text-center text-2xl font-bold tracking-tight sm:text-3xl">
          Dipercaya oleh berbagai kalangan
        </h2>
        <div className="mt-12 grid gap-5 sm:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <figure key={t.name} className="rounded-xl border bg-card p-5">
              <blockquote className="text-sm text-foreground">“{t.quote}”</blockquote>
              <figcaption className="mt-4 text-sm font-medium text-muted-foreground">
                — {t.name}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Pricing teaser */}
      <section className="border-y bg-card/40">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Harga sederhana, mulai gratis
          </h2>
          <p className="mt-3 text-muted-foreground">
            Pakai gratis selamanya, atau buka semua fitur Pro mulai{" "}
            <span className="font-semibold text-foreground">
              {formatMoney(PRO_PRICE_MONTHLY)}/bulan
            </span>
            .
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <Link href="/pricing">
              <Button size="lg" variant="outline">Lihat semua paket</Button>
            </Link>
            <Link href="/signup">
              <Button size="lg">Mulai Gratis</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl px-4 py-16 lg:py-24">
        <h2 className="text-center text-2xl font-bold tracking-tight sm:text-3xl">
          Pertanyaan umum
        </h2>
        <div className="mt-10 space-y-3">
          {FAQS.map((f) => (
            <details key={f.q} className="group rounded-xl border bg-card p-4">
              <summary className="cursor-pointer list-none font-medium text-foreground">
                {f.q}
              </summary>
              <p className="mt-2 text-sm text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-20">
        <div className="rounded-3xl bg-gradient-to-br from-primary to-emerald-600 p-10 text-center text-primary-foreground sm:p-16">
          <h2 className="text-3xl font-bold tracking-tight">
            Track your money, plan your future.
          </h2>
          <p className="mx-auto mt-3 max-w-md text-primary-foreground/90">
            Ambil kendali atas keuanganmu hari ini. Gratis, cepat, dan dibuat
            untuk kamu.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <Link href="/signup">
              <Button size="lg" variant="secondary">Mulai Gratis</Button>
            </Link>
            <DemoButton size="lg" variant="outline" className="border-white/40 bg-transparent text-white hover:bg-white/10" />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row">
          <Logo />
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Moneygement. Dibuat untuk pengguna Indonesia.
          </p>
        </div>
      </footer>
    </div>
  );
}

function HeroPreview() {
  return (
    <div className="animate-fade-in rounded-2xl border bg-card p-5 shadow-xl">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">Total saldo</p>
        <Badge variant="success">+12%</Badge>
      </div>
      <p className="mt-1 text-3xl font-bold tracking-tight">{formatMoney(13750000)}</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-emerald-500/10 p-3">
          <p className="text-xs text-muted-foreground">Pemasukan</p>
          <p className="font-semibold text-emerald-600 dark:text-emerald-400">
            {formatMoney(9500000)}
          </p>
        </div>
        <div className="rounded-xl bg-rose-500/10 p-3">
          <p className="text-xs text-muted-foreground">Pengeluaran</p>
          <p className="font-semibold text-rose-600 dark:text-rose-400">
            {formatMoney(4280000)}
          </p>
        </div>
      </div>
      <div className="mt-4 space-y-2.5">
        {[
          { c: "Makan & Minum", p: 78, color: "bg-orange-500" },
          { c: "Transportasi", p: 45, color: "bg-blue-500" },
          { c: "Langganan", p: 92, color: "bg-rose-500" },
        ].map((b) => (
          <div key={b.c}>
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-muted-foreground">{b.c}</span>
              <span className="font-medium">{b.p}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div className={`h-full rounded-full ${b.color}`} style={{ width: `${b.p}%` }} />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center gap-2 rounded-xl bg-primary/10 p-3 text-sm">
        <Check className="size-4 text-primary" />
        <span className="text-foreground">Sisa budget bulan ini {formatMoney(1250000)}</span>
      </div>
    </div>
  );
}
