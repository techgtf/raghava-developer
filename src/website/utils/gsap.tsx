import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { SplitText } from "gsap/SplitText";

let isRegistered = false;

export const registerGSAP = () => {
  if (typeof window === "undefined") return;
  if (isRegistered) return;

  gsap.registerPlugin(
    ScrollTrigger,
    ScrollToPlugin,
    MotionPathPlugin,
    SplitText,
  );
  isRegistered = true;
};

// Auto-register on client
if (typeof window !== "undefined") {
  registerGSAP();
}

export { gsap, ScrollTrigger, SplitText };
