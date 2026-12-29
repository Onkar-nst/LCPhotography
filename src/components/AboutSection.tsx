import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import ScrollWords from "./ScrollWords";
import away from "../assets/hero-away.jpg";
import toward from "../assets/About_image.jpg";

const story = [
  "I'm an Italian-based freelance photographer with a deep hunger for travelling to new places and learning new languages, constantly dancing with the inconsistency that prevents me from actually learning any of them.",
  "At the beginning of my photography journey landscapes were my main subjects and I stuck with it for a few years. Then a shift happened and people's mind and soul got me more and more fascinated, which caused my lens to move toward portrait and street photography—and my readings to be mainly psychology and philosophy themed.",
  "During middle school I was introduced to photography by my father, who never gave up his life-long passion for this art and tried to pass down to me part of his extensive knowledge (which my teenager stubbornness promptly rejected).",
  "Fast forward a few years, I am now devoted to being a conscious witness of the beauty inside and outside of us and hopefully make you aware of the wonders we often overlook. With my ever-evolving life plans and interests, I find myself consistent in my wish to provide soulful stills that will accompany my clients and my loved ones through their journey, as a sweet reminder to allow some blissfulness into our heart.",
];

export default function About() {
  const body = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: body, offset: ["start 0.6", "end end"] });
  // Reading turns Lucia around: the colour portrait opens over the one facing away.
  const clipPath = useTransform(scrollYProgress, [0, 0.75], ["circle(14% at 50% 45%)", "circle(85% at 50% 45%)"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.25, 1]);

  return (
    <section id="about" className="bg-sky pb-28 pt-36 sm:pt-44">
      <div className="gutter">
        <motion.h1
          className="display text-[24vw] sm:text-[19vw]"
          initial={{ fontStretch: "125%", opacity: 0 }}
          animate={{ fontStretch: "75%", opacity: 1 }}
          transition={{ duration: 1.2, delay: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
        >
          About Me
        </motion.h1>
        <p className="mt-6 text-lg font-medium">Based in Italy</p>
      </div>

      <div ref={body} className="gutter mt-14 grid gap-10 md:grid-cols-2 md:gap-16 lg:mt-20">
        <div className="z-10 md:sticky md:top-24 md:h-[calc(100vh-8rem)]">
          <div className="relative h-[60vh] overflow-hidden bg-ink md:h-full">
            <motion.img style={{ scale }} src={away} alt="" className="absolute inset-0 h-full w-full object-cover object-[84%_50%]" />
            <motion.div style={{ clipPath }} className="absolute inset-0">
              <motion.img style={{ scale }} src={toward} alt="Portrait of Lucia Calderini looking up at the sky" className="h-full w-full object-cover object-[50%_50%]" />
            </motion.div>
          </div>
        </div>
        <div className="space-y-16 md:space-y-[28vh] md:py-[18vh]">
          {story.map((text) => (
            <ScrollWords key={text} text={text} className="max-w-[34ch] text-2xl font-medium leading-snug lg:text-[1.75rem]" />
          ))}
        </div>
      </div>
    </section>
  );
}
