import Hero from "../components/Hero";
import Services from "../components/Services";
import Masters from "../components/Masters";
import Works from "../components/Works";
import Booking from "../components/Booking";
import Club from "../components/Club";
import Location from "../components/Location";
import Footer from "../components/Footer";
import { getCatalog } from "../lib/db";
import { ADDRESS } from "../lib/data";

export const revalidate = 60;

export default async function Home() {
  const { services, masters } = await getCatalog();
  const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const ld = {
    "@context": "https://schema.org", "@type": "HairSalon", name: "Blade Club", url: site, image: `${site}/opengraph-image`, priceRange: "300–1300 ₴",
    address: { "@type": "PostalAddress", streetAddress: "Тут може бути ваша адреса", addressLocality: "Київ", addressCountry: "UA" },
    openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], opens: "10:00", closes: "21:00" }],
    description: `Барбершоп: ${ADDRESS}`,
  };
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <Hero />
      <div className="blade-line" aria-hidden />
      <Services services={services} />
      <Masters masters={masters} />
      <Works />
      <div className="blade-line" aria-hidden />
      <Booking services={services} masters={masters} />
      <Club />
      <Location />
      <Footer />
    </main>
  );
}
