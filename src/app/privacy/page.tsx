import type { Metadata } from "next";
import { brand, owner } from "@/config/brand";
import { BackLink } from "@/components/BackLink";
import { unbroken } from "@/components/ui";
import { KEEP_DAYS } from "@/lib/analytics/visitor";

export const metadata: Metadata = { title: "Privacy" };

/** Facts behind this text: docs/analytics.md, supabase/migrations and docs/decisions.md. Change them together. */
export default function PrivacyPage() {
  return (
    <main className="flex flex-col gap-5 px-5 pt-3 pb-10">
      <header className="flex flex-wrap items-center gap-3">
        <BackLink />
        <h1 className="text-xl">Privacy</h1>
      </header>

      <section className="card flex flex-col gap-2">
        <h2 className="text-lg">In het kort</h2>
        <ul className="flex list-disc flex-col gap-1 pl-5">
          <li>Zonder account blijft je voortgang op je eigen apparaat. We meten wel hoe je de app gebruikt, tenzij je dat uitzet.</li>
          <li>{unbroken("Wat je typt, gaat alleen naar een AI-dienst als jij daar ja op zegt.")}</li>
          <li>We verkopen je gegevens niet, tonen geen advertenties en volgen je niet op andere sites.</li>
          <li>Je kunt je account zelf verwijderen, met alles wat erin staat.</li>
        </ul>
      </section>

      <Part title="Wie zijn wij?">
        <p>
          {brand.name} is van {owner.name} (handelsnaam {owner.tradeName}, KvK-nummer {owner.kvk}). {owner.name} is
          verantwoordelijk voor je gegevens. Vragen? Mail naar <MailLink />.
        </p>
      </Part>

      <Part title="Wat we bewaren in je account">
        <p>
          Je e-mailadres, je wachtwoord (versleuteld, wij kunnen het niet lezen), je voornaam als je die invult, je keuzes in de app, je XP, je reeks, hoe lang je vandaag oefende, welke extra eindes je vond, en per level wanneer je het deed en hoe goed het ging. Ook je keuze over de dagelijkse herinnering en wanneer we die stuurden. En als je ja zegt: de koppeling voor onze metingen.
        </p>
        <p>{unbroken("Supabase, waar je account staat, bewaart ook je IP-adres en het type browser waarmee je inlogt.")}</p>
        <p>
          {unbroken("Dat is nodig om je account te laten werken. We bewaren het tot je je account verwijdert. Dat kan bij Instellingen. Je e-mailadres en wachtwoord zijn verplicht voor een account. Zonder account kun je alleen het eerste level doen.")}
        </p>
      </Part>

      <Part title="Wat op je apparaat blijft">
        <p>
          Je leerdoel, de vragen die je nog herhaalt, welke AI-hulp je koos, je thema en geluid en het nummer voor onze metingen. Ook je voortgang, je andere keuzes, je oefentijd van vandaag en de extra eindes die je vond: zonder account staan die alleen hier, met een account ook in je account. En een cookie die onthoudt dat je bent ingelogd. We gebruiken geen cookies voor advertenties.
        </p>
      </Part>

      <Part title="AI-feedback, alleen als je ja zegt">
        <p>
          {unbroken("Bij “Jouw beurt” gaat de tekst van je prompt naar een AI-model bij Cloudflare, samen met de opdracht en of je kantoorwerk doet of studeert. Niet je naam, je e-mailadres of je account. Cloudflare bewaart de tekst niet na het antwoord en traint er geen AI mee.")}{" "}
          Wij bewaren hem ook niet.
        </p>
        <p>Zeg je nee, dan kijkt onze eigen server je tekst na, zonder AI. Ook dan bewaren we hem niet.</p>
        <p>{unbroken("Typ zelf liever geen namen of andere persoonsgegevens. AI-feedback uitzetten kan altijd bij Instellingen.")}</p>
      </Part>

      <Part title="Meten hoe de app gebruikt wordt">
        <p>Dit meten we:</p>
        <ul className="flex list-disc flex-col gap-1 pl-5">
          <li>via wat voor soort link je binnenkomt (bijvoorbeeld van LinkedIn of een collega)</li>
          <li>welke levels je doet, wat je goed hebt en wat je kiest</li>
          <li>of je de app doorstuurt en of je terugkomt</li>
          <li>of aanmelden en inloggen lukt en of er iets stukgaat</li>
        </ul>
        <p>
          {unbroken("Dat doen we omdat we de app willen verbeteren (ons gerechtvaardigd belang). We meten nooit wat je typt, je naam of je e-mailadres.")}
        </p>
        <p>
          Je apparaat krijgt daarvoor een willekeurig nummer. Dat vervalt na {KEEP_DAYS} dagen. </p>
        <p>
          Alleen als je bij Instellingen “Help {brand.name} beter maken” aanzet, koppelen we het aan je account. Dan tellen we je op al je apparaten als één persoon, ook met wat je op dit apparaat al deed. Het nummer blijft dan bestaan tot je de koppeling uitzet of je account verwijdert. De metingen zelf worden na ongeveer een jaar gewist. Stop je met de koppeling, dan blijft wat al gemeten is tot die tijd staan, maar niet meer gekoppeld aan je account.
        </p>
        <p>
          {unbroken("Je kunt het meten uitzetten bij Instellingen, op elk apparaat apart. Storingen op onze server en hoe goed de AI-feedback werkt, tellen we altijd, zonder nummer of tekst.")}
        </p>
      </Part>

      <Part title="Mail">
        <p>
          Je krijgt mail als je je wachtwoord vergeet, en een dagelijkse herinnering als je die aanzet. Onder elke
          herinnering staat een link om te stoppen. We houden niet bij of je een mail opent.
        </p>
      </Part>

      <Part title="Wie ons helpt">
        <p>We gebruiken deze bedrijven. Zij krijgen daarbij gegevens van je:</p>
        <ul className="flex list-disc flex-col gap-1 pl-5">
          <li>
            <strong>Supabase</strong>: je account en voortgang. Die staan in Frankfurt.
          </li>
          <li>
            <strong>Vercel</strong>{unbroken(": laat de app draaien. Onze server staat in Frankfurt, maar je verzoek kan via een ander land lopen. Vercel ziet je IP-adres en bewaart technische logboeken kort.")}
          </li>
          <li>
            <strong>Cloudflare</strong>{unbroken(": de AI-feedback. Kan op servers buiten Europa draaien.")}
          </li>
          <li>
            <strong>PostHog</strong>: de metingen. Die staan in Frankfurt.
          </li>
          <li>
            <strong>Resend</strong>{unbroken(": verstuurt de mail. Bewaart je e-mailadres en de mail, met je voornaam als je die invulde, 30 dagen in de Verenigde Staten.")}
          </li>
        </ul>
        <p>
          {unbroken("Deze bedrijven zijn Amerikaans of werken met Amerikaanse bedrijven. Komen gegevens buiten Europa terecht, dan gelden de standaardafspraken van de Europese Commissie of het EU-VS-privacykader. Wil je weten wat voor welk bedrijf geldt? Mail naar")} <MailLink />.
        </p>
      </Part>

      <Part title="Jouw rechten">
        <p>
          Je mag je gegevens inzien, laten verbeteren, laten wissen en meenemen. Je mag ook vragen of we ze tijdelijk niet gebruiken, en je mag bezwaar maken.
          Een ja kun je altijd weer intrekken. Mail naar <MailLink />, dan krijg je binnen een maand antwoord.
        </p>
        <p>
          Komen we er samen niet uit? Dan kun je een klacht indienen bij de{" "}
          <a className="underline" href="https://www.autoriteitpersoonsgegevens.nl">
            Autoriteit Persoonsgegevens
          </a>
          .
        </p>
      </Part>

      <Part title="Leeftijd">
        <p>{brand.name} is voor mensen vanaf 16 jaar.</p>
      </Part>

      <p className="text-sm text-ink-muted">
        Laatst gewijzigd op 25 december 2026. Verandert er iets belangrijks, dan zeggen we dat in de app.
      </p>
    </main>
  );
}

function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-lg">{unbroken(title)}</h2>
      {children}
    </section>
  );
}

function MailLink() {
  return (
    <a className="break-words underline" href={`mailto:${owner.email}`}>
      {owner.email}
    </a>
  );
}
