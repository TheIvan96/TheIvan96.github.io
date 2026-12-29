import { Kbd } from "@/components/Kbd";
import { ProjectList } from "@/components/ProjectList";

const section = "border-t-2 border-ink py-12";
const heading = "text-5xl font-extrabold";

// Spec-style header block: the facts a reader needs before deciding to read on.
const facts: [string, React.ReactNode][] = [
  ["Role", "Frontend Chapter Lead"],
  ["Works with", "React, TypeScript, Next.js, Tailwind CSS"],
];

const contacts: [string, string, string?][] = [
  [
    "Email",
    "ivan.esposito.cpl@gmail.com",
    "mailto:ivan.esposito.cpl@gmail.com",
  ],
  [
    "LinkedIn",
    "linkedin.com/in/ivan-esposito",
    "https://it.linkedin.com/in/ivan-esposito",
  ],
  ["GitHub", "github.com/TheIvan96", "https://github.com/TheIvan96"],
];

export default function Home() {
  return (
    <>
      <section aria-labelledby="intro-title" className="band">
        <div className="wrap pt-8 pb-14">
          <h1
            id="intro-title"
            className="border-b-8 border-band-accent print:border-ink pb-6 text-[clamp(3.25rem,13vw,10rem)] leading-[0.9] font-extrabold tracking-[-0.04em]"
          >
            Ivan Esposito
          </h1>
          <p className="measure mt-8 text-2xl leading-snug">
            I am a frontend engineer working with React, TypeScript and Next.js.
            This site collects my projects and how I built them.
          </p>
          <p className="mt-4 print:hidden">
            Try this site with the keyboard: press <Kbd>Tab</Kbd> to start.
          </p>
          <dl className="measure mt-10 grid gap-x-8 gap-y-2 sm:grid-cols-[8rem_1fr]">
            {facts.map(([term, value]) => (
              <div key={term} className="sm:contents">
                <dt className="text-base text-band-muted">
                  {term}
                </dt>
                <dd className="font-bold">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="wrap pt-12">
        <section id="about" aria-labelledby="about-title" className={section}>
          <h2 id="about-title" className={heading}>
            About
          </h2>
          <p className="measure mt-4">
            I have worked in software development for{" "}
            <strong>more than 8 years</strong>. I started as a full-stack
            developer, moved closer to the interface, and now{" "}
            <strong>lead a frontend chapter</strong> while staying{" "}
            <strong>hands-on with code</strong>. I still like to know what
            happens on both sides of a request.
          </p>
          <p className="measure mt-4">
            I like the part of frontend work that people{" "}
            <em>only notice when it is missing</em>: focus that goes where you
            expect, a page that does not jump, a button that answers when you
            press it. You can check how I handle it here: put the mouse aside
            and go through this site <strong>with the keyboard</strong>.
          </p>
          {/* Native disclosure: keyboard, screen reader and find-in-page
              support come from the browser, with no script. */}
          <details className="box measure mt-8 px-5">
            <summary className="cursor-pointer py-3 font-bold">
              Personal life
            </summary>
            <div className="space-y-4 border-t-2 border-ink py-4">
              <p>
                I am Italian and I have worked as a developer since{" "}
                <strong>September 2018</strong>. I have a{" "}
                <strong>bachelor&apos;s degree in computer science</strong>,
                finished with full marks.
              </p>
              <p>
                Most of my free time goes to <strong>music</strong>. I started
                on bass at 15 and later moved to guitar. I am not very good,
                but good enough to <strong>write songs</strong>. I also write
                articles and read about geopolitics.
              </p>
              <p>
                My favourite anime is <cite>Evangelion</cite> and my favourite
                film is <cite>Sogni d&apos;oro</cite> by Nanni Moretti.
              </p>
              <p>
                I like travelling. The places I most want to see are China,
                Madeira and Brazil, the last one <em>on the trail of bossa
                nova</em>.
              </p>
              <p>
                The rest of the time I am with my partner, or with my friends
                doing more or less anything. I also really like to eat.
              </p>
            </div>
          </details>
        </section>

        <section
          id="projects"
          aria-labelledby="projects-title"
          className={section}
        >
          <h2 id="projects-title" className={heading}>
            Projects
          </h2>
          <ProjectList />
        </section>
      </div>

      <section id="contact" aria-labelledby="contact-title" className="band">
        <div className="wrap py-12">
          <h2 id="contact-title" className={heading}>
            Contact
          </h2>
          <dl className="measure mt-6 grid gap-x-8 gap-y-2 sm:grid-cols-[8rem_1fr]">
            {contacts.map(([label, text, href]) => (
              <div key={label} className="sm:contents">
                <dt className="text-base text-band-muted">{label}</dt>
                <dd className="font-bold">
                  {href ? <a href={href}>{text}</a> : text}
                </dd>
              </div>
            ))}
          </dl>
          <h3 className="mt-10 text-xl font-bold">Privacy</h3>
          <p className="measure mt-2 text-base">
            This site sets no cookies and has no analytics or trackers. It is
            hosted on GitHub Pages, so GitHub logs the IP address of each
            visit, as its{" "}
            <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">
              privacy statement
            </a>{" "}
            describes. If you email me, I use your message only to reply.
          </p>
        </div>
      </section>
    </>
  );
}
