import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight, CalendarCheck, ChartNoAxesColumn, Check, Dumbbell, FileText, Lock, Mail, Menu, Plus, Search, ShieldCheck, Users, Wallet,
} from "lucide-react";
import { poppins } from "@/app/fonts";
import s from "./Landing.module.css";

const NAV = [
  { href: "#features", label: "Features" },
  { href: "#roles", label: "Roles" },
  { href: "#how", label: "How it works" },
  { href: "#pricing", label: "Pricing" },
];

const STATS = [
  { value: "10", label: "tools in one app" },
  { value: "2", label: "roles: admin and manager" },
  { value: "0", label: "data shared between gyms" },
  { value: "21+", label: "days a month marks an active member" },
];

// Sample data for the product previews
const MEMBERS = [
  { initials: "HR", name: "Hamza Raza", no: "#1042", active: true },
  { initials: "AK", name: "Ayesha Khan", no: "#1038", active: true },
  { initials: "BA", name: "Bilal Ahmed", no: "#0997", active: false },
];
const MONTHS = [["Jul", true], ["Aug", true], ["Sep", true], ["Oct", true], ["Nov", true], ["Dec", false]] as const;
const DAYS = "PPAPPCPPPAPPCPPPPAPCP".split("");
const SERVICES = [["Strength training", "Rs 3,000"], ["Cardio", "Rs 2,000"], ["Personal trainer", "Rs 5,000"]];
const LOG = [
  { who: "Ali", what: "(manager) added member #1042", at: "10:24" },
  { who: "Sara", what: "(admin) edited #0988", at: "09:51" },
  { who: "Ali", what: "(manager) recorded a payment", at: "09:12" },
];
const REVENUE = [["Jul", 46], ["Aug", 58], ["Sep", 52], ["Oct", 70], ["Nov", 78], ["Dec", 92]] as const;

const SECURITY = [
  { Icon: ShieldCheck, title: "Separate data for every gym", text: "Each gym sees only its own members, payments and staff." },
  { Icon: Lock, title: "Encrypted NIC numbers", text: "ID numbers are stored encrypted, not as plain text." },
  { Icon: Mail, title: "Verified sign-up", text: "Gyms confirm their email. Passwords reset by emailed link." },
];

const STEPS = [
  { title: "Register your gym", text: "Sign up with your gym’s email and confirm it from your inbox." },
  { title: "Set up services and staff", text: "Add the services you offer with their prices, then create logins for your managers." },
  { title: "Add members, start check-ins", text: "Give each member a number. They check in with it from day one, and fees are tracked every month." },
];

const PLAN = [
  "Member profiles and instant search",
  "Admin and manager logins",
  "Fees, payment proof and attendance",
  "Analytics and activity log",
];

const FAQ = [
  { q: "Can other gyms see my members?", a: "No. Every gym sees only its own members, payments and staff. Nothing is shared between businesses." },
  { q: "What can a manager do?", a: "Managers add and view members, record fees and mark attendance. Only admins can edit or delete." },
  { q: "What counts as an active member?", a: "A member who checks in on 21 or more days in a month." },
  { q: "Which files work as payment proof?", a: "JPG, PNG or PDF. Attach one to any payment and open it again whenever you need it." },
  { q: "Is fingerprint check-in coming?", a: "It’s on the roadmap. Today, members check in by typing their membership number." },
];

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className={s.eyebrow}>{children}</p>;
}

function Hero() {
  return (
    <section className={s.hero} aria-label="Introduction">
      <div className={s.heroPhoto}>
        <Image src="/landing/athlete.jpg" alt="Athlete doing a pull-up in a gym, seen from behind" fill preload sizes="(max-width: 1000px) 100vw, 64vw" />
      </div>

      <header className={s.header}>
        <Link href="/" className={s.logo}>
          <Image src="/logo-light.png" alt="AthleteCore" width={795} height={160} loading="eager" />
        </Link>
        <nav className={s.nav} aria-label="Main">
          <span className={s.navIcon} aria-hidden="true"><Dumbbell size={22} /></span>
          {NAV.map((n) => <a key={n.href} href={n.href}>{n.label}</a>)}
        </nav>
        <div className={s.headerActions}>
          <Link href="/login" className={s.signIn}>Sign in</Link>
          <Link href="/signup" className={`${s.pill} ${s.headerCta}`}>Register your gym</Link>
          <details className={s.menu}>
            <summary aria-label="Menu"><Menu size={22} aria-hidden="true" /></summary>
            <nav aria-label="Mobile">
              {NAV.map((n) => <a key={n.href} href={n.href}>{n.label}</a>)}
              <Link href="/login">Sign in</Link>
              <Link href="/signup">Register your gym</Link>
            </nav>
          </details>
        </div>
      </header>

      <div className={s.heroText}>
        <p className={s.marker}><span>01</span><i aria-hidden="true" /><span>Gym management platform</span></p>
        <div className={s.chip}>
          <span className={s.chipIcons} aria-hidden="true">
            <span><Users size={16} /></span><span><Wallet size={16} /></span><span><CalendarCheck size={16} /></span><span><ChartNoAxesColumn size={16} /></span>
          </span>
          <span>10 tools, one dashboard</span>
          <span className={s.chipSecond}>Admin &amp; manager roles</span>
        </div>
        <h1>Train members,<br />not spreadsheets.</h1>
        <p className={s.lead}>AthleteCore keeps members, monthly fees, attendance and staff in one place, so your day goes to the gym floor, not paperwork.</p>
        <div className={s.actions}>
          <Link href="/signup" className={`${s.pill} ${s.pillLarge}`}>Register your gym<ArrowRight size={20} aria-hidden="true" /></Link>
          <a href="#how" className={s.textLink}>See how it works</a>
        </div>
      </div>
      <p className={s.giant} aria-hidden="true">Gyms get<br />stronger</p>
    </section>
  );
}

function About() {
  return (
    <section id="about">
      <div className={`${s.wrap} ${s.about}`}>
        <div>
          <Eyebrow>About</Eyebrow>
          <h2>One place for your whole front desk</h2>
          <p className={s.intro}>AthleteCore replaces the attendance register, the fee notebook and the spreadsheet. Owners and staff work from the same up-to-date record of every member.</p>
          <dl className={s.stats}>
            {STATS.map((stat) => (
              <div key={stat.label}><dt>{stat.label}</dt><dd>{stat.value}</dd></div>
            ))}
          </dl>
        </div>
        <div className={s.gymPhoto}>
          <Image src="/landing/gym.jpg" alt="Gym floor with benches and rows of dumbbells" fill sizes="(max-width: 1000px) 100vw, 600px" />
          <div className={s.checkIn} aria-hidden="true">
            <p>Today’s check-in</p>
            <div>
              <span className={s.avatar}>HR</span>
              <span><strong>Hamza Raza</strong><small>Member #1042</small></span>
              <span className={s.tag}>Present</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Features() {
  return (
    <section id="features" className={s.tint}>
      <div className={s.wrap}>
        <div className={s.sectionHead}>
          <div>
            <Eyebrow>Features</Eyebrow>
            <h2>Everything you need to run your gym</h2>
          </div>
          <p>From the first check-in of the morning to the monthly numbers, every job at the front desk has its place.</p>
        </div>

        <div className={s.cards}>
          <article className={`${s.card} ${s.cardWide}`}>
            <div>
              <h3>Members, found in a second</h3>
              <p>Phone, address, date of birth and membership number in one profile. Search by name, phone or number as you type. NIC numbers are stored encrypted.</p>
            </div>
            <div className={s.preview} aria-hidden="true">
              <p className={s.search}><Search size={17} />Search name, phone or number</p>
              {MEMBERS.map((m) => (
                <div key={m.no} className={s.memberRow}>
                  <span className={s.avatar}>{m.initials}</span>
                  <strong>{m.name}</strong><span>{m.no}</span>
                  <span className={m.active ? s.tag : `${s.tag} ${s.tagOff}`}>{m.active ? "Active" : "Inactive"}</span>
                </div>
              ))}
            </div>
          </article>

          <article className={s.card}>
            <div aria-hidden="true">
              <div className={s.months}>
                {MONTHS.map(([month, paid]) => (
                  <div key={month} className={paid ? undefined : s.unpaid}><span>{month}</span><strong>{paid ? "Paid" : "Unpaid"}</strong></div>
                ))}
              </div>
              <p className={s.proof}><FileText size={18} /><strong>proof-november.pdf</strong><span>attached</span></p>
            </div>
            <div>
              <h3>Fees you never lose track of</h3>
              <p>Every month since joining shows Paid or Unpaid. Attach a JPG, PNG or PDF as proof and open it whenever you need it.</p>
            </div>
          </article>

          <article className={s.card}>
            <div aria-hidden="true">
              <div className={s.days}>
                {DAYS.map((d, i) => <span key={i} data-day={d}>{d}</span>)}
              </div>
              <p className={s.legend}><span><strong>P</strong> Present</span><span><strong>A</strong> Absent</span><span><strong>C</strong> Gym closed</span></p>
            </div>
            <div>
              <h3>Check-in by membership number</h3>
              <p>Members type their number to check in. Their calendar fills with P or A, and closed days are marked for the whole gym.</p>
            </div>
          </article>

          <article className={s.card}>
            <div className={s.list} aria-hidden="true">
              {SERVICES.map(([name, price]) => <p key={name}><span>{name}</span><strong>{price}</strong></p>)}
              <p className={s.total}><span>Monthly total</span><strong>Rs 10,000</strong></p>
            </div>
            <div>
              <h3>Your services, your prices</h3>
              <p>Add what your gym offers. Each member’s monthly total follows the services they pick, or use one gym-wide fee.</p>
            </div>
          </article>

          <article className={s.card}>
            <div className={`${s.list} ${s.log}`} aria-hidden="true">
              {LOG.map((l) => <p key={l.at}><i /><span><strong>{l.who}</strong> {l.what}</span><time>{l.at}</time></p>)}
            </div>
            <div>
              <h3>Staff logins and an activity log</h3>
              <p>Create manager logins in seconds, and see who added, edited or deleted what, and when.</p>
            </div>
          </article>

          <article className={`${s.card} ${s.owners}`}>
            <div>
              <Eyebrow>For owners</Eyebrow>
              <h3>Know your numbers every month</h3>
              <p>Revenue received, new members and active members for the last 12 months, laid out so you can read them at a glance.</p>
              <div className={s.numbers} aria-hidden="true">
                <p><span>Revenue this month</span><strong>Rs 92,000</strong></p>
                <p><span>Active members</span><strong>64</strong></p>
                <p><span>New members</span><strong>9</strong></p>
              </div>
            </div>
            <div className={s.chart} aria-hidden="true">
              {REVENUE.map(([month, height]) => (
                <div key={month}><i style={{ height: `${height}%` }} /><span>{month}</span></div>
              ))}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

function Roles() {
  return (
    <section id="roles">
      <div className={s.wrap}>
        <div className={s.roles}>
          <div>
            <p className={s.rolesTag}>Roles</p>
            <h2>One gym.<br />Two kinds of access.</h2>
            <p>Sign in with your gym account, then pick who you are. Owners keep full control. Front desk staff get exactly what they need for the day.</p>
          </div>
          <div className={s.roleCards}>
            <article>
              <p>Owners and head staff</p>
              <h3>Admin</h3>
              <ul><li>Add, edit and delete members</li><li>Create manager logins</li><li>Analytics and the activity log</li><li>Services, fees and settings</li></ul>
            </article>
            <article>
              <p>Front desk staff</p>
              <h3>Manager</h3>
              <ul><li>Add and view members</li><li>Record fees and payment proof</li><li>Mark attendance</li><li className={s.cant}>Can’t edit or delete</li></ul>
            </article>
          </div>
        </div>
        <div className={s.security}>
          {SECURITY.map(({ Icon, title, text }) => (
            <div key={title}><span aria-hidden="true"><Icon size={20} /></span><div><h3>{title}</h3><p>{text}</p></div></div>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  return (
    <section id="how" className={s.tint}>
      <div className={s.wrap}>
        <Eyebrow>How it works</Eyebrow>
        <h2>Up and running in three steps</h2>
        <ol className={s.steps}>
          {STEPS.map((step, i) => (
            <li key={step.title}>
              <p className={s.marker} aria-hidden="true"><span>0{i + 1}</span><i /></p>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Pricing() {
  return (
    <section id="pricing">
      <div className={`${s.wrap} ${s.pricing}`}>
        <div className={s.plan}>
          <Eyebrow>Pricing</Eyebrow>
          <h2>One plan. Every feature.</h2>
          <p className={s.price}><strong>Rs 29,999</strong> per month</p>
          <ul>
            {PLAN.map((item) => <li key={item}><span aria-hidden="true"><Check size={14} strokeWidth={3.2} /></span>{item}</li>)}
          </ul>
          <Link href="/signup" className={s.pill}>Register your gym</Link>
        </div>
        <div id="faq" className={s.faq}>
          <Eyebrow>FAQ</Eyebrow>
          <h2>Questions, answered</h2>
          <div>
            {FAQ.map(({ q, a }, i) => (
              <details key={q} open={i === 0}>
                <summary>{q}<span aria-hidden="true"><Plus size={18} strokeWidth={2.4} /></span></summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section>
      <div className={`${s.wrap} ${s.final}`}>
        <div>
          <div className={s.finalPhoto}><Image src="/landing/gym.jpg" alt="" fill sizes="(max-width: 1344px) 100vw, 1344px" /></div>
          <h2>Ready to run a stronger gym?</h2>
          <p>Register your gym, add your services and start checking members in today.</p>
          <div className={s.actions}>
            <Link href="/signup" className={`${s.pill} ${s.pillLarge}`}>Register your gym<ArrowRight size={20} aria-hidden="true" /></Link>
            <Link href="/login" className={`${s.pill} ${s.pillLarge} ${s.pillGlass}`}>Sign in</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className={s.footer}>
      <div>
        <Image src="/logo.png" alt="AthleteCore" width={795} height={160} />
        <nav aria-label="Footer">
          <a href="#features">Features</a>
          <a href="#how">How it works</a>
          <a href="#pricing">Pricing</a>
          <a href="#faq">FAQ</a>
          <Link href="/login">Sign in</Link>
        </nav>
        <p>© 2026 AthleteCore</p>
      </div>
    </footer>
  );
}

export default function Landing() {
  return (
    <div className={`${poppins.className} ${s.page}`}>
      <main>
        <Hero />
        <About />
        <Features />
        <Roles />
        <HowItWorks />
        <Pricing />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}
