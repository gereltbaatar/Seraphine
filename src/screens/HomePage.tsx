import {
  Banner,
  Categories,
  ContinueReading,
  HeroCarousel,
  NewReleases,
  ThisSeason,
} from "@/components/home";
import { Footer } from "@/components/navigation";
import { getFeatured } from "@/data";

const HomePage = async () => {
  // Featured manga are fetched on the server and passed to the carousel.
  // ContinueReading fetches its own data client-side from localStorage progress.
  const featured = await getFeatured();

  return (
    <>
      <main className="flex w-full flex-col">
        <HeroCarousel featured={featured} />
        <ContinueReading />
        <Categories />
        <NewReleases />
        <Banner />
        <ThisSeason />
      </main>
      <Footer />
    </>
  );
};

export default HomePage;
