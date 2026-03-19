import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import SystemStatus from '../components/SystemStatus';
import Stats from '../components/Stats';
import MiniAnalytics from '../components/MiniAnalytics';
import LiveDemo from '../components/LiveDemo';
import AIPipeline from '../components/AIPipeline';
import About from '../components/About';
import HowItWorks from '../components/HowItWorks';
import Technologies from '../components/Technologies';
import Contact from '../components/Contact';
import Footer from '../components/Footer';

const Home = () => {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <SystemStatus />
        <Stats />
        <MiniAnalytics />
        <LiveDemo />
        <AIPipeline />
        <About />
        <HowItWorks />
        <Technologies />
        <Contact />
      </main>
      <Footer />
    </>
  );
};

export default Home;
