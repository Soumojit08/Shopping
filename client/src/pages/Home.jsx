import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import Hero from "@/components/home/Hero";
import HousePillars from "@/components/home/HousePillars";
import NewArrivals from "@/components/home/NewArrivals";
import CategoryTriptych from "@/components/home/CategoryTriptych";
import HousePhilosophy from "@/components/home/HousePhilosophy";
import NewsletterBand from "@/components/home/NewsletterBand";

const Home = () => {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex-1">
        <Hero />
        <HousePillars />
        <NewArrivals />
        <CategoryTriptych />
        <HousePhilosophy />
        <NewsletterBand />
      </main>

      <Footer />
    </div>
  );
};

export default Home;
