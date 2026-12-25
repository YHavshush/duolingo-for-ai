import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";
import { Mascot } from "@/components/Mascot";
import { brand, owner } from "@/config/brand";
import { Road, Town } from "./art";
import antwoord from "./screens/antwoord.png";
import plan from "./screens/plan.png";
import voorbeeld from "./screens/voorbeeld.png";
import s from "./welkom.module.css";

/** The public landing page: one day, five moments, the app itself, one way in. */
export const metadata: Metadata = {
  title: { absolute: `${brand.name}: ${brand.tagline}` },
  description: brand.description,
};

type Msg = { from: "me" | "ai"; text: React.ReactNode; dim?: boolean };
type Stop = { time: string; where: string; title: string; text: string; chat: Msg[] };

const T = ({ children }: { children: React.ReactNode }) => <mark className={s.taak}>{children}</mark>;
const C = ({ children }: { children: React.ReactNode }) => <mark className={s.context}>{children}</mark>;
const V = ({ children }: { children: React.ReactNode }) => <mark className={s.vorm}>{children}</mark>;

const stops: Stop[] = [
  {
    time: "8:00",
    where: "Werk",
    title: "Je week op een rij",
    text: "Wat speelt er, wie doet wat, en wanneer? In het laatste level maak je zo’n overzicht zelf.",
    chat: [
      { from: "me", text: "Wat moet ik deze week doen?" },
      { from: "ai", dim: true, text: "Dat weet ik niet. Ik ken je agenda en je mails niet." },
      { from: "me", text: <>Maak een <T>weekoverzicht</T> van <C>deze mails en notulen</C>, in <V>5{"\u00a0"}punten</V>, met wie en wanneer.</> },
      { from: "ai", text: "Sanne maakt dinsdag de offerte voor Zuid. Mark levert woensdag de planning van Noord…" },
    ],
  },
  {
    time: "11:00",
    where: "Studie",
    title: "Snappen voor je tentamen",
    text: "Je leert zeggen wat je al weet en hoe je het uitgelegd wilt krijgen.",
    chat: [
      { from: "me", text: "Leg inflatie uit." },
      { from: "ai", dim: true, text: "Inflatie is een stijging van het algemene prijspeil in een economie…" },
      { from: "me", text: <><T>Leg inflatie uit</T> alsof ik het <C>voor het eerst hoor</C>. <V>Met een voorbeeld en 3 oefenvragen</V>.</> },
      { from: "ai", text: "Stel: een brood kost nu €\u00a02 en volgend jaar €\u00a02,20. Voor hetzelfde geld koop je dan minder…" },
    ],
  },
  {
    time: "14:00",
    where: "Werk",
    title: "Die mail die je uitstelt",
    text: "Je leert zeggen wie het leest en hoe het moet klinken.",
    chat: [
      { from: "me", text: "Schrijf een mail over de deadline." },
      { from: "ai", dim: true, text: "Beste [naam], de deadline verschuift naar [datum]." },
      { from: "me", text: <>Schrijf <T>een mail</T> aan een klant die <C>al twee weken wacht</C> op ons rapport. Het wordt donderdag. <V>Kort</V>, met excuses.</> },
      { from: "ai", text: "Beste Karin, sorry dat je zo lang moet wachten. Donderdag heb je het rapport…" },
    ],
  },
  {
    time: "18:00",
    where: "Thuis",
    title: "Wat eten we vanavond?",
    text: "Je oefent met voorbeelden van werk of studie. Wat je leert, gebruik je ook thuis.",
    chat: [
      { from: "me", text: "Geef me een recept." },
      { from: "ai", dim: true, text: "Wat dacht je van spaghetti bolognese?" },
      { from: "me", text: <>Geef me <T>3 recepten</T> voor <C>vier mensen, zonder noten</C>. <V>Binnen 30 minuten klaar</V>.</> },
      { from: "ai", text: "1.\u00a0Romige tomatenpasta. 2.\u00a0Wraps met kip. 3.\u00a0Groentecurry met rijst…" },
    ],
  },
  {
    time: "21:00",
    where: "Altijd",
    title: "Klopt het wel?",
    text: "AI schrijft vlot, ook als het niet klopt. Je leert fouten vinden voordat je iets doorstuurt.",
    chat: [
      { from: "ai", text: <>Het tentamen is op <u>dinsdag 12 januari</u>.</> },
      { from: "me", text: "In het rooster staat dinsdag 19 januari." },
      { from: "ai", text: "Je hebt gelijk, het is dinsdag 19 januari." },
    ],
  },
];

/** Real screens of the app (level 0.1 and the plan after the start questions). Take new ones when those change. */
const screens = [
  { src: voorbeeld, title: "Eerst een voorbeeld", alt: "Scherm uit de app: een voorbeeld van een gesprek met een AI-assistent." },
  { src: antwoord, title: "Dan zelf kiezen, met uitleg", alt: "Scherm uit de app: een goed beantwoorde vraag met uitleg waarom." },
  { src: plan, title: "Je ziet waar je naartoe werkt", alt: "Scherm uit de app: je plan, met 22 levels en wat je na hoeveel dagen kunt." },
];

const questions = [
  ["Moet ik al iets van AI weten?", "Nee. Het eerste level gaat over de vraag wat AI eigenlijk is."],
  ["Heb ik ChatGPT of Copilot nodig?", "Nee, je oefent in de app zelf. Wat je leert, gebruik je daarna in elke AI-assistent: ChatGPT, Copilot, Claude of Gemini."],
  ["Wat kost het?", "Tijdens de testperiode niets."],
  ["Moet ik een account maken?", "Voor het eerste level niet. Wil je verder, dan maak je een gratis account. Zo blijft je voortgang bewaard."],
  ["Wat gebeurt er met wat ik typ?", "Dat gaat alleen naar een AI-dienst als jij daar ja op zegt. Wij bewaren het niet."],
  ["Voor wie is het?", "Voor mensen die op kantoor werken en voor studenten. Je kiest zelf welke voorbeelden je krijgt."],
];

const start = "Probeer Luktie gratis";

export default function WelkomPage() {
  return (
    <main className={s.page}>
      <div className={s.day}>
        <header className={s.hero}>
          <div className={`${s.wrap} ${s.intro}`}>
            <div className={s.top}>
              <span className={s.logo}>
                <Mascot pose="idle" decorative className={s.mini} />
                {brand.name}
              </span>
              <Link href="/inloggen" className={s.link}>
                Inloggen
              </Link>
            </div>
            <h1>Elke dag een beetje handiger met AI</h1>
            <p className={s.lead}>
              {brand.name} is een Nederlandse app met korte oefeningen. Je leert AI gebruiken bij je werk, je studie en thuis.
            </p>
            <Link href="/" className={s.btn}>
              {start}
            </Link>
            <p className={s.small}>Gratis tijdens de test. Je eerste les doe je zonder account.</p>
          </div>
          <Town />
          <Mascot pose="wave" decorative className={s.bot} />
        </header>

        {/* On a phone the road runs along the left side: this brings it there from the middle of the street. */}
        <svg className={s.turn} aria-hidden="true">
          {[
            ["#9fb2ec", 30],
            ["#fff", 24],
            ["#7d97f2", 3],
          ].map(([colour, width]) => (
            <line key={colour} x1="50%" y1="0" x2="58" y2="100%" stroke={String(colour)} strokeWidth={width} strokeLinecap="round" strokeDasharray={width === 3 ? "14 14" : undefined} />
          ))}
        </svg>

        <div className={s.wrap}>
          {stops.map((stop, i) => (
            <section key={stop.time} className={s.stop}>
              <div className={s.head}>
                <p className={s.where}>{stop.where}</p>
                <h2>{stop.title}</h2>
                <p>{stop.text}</p>
                {i === 0 && (
                  <p className={s.key}>
                    In de voorbeelden: <T>taak</T>, <C>context</C> en <V>vorm</V>.
                  </p>
                )}
              </div>
              <div className={s.road}>
                <Road left={i % 2 === 0} end={i === stops.length - 1} />
                <span className={s.node} data-side={i % 2 === 0 ? "left" : "right"}>
                  {stop.time}
                </span>
              </div>
              <div className={s.talk}>
                {stop.chat.map((m, n) => (
                  <Fragment key={n}>
                    {/* A stop with a vague first try says which of the two requests is which. */}
                    {stop.chat[1].dim && m.from === "me" && <p className={s.tag}>{n === 0 ? "Eerst vaag" : "Dan duidelijk"}</p>}
                    <p className={`${s.bubble} ${s[m.from]} ${m.dim ? s.dim : ""}`}>{m.text}</p>
                  </Fragment>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>

      <section className={s.app}>
        <div className={s.wrap}>
          <h2>Zo ziet oefenen eruit</h2>
          <ul className={s.phones} tabIndex={0} aria-label="Schermen uit de app">
            {screens.map(({ src, title, alt }) => (
              <li key={title}>
                <h3>{title}</h3>
                <Image src={src} alt={alt} sizes="(max-width: 820px) 70vw, 320px" className={s.screen} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={s.faq}>
        <div className={s.wrap}>
          <h2>Goed om te weten</h2>
          {questions.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className={s.night}>
        <div className={`${s.wrap} ${s.intro}`}>
          <h2>Morgen weer een paar minuten</h2>
          <p className={s.lead}>22 levels in korte stappen. Je eerste les duurt ongeveer 3 minuten.</p>
          <Link href="/" className={`${s.btn} ${s.white}`}>
            {start}
          </Link>
        </div>
        <Town night />
        <Mascot pose="proud" decorative className={s.bot} />
      </section>

      <footer className={s.foot}>
        <div className={s.wrap}>
          <p>
            {brand.name} is een app van {owner.name} (handelsnaam {owner.tradeName}, KvK {owner.kvk}).
          </p>
          <nav>
            <Link href="/privacy">Privacy</Link>
            <Link href="/inloggen">Inloggen</Link>
          </nav>
        </div>
      </footer>
    </main>
  );
}
