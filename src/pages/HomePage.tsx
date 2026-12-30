import Banner from "../components/Banner";
import FocusReel from "../components/FocusReel";
import FlyThrough from "../components/FlyThrough";
import PhotoWall from "../components/PhotoWall";
import PortfolioSection from "../components/PortfolioSection";
import QuoteScene from "../components/QuoteScene";

export default function HomePage() {
  return (
    <>
      <Banner />
      <QuoteScene />
      <PhotoWall />
      <FocusReel />
      <PortfolioSection />
      <FlyThrough />
    </>
  );
}
