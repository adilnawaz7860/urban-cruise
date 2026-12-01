import { siteConfig } from "@/lib/config";

export interface LegalSection {
  heading: string;
  text?: string;
  items?: string[];
}

export function LegalPage({
  title,
  intro,
  sections,
}: {
  title: string;
  intro: string;
  sections: LegalSection[];
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
      <p className="mt-4 leading-relaxed text-muted-foreground">{intro}</p>

      <div className="mt-10 space-y-8">
        {sections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-xl font-bold">{section.heading}</h2>
            {section.text && (
              <p className="mt-3 leading-relaxed text-muted-foreground">{section.text}</p>
            )}
            {section.items && (
              <ul className="mt-3 list-disc space-y-1.5 pl-5 leading-relaxed text-muted-foreground">
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        ))}

        <section>
          <h2 className="text-xl font-bold">Contact Us</h2>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            {siteConfig.name}, {siteConfig.address}
            <br />
            Phone:{" "}
            <a href={`tel:${siteConfig.phoneRaw}`} className="text-primary hover:underline">
              {siteConfig.phone}
            </a>
            <br />
            Email:{" "}
            <a href={`mailto:${siteConfig.email}`} className="text-primary hover:underline">
              {siteConfig.email}
            </a>
          </p>
        </section>
      </div>
    </div>
  );
}
