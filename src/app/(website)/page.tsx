import Hero from "@/website/components/home/Hero";
import HomeProjects, {
  HomePreAnimaionItem,
} from "@/website/components/home/HomeProjects";
import HomeTl, { HomeTlItem } from "@/website/components/home/HomeTl";
import { HomeProjectsItem } from "@/website/components/home/HomeProjectsContainer";
import LocationsContainer from "@/website/components/home/Locations/LocationsContainer";
import HomeBlogs, { HomeBlogsProps } from "@/website/components/home/HomeBlogs";
import HomeTestimonials, {
  HomeTestimonialsData,
} from "@/website/components/home/HomeTestimonials";
import CommonContact from "@/website/components/common/footer/CommonContact";
import WebsiteLoader from "@/website/components/WebsiteLoader";
import { getLatestBlogs } from "@/website/utils/getLatestBlogs";
import { getPageMetadata } from "@/website/utils/getPageMetadata";
import Button from "@/website/components/common/Button";

export async function generateMetadata() {
  return getPageMetadata({
    endpoint: "website/page/home",
    path: "",
    fallback: {
      title: "Home",
      description:
        "Explore Raghava's distinctive residential developments across Hyderabad's western corridor, designed around contemporary lifestyles and refined living.",
    },
  });
}

export default async function Home() {
  let latestBlogs;
  try {
    const res = await getLatestBlogs(3);
    latestBlogs = res?.data;
  } catch (err) {
    console.error("Failed to fetch latest blogs for home:", err);
  }
  const heroData = {
    type: "video",
    files: {
      videoSrc: "/home/hero.mp4",
      imageSrc: "/home/thumbnail.png",
      poster: "/home/thumbnail.png",
    },
    heading: {
      main: "If it's rare",
      sub: "It's Raghava",
    },
  };
  const manifestoData = {
    heading: {
      main: "FOR THOSE",
      sub: "BEYOND THE",
      cursive: "Obvious",
    },
    description:
      "We believe distinction begins with a different point of view. The curiosity to question, the taste to choose, the confidence to refine and the conviction to see it through. It is how we think. And, quite naturally, how we build.",
    list: [
      {
        heading: "COOL",
        tag: "ENOUGH TO QUESTION",
        files: {
          image: "/home/manifesto/cool.webp",
        },
      },
      {
        heading: "CULTURED",
        tag: "ENOUGH TO CHOOSE",
        files: {
          image: "/home/manifesto/cultured.webp",
        },
      },
      {
        heading: "CONFIDENT",
        tag: "ENOUGH TO EDIT",
        files: {
          image: "/home/manifesto/proof.webp",
        },
      },
      {
        heading: "CREDIBLE",
        tag: "ENOUGH TO DELIVER",
        files: {
          image: "/home/manifesto/design.webp",
        },
      },
    ],
  };

  const heroWrapperData = {
    hero: heroData,
    manifesto: manifestoData,
  };

  const homeTlData: HomeTlItem[] = [
    {
      files: {
        desktop: "/home/tl/tl1.webp",
        mobile: "/home/tl/tl1mb.webp",
      },
      watermark: "",
      alt: "LEOPARD - Provocateur by Instinct",
      topLine: "The Provocateur",
      tagLine: "LEOPARD - Provocateur by Instinct",
      heading: `“The question mark in a category that makes a question mark an exclamation mark!”`,
    },
    {
      files: {
        desktop: "/home/tl/tl2.webp",
        mobile: "/home/tl/tl2mb.webp",
      },
      watermark: "",
      alt: "BLUE JAY - Connoisseur by Taste",
      topLine: "The Connoissuer",
      tagLine: "BLUE JAY - Connoisseur by Taste",
      heading: `“The eye that refuses to confuse price with taste.”`,
    },
    {
      files: {
        desktop: "/home/tl/tl3.webp",
        mobile: "/home/tl/tl3mb.webp",
      },
      watermark: "",
      alt: "HORSE - Editor by Judgement",
      topLine: "The Editor",
      tagLine: "HORSE - Editor by Judgement",
      heading: `"The editor in a world that keeps adding!”`,
    },
    {
      files: {
        desktop: "/home/tl/tl4.webp",
        mobile: "/home/tl/tl4mb.webp",
      },
      watermark: "",
      alt: "ELEPHANT - Custodian by Conviction",
      topLine: "The Custodian",
      tagLine: "ELEPHANT - Custodian by Conviction",
      heading: `"The one who remembers what was promised after everyone else has left the room.”`,
    },
  ];

  const homeTourData: HomePreAnimaionItem = {
    files: {
      desktop: "/home/tour.mp4",
      mobile: "/home/tour.mp4",
    },
    poster: "/home/tour-poster.png",
    alt: "Home Tour",
    watermark: "Home Tour",
  };

  const homeProjectsData: HomeProjectsItem[] = [
    {
      mediaType: "image",
      files: {
        desktop: "/home/projects/iris_home.webp",
        mobile: "/home/projects/iris_mb.webp",
        videoSrc: "/home/locations/iris.mp4",
        poster: "/home/projects/iiris.webp",
        logo: "/home/projects/iris_logo.png",
      },
      watermark: "Actual Image",
      alt: "Iris project by Raghava",
      location: "Hyderabad",
      name: "Iris",
      slug: "/residential/iris",
    },
    {
      mediaType: "image",
      files: {
        videoSrc: "/home/locations/wave.mp4",
        desktop: "/home/projects/wave_home_.webp",
        mobile: "/home/projects/wave_mb.webp",
        logo: "/home/projects/wave-white.svg",
      },
      watermark: "Actual Image",
      alt: "Wave project by Raghava",
      location: "Hyderabad",
      name: "Wave",
      slug: "/residential/wave",
    },
    {
      mediaType: "image",
      files: {
        videoSrc: "/home/locations/sage.mp4",
        desktop: "/home/projects/sage.png",
        mobile: "/home/projects/sage-mb.png",
        poster: "/home/projects/sage.webp",
        logo: "/home/projects/sage_logo.png",
      },
      watermark: "Actual Image",
      alt: "Sage project by Raghava",
      location: "Hyderabad",
      name: "Sage",
      slug: "/residential/sage",
    },
  ];

  const homeBlogsData: HomeBlogsProps = {
    heading: {
      main: "NOT YOUR USUAL",
      sub: "REAL ESTATE",
      cursive: "Read",
    },
    desc: "On design, culture, architecture and the interesting spaces in between.",
    // blogList: latestBlogs,
    // blogList: [
    //   {
    //     files: {
    //       desktop: "/home/blogs/1.webp",
    //       mobile: "/home/blogs/1sm.webp",
    //       bgImage: "/home/blogs/1.webp",
    //       blogImage: "/home/blogs/1sm.webp",
    //     },
    //     tag: "ARCHITECTURE",
    //     heading:
    //       "What makes a residential neighbourhood suitable for families with children?",
    //     shortDescription:
    //       "Choosing a home for a family involves considerations that extend beyond the apartment itself. Harsha Reddy Ponguleti, Founder & Director of Raghava, believes buyers in Hyderabad's real estate market should evaluate how well a neighbourhood supports children's daily routines, safety and development.",
    //     slug: "",
    //   },
    //   {
    //     files: {
    //       desktop: "/home/blogs/2.webp",
    //       mobile: "/home/blogs/2sm.webp",
    //       bgImage: "/home/blogs/2.webp",
    //       blogImage: "/home/blogs/2sm.webp",
    //     },
    //     tag: "ARCHITECTURE",
    //     heading: "Does the direction your apartment faces really matter?",
    //     shortDescription:
    //       "When buying a home, the direction an apartment faces often becomes an important consideration. Harsha Reddy Ponguleti, Founder & Director of Raghava, believes that in Hyderabad's real estate market, buyers should understand how orientation affects everyday living rather than making a property decision based on direction alone.",
    //     slug: "",
    //   },
    //   {
    //     files: {
    //       desktop: "/home/blogs/3.webp",
    //       mobile: "/home/blogs/3sm.webp",
    //       bgImage: "/home/blogs/3.webp",
    //       blogImage: "/home/blogs/3sm.webp",
    //     },
    //     tag: "ARCHITECTURE",
    //     heading:
    //       "Should you buy a home based on your current needs or your future lifestyle?",
    //     shortDescription:
    //       "One of the most difficult questions in residential real estate is how far ahead a buyer should plan. Harsha Reddy Ponguleti, Founder & Director of Raghava, believes that homebuyers in Hyderabad should evaluate their immediate requirements alongside the lifestyle changes they may experience over the next several years.",
    //     slug: "",
    //   },
    // ],
  };

  const HomeTestimonialsData: HomeTestimonialsData[] = [
    {
      message: `"A real estate brand with the sensibilities of a contemporary design house.”`,
      name: "-- Ankit Mehra",
    },
    {
      message: `“A refreshing collection of addresses, each with an identity of its own.”`,
      name: "-- Sunil Sharma",
    },
    {
      message: `“Globally informed in design, yet distinctly rooted in the cultural milieu of Hyderabad.”`,
      name: "-- Abhinav Bindra",
    },
    {
      message: `“A real estate brand that rarely behaves like one, yet understands the business remarkably well.”`,
      name: "-- Rajendra Kumar",
    },
    {
      message: `“Bringing a much-needed sense of individuality to Hyderabad's real estate landscape.”`,
      name: "-- Mohit Aggarwal",
    },
  ];

  const homeLocationProjectsData = [
    {
      id: 1,
      name: "IRIS",
      location: "Raidurgam",
      files: {
        videoSrc: "/home/locations/iris.mp4",
        logo: "/home/projects/iris-logo.svg",
        image: "/home/projects/iiris.webp",
      },
      description:
        "A landmark where the extraordinary takes form. Rising 45 storeys above Raidurgam, IRIS brings together exclusive 4 & 6 BHK residences, personal elevators and Hyderabad’s first Sky Island, creating a new perspective on elevated living.",
      slug: "/residential/iris",
      coords: { x: 65.6, y: 47.2 },
    },
    {
      id: 2,
      name: "WAVE",
      location: "Tellapur",
      files: {
        videoSrc: "/home/locations/wave.mp4",
        logo: "/home/projects/wave-white.svg",
        image: "/home/projects/iiris.webp",
      },
      description:
        "Spread across 8.27 acres, WAVE brings together four 36-storey towers, contemporary 3 BHK residences and elevated skybridge amenities, giving everyday living an entirely different dimension.",
      slug: "/residential/wave",
      coords: { x: 22.05, y: 38 },
    },
    {
      id: 3,
      name: "SAGE",
      location: "Kollur",
      files: {
        videoSrc: "/home/locations/sage.mp4",
        logo: "/home/projects/sage-white.svg",
        image: "/home/projects/sage.webp",
      },
      description:
        "An intimate collection of 169 exclusive 4 BHK villas, each with its own private indoor pool. SAGE brings the indulgence of resort living into the privacy of home.",
      slug: "/residential/sage",
      coords: { x: 13.95, y: 41.25 },
    },
  ];

  return (
    <>
      <WebsiteLoader />
      <div className="h-full w-full bg-[#F5F0E7]">
        <Hero {...heroWrapperData} />
        {/* <div className="min-h-screen"></div> */}
        {/* Know More CTA Link for Mobile */}
        <div className="md:hidden flex justify-center py-10 mx-auto w-full">
          <Button
            href={"/about"}
            showUnderline={true}
            label={"KNOW MORE"}
            textColor="text-black"
          />
        </div>
        <HomeTl data={homeTlData} />
        <HomeProjects data={homeTourData} projects={homeProjectsData} />
        <LocationsContainer data={homeLocationProjectsData} />
        <HomeTestimonials testimonials={HomeTestimonialsData} />
        <HomeBlogs
          heading={homeBlogsData.heading}
          desc={homeBlogsData.desc}
          blogList={latestBlogs && latestBlogs.length > 0 ? latestBlogs : []}
        />
        <CommonContact bgImage="/common/contact-bg.webp" />
      </div>
    </>
  );
}
