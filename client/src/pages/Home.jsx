import Hero from "../components/landing/Hero";
import UpcomingMatches from "../components/landing/UpcomingMatches";
import HowItWorks from "../components/landing/HowItWorks";
import WhyBotolaPass from "../components/landing/WhyBotolaPass";
import Stadiums from "../components/landing/Stadiums";
import StatsStrip from "../components/landing/StatsStrip";
import FinalCta from "../components/landing/FinalCta";

export default function Home() {
  return (
    <>
      <Hero />
      <UpcomingMatches />
      <HowItWorks />
      <WhyBotolaPass />
      <Stadiums />
      <StatsStrip />
      <FinalCta />
    </>
  );
}
