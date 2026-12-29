import Banner from "../components/Banner";
import PortfolioSection from "../components/PortfolioSection";
import ScrollWords from "../components/ScrollWords";

export default function HomePage() {
  return (
    <>
      <Banner />
      <section className="gutter bg-sky py-32 sm:py-48">
        <ScrollWords
          className="max-w-[24ch] text-[8vw] font-semibold leading-[1.08] tracking-tight sm:text-[5.2vw]"
          text="In a tiny moment of peace, I found that bliss can be brought to you by places and people. To capture that bliss is the commitment I honor behind the lens, in order to hand over a piece of soul together with the light captured in a still frame."
        />
      </section>
      <PortfolioSection />
    </>
  );
}
