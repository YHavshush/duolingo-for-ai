import type { Metadata } from "next";
import Link from "next/link";
import { Mascot } from "@/components/Mascot";
import { brand, owner } from "@/config/brand";
import { START_LINK } from "@/lib/start";
import s from "./kort.module.css";
import { Phone } from "./Phone";
import antwoord from "./screens/antwoord.png";
import keuze from "./screens/keuze.png";
import oefenen from "./screens/oefenen.png";
import plan from "./screens/plan.png";
import route from "./screens/route.png";
import voorbeeld from "./screens/voorbeeld.png";

/** The public landing page: one line, one button into the app, one idea per block. */
export const metadata: Metadata = {
  title: { absolute: `${brand.name}: ${brand.tagline}` },
  description: brand.description,
};

const fanSizes = "(min-width: 600px) 280px, 60vw";

/** `show` is how much of the phone stands above the panel's lower edge, in phone widths. */
const blocks: {
  title: string;
  text: string;
  src: typeof plan;
  alt: string;
  tone: string;
  show: number;
  bar?: string;
  foot?: string;
}[] = [
  {
    title: "Je leert door te doen",
    text: "Je kiest, vult in en verbetert. Daarna zie je meteen waarom iets klopt.",
    src: oefenen,
    foot: "#ddf5e7",
    alt: "Scherm uit de app: je bouwt een prompt door voor elk vak het sterkste stuk te kiezen.",
    tone: s.blue,
    show: 1.66,
  },
  {
    title: "Met voorbeelden die je kent",
    text: "Van je werk of van je studie. Jij kiest.",
    src: keuze,
    alt: "Scherm uit de app: de vraag wat bij je past, met de keuzes ik werk op kantoor en ik studeer.",
    tone: s.yellow,
    show: 1.76,
  },
  {
    title: "Elke dag een klein stapje",
    text: "22 levels, van wat AI is tot goed vragen, bijsturen en checken.",
    src: plan,
    alt: "Scherm uit de app: je plan, met 22 levels en wat je na hoeveel dagen kunt.",
    tone: s.green,
    show: 1.68,
  },
];

export default function KortPage() {
  return (
    <main className={s.page}>
      <div className={s.first}>
        <header className={s.top}>
          <span className={s.logo}>
            <span className={s.tile}>
              <Mascot pose="idle" decorative className={s.mini} />
            </span>
            {brand.name}
          </span>
          <Link href="/inloggen" className={s.link}>
            Inloggen
          </Link>
        </header>

        <div className={s.hero}>
          <div className={s.intro}>
            <h1>Leer AI makkelijk</h1>
            <p className={s.lead}>
              <span>Korte lessen van een paar minuten.</span> <span>In het Nederlands, voor werk en studie.</span>
            </p>
            <Link href={START_LINK} className={s.btn}>
              Begin gratis
            </Link>
            <p className={s.small}>Je eerste les doe je zonder account.</p>
          </div>

          <div className={s.fan}>
            <Phone
              src={voorbeeld}
              alt="Scherm uit de app: een voorbeeld van een gesprek met een AI-assistent."
              sizes={fanSizes}
              className={`${s.side} ${s.left}`}
            />
            <Phone
              src={antwoord}
              foot="#ddf5e7"
              alt="Scherm uit de app: een goed beantwoorde vraag met uitleg waarom."
              sizes={fanSizes}
              eager
              className={s.front}
            />
            <Phone
              src={route}
              bar="#fff6e0"
              foot="#f3efe6"
              alt="Scherm uit de app: het leerpad met drie levels gedaan en het volgende level klaar om te starten."
              sizes={fanSizes}
              className={`${s.side} ${s.right}`}
            />
          </div>
        </div>
      </div>

      <div className={s.blocks}>
        {blocks.map((block) => (
          <section key={block.title} className={s.block}>
            <div className={s.words}>
              <h2>{block.title}</h2>
              <p>{block.text}</p>
            </div>
            <div className={`${s.panel} ${block.tone}`} style={{ "--show": block.show } as React.CSSProperties}>
              <Phone
                src={block.src}
                bar={block.bar}
                foot={block.foot}
                alt={block.alt}
                sizes="(min-width: 900px) 270px, 230px"
                className={s.shown}
              />
            </div>
          </section>
        ))}
      </div>

      <section className={s.end}>
        <span className={s.round}>
          <Mascot pose="proud" decorative className={s.big} />
        </span>
        <h2>Klaar voor je eerste les?</h2>
        <p>Die duurt ongeveer 3 minuten.</p>
        <Link href={START_LINK} className={s.btn}>
          Begin gratis
        </Link>
      </section>

      <footer className={s.foot}>
        <p>
          {brand.name} is een app van {owner.name} (handelsnaam {owner.tradeName}, KvK {owner.kvk}).
        </p>
        <Link href="/privacy" className={s.link}>
          Privacy
        </Link>
      </footer>
    </main>
  );
}
