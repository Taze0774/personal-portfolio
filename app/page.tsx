import Hero from "@/components/Hero";
import About from "@/components/About";
import Skills from "@/components/Skills";
import Projects from "@/components/Projects";
import Achievements from "@/components/Achievements";
import Contact from "@/components/Contact";
import SectionNav from "@/components/SectionNav";
import BackgroundDesign from "@/components/BackgroundDesign";
import AsciiBackground from "@/components/AsciiBackground";
import LevelProgressBar from "@/components/hud/LevelProgressBar";

export default function Home() {
  return (
    <>
      <AsciiBackground />
      <Hero />
      <div className="relative isolate z-10">
        <BackgroundDesign />
        <SectionNav />
        <About />
        <Skills />
        <Projects />
        <Achievements />
        <Contact />
      </div>
      <LevelProgressBar />
    </>
  );
}
