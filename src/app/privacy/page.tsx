import type { Metadata } from "next";
import { Shell } from "@/components/shell";
import { ArticleHead, Section } from "@/components/ui";
import { hygieneSource } from "@/lib/config";

export const metadata: Metadata = { title: "Privacy" };

/** Change this whenever the wording below changes. */
const UPDATED = "28 December 2026";

const link = "underline underline-offset-4";

export default function Privacy() {
  const ratings = hygieneSource;
  return (
    <Shell>
      <ArticleHead section="Privacy" title="We don’t track you" byline={`Last updated ${UPDATED}`}>
        There are no accounts, cookies, adverts or analytics here. This page covers the little personal
        information that is involved in running the site.
      </ArticleHead>
      <div className="gutter py-12">
        <div className="grid max-w-prose gap-12 [&_p+p]:mt-4">
          <Section title="When you visit">
            <p>
              The site is hosted by Vercel, a company in the United States. To send you a page, and to keep the
              service secure, Vercel receives your IP address, the page you asked for and details of your browser.
            </p>
            <p>
              We can see a log of recent requests for about an hour, which we use only to find and fix faults. Vercel
              may keep information for longer for its own purposes, as set out in{" "}
              <a className={link} href="https://vercel.com/legal/privacy-policy">its privacy notice</a>. It says
              it protects information sent from the UK under the UK Extension to the EU-US Data Privacy Framework.
            </p>
            <p>What you type into the search boxes stays in your browser. It is not sent to us.</p>
          </Section>

          <Section title="Names in food hygiene ratings">
            <p>
              We republish ratings from the <a className={link} href={ratings.url}>{ratings.publisher}</a>. Some small
              businesses trade under their owner’s name, so a listing can identify a person. We show the business
              name, type, postcode district, inspection date, rating and inspection scores. We leave out the address.
            </p>
            <p>
              Our pages follow the agency’s register, so a business that leaves it also leaves our listings. We keep
              saved copies of the ratings in a public archive on GitHub, and its older versions remain there.
            </p>
          </Section>

          <Section title="Planning applications">
            <p>
              We write about larger planning applications, using public records gathered by{" "}
              <a className={link} href="https://www.planit.org.uk/">PlanIt</a>. We show the council&apos;s description,
              the site&apos;s address without its postcode, and a map. These can sometimes identify a person. We leave out
              names, and don&apos;t write about works to a single home.
            </p>
            <p>We keep saved copies in a public archive on GitHub, and its older versions remain there.</p>
          </Section>

          <Section title="Maps on planning stories">
            <p>
              The street map on a planning story is loaded from the{" "}
              <a className={link} href="https://osmfoundation.org/">OpenStreetMap Foundation</a>. When you open such a
              page, it receives your IP address, details of your browser and which part of the map you look at, as set out
              in <a className={link} href="https://osmfoundation.org/wiki/Privacy_Policy">its privacy policy</a>.
            </p>
          </Section>

          <Section title="Our legal reason">
            <p>
              We rely on legitimate interests: running a secure, working website, and making public information about
              local food businesses and building plans easier to find.
            </p>
          </Section>

          <Section title="Your rights">
            <p>
              UK law lets you ask for a copy of information about you, have it corrected or deleted, and object to its
              use. The Information Commissioner, the UK’s data protection regulator,{" "}
              <a className={link} href="https://ico.org.uk/for-the-public/">explains these rights</a> and{" "}
              <a className={link} href="https://ico.org.uk/make-a-complaint/">takes complaints</a>.
            </p>
            <p>
              If a planning record is wrong, ask the council to correct it. If a rating or business name is wrong, ask the council that carried out the inspection to correct it. Our
              listings pick up changes to the agency’s register automatically.
            </p>
          </Section>
        </div>
      </div>
    </Shell>
  );
}
