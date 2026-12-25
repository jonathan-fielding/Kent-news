import type { Metadata } from "next";
import { ArticleHead, Section } from "@/components/ui";
import { publisher, site, sources } from "@/lib/config";

export const metadata: Metadata = { title: "Privacy" };

/** Change this whenever the wording below changes. */
const UPDATED = "25 December 2026";

const link = "underline underline-offset-4";

export default function Privacy() {
  const ratings = sources["food-hygiene"];
  return (
    <>
      <ArticleHead section="Privacy" title="We don’t track you" byline={`Last updated ${UPDATED}`}>
        There are no accounts, cookies, adverts or analytics here. This page covers the little personal
        information that is involved in running the site.
      </ArticleHead>
      <div className="gutter py-12">
        <div className="grid max-w-prose gap-12 [&_p+p]:mt-4 [&_ul+p]:mt-4 [&_ul]:mt-4 [&_ul]:grid [&_ul]:list-disc [&_ul]:gap-2 [&_ul]:pl-5">
          <Section title="Who we are">
            <p>
              {site.name} is run by {publisher.name}, who is responsible for the personal information described
              here. For anything about privacy, email {publisher.email}.
            </p>
          </Section>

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

          <Section title="Our legal reason">
            <p>
              We rely on legitimate interests: running a secure, working website, and making public information about
              local food businesses easier to find.
            </p>
          </Section>

          <Section title="Your rights">
            <p>You can ask us to:</p>
            <ul>
              <li>give you a copy of the personal information we hold about you</li>
              <li>correct it, delete it or limit how we use it</li>
              <li>stop using it, if you object to our reasons</li>
            </ul>
            <p>
              Email {publisher.email}. We will reply within one month. If a rating or business name is wrong at the
              source, the council that carried out the inspection will also need to correct it.
            </p>
          </Section>

          <Section title="Complaints">
            <p>
              If you are unhappy with how we have used your information, email us first. We will acknowledge your
              complaint within 30 days, look into it and tell you the outcome. You can also{" "}
              <a className={link} href="https://ico.org.uk/make-a-complaint/">complain to the Information Commissioner</a>,
              the UK’s data protection regulator.
            </p>
          </Section>
        </div>
      </div>
    </>
  );
}
