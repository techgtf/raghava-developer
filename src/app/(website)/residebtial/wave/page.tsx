import Hero, { MicrositeHeroProps } from "@/website/components/microsite/Hero";
import USP, { USPProps } from "@/website/components/microsite/USP";
import MicroOverview, {
  MicroOverviewProps,
} from "@/website/components/microsite/MicroOverview";
import CommonContact from "@/website/components/common/footer/CommonContact";
import Amenities, {
  AmenitiesProps,
} from "@/website/components/microsite/Amenities";
import Gallery, { GalleryProps } from "@/website/components/microsite/Gallery";
import ConstructionUpdate, {
  ConstructionUpdateProps,
} from "@/website/components/microsite/ConstructionUpdate";
import { CommonFaqs as CommonFaqsProps } from "@/website/types/CommonTypes";
import FaqsSection, {
  FaqsSectionProps,
} from "@/website/components/projects/FaqsSection";
import SpecificationContainer, {
  SpecificationItem,
} from "@/website/components/microsite/SpecificationContainer";
import LocationAdv, {
  LocationAdvProps,
} from "@/website/components/microsite/LocationAdv";
import FloorPlan, {
  FloorPlanProps,
} from "@/website/components/microsite/FloorPlan";

const HERO_DATA: MicrositeHeroProps = {
  title: "WAVE",
  cursiveText: "Rhythm",
  description:
    "A neighbourhood that extends beyond the ground it stands on. With its signature skybridges, contemporary residences and experiences across multiple levels, WAVE brings a rather different rhythm to urban living.",
  location: "Tellapur, Hyderabad",
  projectLabel: "A RAGHAVA PROJECT",
  videoSrc: "/home/locations/wave_compress.mp4",
};

const USP_DATA: USPProps = {
  sectionLabel: "The WAVE Difference",
  items: [
    {
      image: "/projects/wave/sky_bridge_.webp",
      cursiveTitle: "Sky Bridge",
      title: "A NEIGHBOURHOOD ABOVE THE NEIGHBOURHOOD.",
      description:
        "Landscaped skybridges on the 19th floor, bringing gardens, recreation and shared experiences into the spaces between towers.",
      watermark: "Artistic Impression",
    },
      {
      image: "/projects/wave/club_house_.webp",
      cursiveTitle: "Clubhouse",
      title: "FIVE LEVELS. COUNTLESS PURSUITS.",
      description:
        "A G+4 clubhouse with a bowling alley, golf simulator, co-working spaces, wellness facilities and a terrace swimming pool.",
      watermark: "Artistic Impression",
    },
    {
      image: "/projects/wave/wave_green.webp",
      cursiveTitle: "Open Spaces",
      title: "ROOM FOR LIFE BEYOND FOUR WALLS.",
      description:
        "With 70% open space, WAVE brings landscaped gardens, outdoor sports and social spaces into the rhythm of everyday life.",
      watermark: "Artistic Impression",
    },
  ],
};
const overviewData: MicroOverviewProps = {
  files: {
    desktopImage: "/projects/wave/wave_2_.webp",
    MobileImage: "/projects/wave/wave_2_.webp",
    logo: "/home/projects/wave-logo.png",
  },
  alt: "overview image",
  watermark: "Artistic Impression",
  heading: "A DIFFERENT ARCHITECTURE. A DIFFERENT RHYTHM OF LIFE.",
  description:
    "With WAVE, we imagined a residential community where architecture does more than accommodate life. Landscaped skybridges, expressive forms and spaces for work, play and leisure bring a new dimension to everyday living.",
  list: [
    {
      id: "1",
      digit: `8.27`,
      text: `Acres`,
    },
    {
      id: "2",
      digit: `36`,
      text: `Floors EACH`,
    },
    {
      id: "3",
      digit: `1,660–1,930`,
      text: `SQ. FT. RESIDENCES  `,
    },
    {
      id: "4",
      digit: `70%`,
      text: `OPEN SPACE`,
    },
    {
      id: "5",
      digit: `4`,
      text: `Towers`,
    },
    {
      id: "6",
      digit: `G+4`,
      text: `CLUBHOUSE`,
    },
  ],
};

const AMENITIES_DATA: AmenitiesProps = {
  headingLine1: "LIFE HAS MORE",
  headingLine2: "THAN ONE",
  cursiveText: "Rhythm.",
  description:
    "A morning workout, an afternoon on the golf simulator, an evening swim or a conversation amidst gardens in the sky. At WAVE, there is a space for every side of you.",
  overviewImages: {
    left: "/projects/wave/amenities/left.webp",
    top:  "/projects/wave/amenities/swimming_pool.webp",
    bottom: "/microsite/iris/amenities/overview/bottom.png",
  },
  watermarks: {
    left: "Artistic Impression",
    top: "Artistic Impression",
    bottom: "Artistic Impression",
  },
  endingHeading: "A little of everything that makes life interesting...",
  amenities: [
  //  {
  //     id: "clubhouse",
  //     label: "CLUBHOUSE",
  //     image: "/projects/wave/amenities/club_house.webp",
  //     watermark: "Artistic Impression",
  //   },
    {
      id: "sky Bridge",
      label: "SKYBRIDGE",
      image: "/projects/wave/amenities/bridge_.webp",
      watermark: "Artistic Impression",
    },
    {
      id: "clubhouse",
      label: "Home Theatre",
      image: "/projects/wave/amenities/theatre.webp",
      watermark: "Artistic Impression",
    },
    {
      id: "gym",
      label: "GYMANASIUM",
      image: "/projects/wave/amenities/gym.webp",
      watermark: "Artistic Impression",
    },
    {
      id: "yoga",
      label: "YOGA STUDIO",
      image: "/projects/wave/amenities/yoga.jpg",
      watermark: "Artistic Impression",
    },
    {
      id: "swimming-pool",
      label: "SWIMMING POOL",
      image: "/projects/wave/amenities/swimming_pool2.webp",
      watermark: "Artistic Impression",
    },
    {
      id: "bowling-alley",
      label: "BOWLING ALLEY",
      image: "/projects/wave/amenities/clubhouse_bowlingalley.webp",
      watermark: "Artistic Impression",
    },
    {
      id: "boxing-ring",
      label: "BOXING Zone",
      image: "/projects/wave/amenities/club_houseboxing.webp",
      watermark: "Artistic Impression",
    },
    {
      id: "golf-simulator",
      label: "GOLF SIMULATOR",
      image: "/projects/wave/amenities/club_housegolf.webp",
      watermark: "Artistic Impression",
    },
    {
      id: "indoor-games",
      label: "INDOOR GAMES",
      image: "/projects/wave/amenities/club_houseindoorgame.webp",
      watermark: "Artistic Impression",
    },
    {
      id: "arcade-zone",
      label: "Arcade Gaming Zone",
      image: "/projects/wave/amenities/clubhouse_arcade.webp",
      watermark: "Artistic Impression",
    },
    {
      id: "co-working",
      label: "CO-WORKING SPACE",
      image: "/projects/wave/amenities/co_working.webp",
      watermark: "Artistic Impression",
    },
    {
      id: "toddler-room",
      label: "TODDLER ROOM",
      image: "/projects/wave/amenities/todler.webp",
      watermark: "Artistic Impression",
    },
    {
      id: " Rock Climbing Wall",
      label: " Rock Climbing Wall",
      image: "/projects/wave/amenities/rock_climbingwall.webp",
      watermark: "STOCK IMAGES",
    },
  ],
};

const GALLERY_DATA: GalleryProps = {
  headingLine1: "DISCOVER LIVING FROM",
  headingLine2: "A DIFFERENT",
  cursiveText: "Perspective.",
  horseImage: "/microsite/iris/gallery/horse.png",
  walkthrough: {
    type: "video",
    src: "/home/locations/wave_compress.mp4",
    thumbnail: "/home/wave_thumbnail.webp",
    label: "WALKTHROUGH",
    alt: "IRIS Walkthrough",
  },
  viewAllLabel: "VIEW FULL GALLERY",
  images: [
    {
      src: "/projects/wave/gallery/exterior_view.webp",
      alt: "WAVE Exterior View",
      title: "Exterior View",
      watermark: "Artistic Impression",
    },
    {
      src: "/projects/wave/gallery/wave.webp",
      alt: "WAVE Tower View",
      title: "Tower View",
      watermark: "Artistic Impression",
    },
    {
      src: "/projects/wave/gallery/clubhouse_ground floor.webp",
      alt: "WAVE Clubhouse Ground Floor",
      title: "Clubhouse Ground Floor",
      watermark: "Artistic Impression",
    },
    {
      src: "/projects/wave/gallery/clubhouse_interior.webp",
      alt: "WAVE Clubhouse Interior",
      title: "Clubhouse Interior",
      watermark: "Artistic Impression",
    },
    {
      src: "/projects/wave/gallery/co-working.webp",
      alt: "WAVE Co-Working Space",
      title: "Co-Working Space",
      watermark: "Artistic Impression",
    },
    {
      src: "/projects/wave/gallery/19thfloor_view.webp",
      alt: "WAVE 19th Floor View",
      title: "19th Floor View",
      watermark: "Artistic Impression",
    },
    {
      src: "/projects/wave/gallery/19th_floorview2.webp",
      alt: "WAVE Sky Promenade View",
      title: "Sky Promenade View",
      watermark: "Artistic Impression",
    },
    {
      src: "/projects/wave/gallery/terrace_view (1).webp",
      alt: "WAVE Terrace View",
      title: "Terrace View",
      watermark: "Artistic Impression",
    },
  ],
};
export const SPECIFICATION_DATA: SpecificationItem[] = [
  {
    id: "building",
    category: "THE BUILDING",
    parent: "Structure & Engineering",
    image: "/microsite/iris/specifcation/1.webp",
    child: [
      { id: "foundations", name: "Foundation & Frame" },
      { id: "superstructure", name: "Superstructure" },
      { id: "exterior-finishes", name: "Exterior Finishes" },
      { id: "railings", name: "Railings" },
      { id: "elevators", name: "Elevators" },
    ],
    childList: [
      {
        id: "detail-1",
        childId: "foundations",
        title: "Foundation & Structural Frame",
        description: "RCC foundation and RCC framed structure.",
      },
      {
        id: "detail-2",
        childId: "superstructure",
        title: "Structural Engineering",
        description:
          "RCC framed structure designed to withstand wind and seismic loads as per relevant IS codes.",
      },
      {
        id: "detail-3",
        childId: "exterior-finishes",
        title: "External Painting & Finishes",
        description:
          "Textured or smooth exterior finish with exterior emulsion paint and architectural features.",
      },
      {
        id: "detail-4",
        childId: "railings",
        title: "Balcony Railings",
        description: "Glass balcony railings as per architectural design intent.",
      },
      {
        id: "detail-5",
        childId: "elevators",
        title: "Passenger & Service Elevators",
        description:
          "High-speed automatic passenger elevators with rescue devices and dedicated service elevators.",
      },
    ],
  },
  {
    id: "interiors",
    category: "THE INTERIORS",
    parent: "Materials & Finishes",
    image: "/microsite/iris/specifcation/2.webp",
    child: [
      { id: "flooring", name: "Flooring" },
      { id: "joinery-works", name: "Joinery Works" },
      { id: "painting", name: "Painting" },
      { id: "wall-cladding", name: "Wall Cladding" },
      { id: "kitchen-utility", name: "Kitchen & Utility" },
      { id: "bathroom-fixtures", name: "Bathroom Fixtures" },
    ],
    childList: [
      {
        id: "detail-6",
        childId: "flooring",
        title: "Flooring & Surface Finishes",
        description:
          "Vitrified tile flooring across designated residential spaces, with anti-skid flooring in wet areas.",
      },
      {
        id: "detail-7",
        childId: "joinery-works",
        title: "Doors, Windows & Joinery",
        description:
          "Main Door: Solid or engineered wood frame with solid-core shutter, veneer finish and premium hardware.\nInternal Doors: Solid or engineered wood frames with solid-core shutters and specified surface finishes.\nToilet Doors: Solid-core shutters with moisture-appropriate internal finishes.\nUtility Doors: Aluminium doors as per design.\nSliding Doors & Windows: Aluminium glazed systems with performance glass, hardware and mosquito mesh provision.\nVentilators: Aluminium-framed glass ventilators with hardware.",
      },
      {
        id: "detail-8",
        childId: "painting",
        title: "Internal Painting & Finishes",
        description: "Smooth internal wall finishes with acrylic emulsion paint.",
      },
      {
        id: "detail-9",
        childId: "wall-cladding",
        title: "Wall & Surface Cladding",
        description:
          "Area-specific wall finishes and tile cladding across bathrooms and utility spaces.",
      },
      {
        id: "detail-10",
        childId: "kitchen-utility",
        title: "Kitchen & Utility Provisions",
        description:
          "Water supply, RO system provision, chimney provision and designated washing machine and dishwasher provisions.",
      },
      {
        id: "detail-11",
        childId: "bathroom-fixtures",
        title: "CP Fittings & Sanitaryware",
        description:
          "Washbasins, wall-mounted WCs, shower fittings, diverters and sanitary fixtures from reputed brands.",
      },
    ],
  },
  {
    id: "systems",
    category: "THE SYSTEMS",
    parent: "Technology & Infrastructure",
    image: "/microsite/iris/specifcation/3.webp",
    child: [
      { id: "electrical", name: "Electrical" },
      { id: "power-backup", name: "Power Backup" },
      { id: "water-sewage", name: "Water & Sewage Treatment" },
      { id: "gas-supply", name: "Gas Supply" },
      { id: "communication", name: "Communication" },
    ],
    childList: [
      {
        id: "detail-12",
        childId: "electrical",
        title: "Electrical Infrastructure",
        description:
          "Concealed copper wiring, modular switches, three-phase power supply and prepaid energy meters. LED lighting across designated common and landscaped areas.",
      },
      {
        id: "detail-13",
        childId: "power-backup",
        title: "Generator Power Backup",
        description:
          "DG power backup with prepaid energy metering for DG and EB power billing.",
      },
      {
        id: "detail-14",
        childId: "water-sewage",
        title: "Water Supply & Treatment Systems",
        description:
          "Treated domestic water supply, municipal water connections and an on-site sewage treatment plant. Treated sewage water utilised for landscaping and flushing.",
      },
      {
        id: "detail-15",
        childId: "gas-supply",
        title: "Piped Gas Supply",
        description:
          "Piped gas supply to individual residences with prepaid gas meters.",
      },
      {
        id: "detail-16",
        childId: "communication",
        title: "Internet, Television & Telecom",
        description:
          "Provision for internet, television and intercom connectivity.",
      },
    ],
  },
  {
    id: "protection",
    category: "THE PROTECTION",
    parent: "Safety & Convenience",
    image: "/microsite/iris/specifcation/4.webp",
    child: [
      { id: "security-surveillance", name: "Security & Surveillance" },
      { id: "access-control", name: "Access Control" },
      { id: "fire-safety", name: "Fire Safety" },
      { id: "building-management", name: "Building Management" },
      { id: "parking-management", name: "Parking Management" },
    ],
    childList: [
      {
        id: "detail-17",
        childId: "security-surveillance",
        title: "Community Security Systems",
        description:
          "Security cabins at entrances and exits, with CCTV surveillance across designated areas.",
      },
      {
        id: "detail-18",
        childId: "access-control",
        title: "Controlled Community Access",
        description:
          "Access control provisions across designated entrances and common facilities.",
      },
      {
        id: "detail-19",
        childId: "fire-safety",
        title: "Fire Protection Systems",
        description:
          "Fire hydrants, sprinkler systems, fire alarms and public address systems.",
      },
      {
        id: "detail-20",
        childId: "building-management",
        title: "Building Management System",
        description:
          "Centralised billing and consumption management through prepaid utility metering.",
      },
      {
        id: "detail-21",
        childId: "parking-management",
        title: "Parking Infrastructure",
        description:
          "Designated parking spaces, parking signage and equipment for convenient vehicular movement.",
      },
    ],
  },
];

const locationAdvData: LocationAdvProps = {
  heading: {
    main: "IN STEP WITH ",
    sub: "A CITY IN ",
    cursive: "Motion.",
  },
  categories: [
    {
      category: "SCHOOLS / INSTITUTES",
      items: [
        {
          title: "Birla Open Minds School",
          distance: "1",
          distanceType: "MIN",
        },
        {
          title: "Samashti International School",
          distance: "6",
          distanceType: "MINS",
        },
        {
          title: "Manthan International School",
          distance: "10",
          distanceType: "MINS",
        },
        {
          title: "Kairos International School",
          distance: "14",
          distanceType: "MINS",
        },
        {
          title: "The Gaudium School",
          distance: "18",
          distanceType: "MINS",
        },
      ],
    },
    {
      category: "HOSPITALS",
      items: [
        { title: "Aksha Hospital", distance: "12", distanceType: "MINS" },
        { title: "Citizens Hospital", distance: "15", distanceType: "MINS" },
        { title: "Continental Hospital", distance: "19", distanceType: "MINS" },
      ],
    },
    {
      category: "OTHER",
      items: [
        { title: "Kollur ORR Exit", distance: "7", distanceType: "MINS" },
        { title: "Financial District", distance: "19", distanceType: "MINS" },
        { title: "Hitech City", distance: "20", distanceType: "MINS" },
        { title: "Gachibowli", distance: "23", distanceType: "MINS" },
        { title: "RGI Airport", distance: "25", distanceType: "MINS" },
      ],
    },
  ],
};
const CONSTRUCTION_UPDATE_DATA: ConstructionUpdateProps = {
  headingLine1: "EVERY STAGE",
  headingLine2: "HAS A",
  cursiveText: "Story",
  mascotImage: "/microsite/iris/construction/elephant.png",
  mascotAlt: "IRIS Construction Mascot",
  showUpdatesLabel: "SHOW UPDATES",
  updates: [
    {
      id: "2021-march-tower-1",
      year: "2021",
      month: "MARCH",
      tower: "TOWER 1",
      dateLabel: "MARCH 2021",
      description:
        "Construction progresses across all three residential towers, with Tower 2 reaching its full 45-floor structure.",
      items: [
        {
          type: "image",
          src: "/microsite/iris/construction/1.png",
          alt: "IRIS Construction Stage 1",
          title: "Tower Structure Progress",
        },
        {
          type: "image",
          src: "/microsite/iris/construction/2.png",
          alt: "IRIS Construction Stage 2",
          title: "Podium & Elevation Work",
        },
        {
          type: "video",
          src: "/home/locations/iris.mp4",
          thumbnail: "/microsite/iris/construction/3.jpg",
          alt: "IRIS Construction Stage 3",
          title: "Sky Island Deck Progress",
        },
        {
          type: "image",
          src: "/microsite/iris/construction/4.png",
          alt: "IRIS Construction Stage 4",
          title: "Facade & Finishing",
        },
        {
          type: "image",
          src: "/microsite/iris/construction/1.png",
          alt: "IRIS Construction Stage 5",
          title: "Tower 1 Core Progress",
        },
        {
          type: "image",
          src: "/microsite/iris/construction/2.png",
          alt: "IRIS Construction Stage 6",
          title: "Tower 2 Structural View",
        },
      ],
    },
  ],
};

const faqsList: CommonFaqsProps[] = [
  {
    id: "1",
    que: "What residential configurations and sizes does WAVE offer?",
    ans: "WAVE offers contemporary 3 BHK residences ranging from 1,660 to 1,930 sq. ft., spread across four 36-storey residential towers.",
  },
  {
    id: "2",
    que: "What makes the Sky Bridge at WAVE distinctive?",
    ans: "Located on the 19th floor, the signature Sky Bridge connects residential towers through landscaped recreational spaces, gardens and social areas, creating a shared lifestyle experience above ground.",
  },
  {
    id: "3",
    que: "What recreational facilities does the clubhouse at WAVE offer?",
    ans: "The G+4 clubhouse features a bowling alley, golf simulator, arcade gaming zone, gymnasium, boxing facilities, co-working spaces, spa, home theatre and a terrace swimming pool.",
  },
  {
    id: "4",
    que: "How are the outdoor and landscaped spaces at WAVE designed?",
    ans: "With 70% open space, WAVE incorporates landscaped gardens, outdoor sports facilities, children's play areas, social spaces and recreational terraces across the development.",
  },
  {
    id: "5",
    que: "Where is WAVE located, and what are its location advantages?",
    ans: "WAVE is located in Osman Nagar, Hyderabad, offering connectivity to the city's western business corridor, Financial District, Outer Ring Road and prominent educational and healthcare institutions.",
  },
];

const faqsData: FaqsSectionProps = {
  faqs: faqsList,
  heading: {
    main: "Trusted Guidance",
    sub: "for Every",
    cursive: "Queries",
  },
  files: {
    charImage: "/projects/horse.png",
  },
  alt: "Char Image",
  description:
    "A dedicated team to help NRI buyers navigate property selection, documentation, investments, and ownership in India with clarity, confidence, and ease.",
};
const FLOOR_PLAN_DATA: FloorPlanProps = {
  sectionLabel: "FLOOR PLANS",
  downloadLabel: "DOWNLOAD SITE PLAN",
  downloadHref: "/projects/wave/plan/typical_plan.webp",
  masterPlanImage: "/projects/wave/plan/typical_floorplan.webp",
  masterPlanAlt: "WAVE Master Plan",
  masterPlanLabel: "TYPICAL PLAN",
  headingLine1: "THE ANATOMY OF",
  headingLine2: "A CONNECTED",
  cursiveText: " Community.",
  mascotImage: "/microsite/iris/floor-plan/leopard.png",
  mascotAlt: "IRIS Leopard Mascot",
  viewPlanLabel: "VIEW PLAN",
  plans: [
    // {
    //   id: "TOWER 1&4",
    //   title: "TOWER 1&4",
    //   units: "East & West Facing",
    //   area: "3630 Sq.ft - 3644 Sq.ft",
    //   images: [
    //     {
    //       src: "/projects/wave/plan/Tower1&4.webp",
    //       alt: "4 BHK + TV Lounge Plan 1",
    //       label: "PLAN 01 — EAST FACING",
    //     },
       
    //   ],
    // },
    // {
    //   id: "TOWER 2",
    //   title: "TOWER 2",
    //   units: "East & West Facing",
    //   area: "3586 Sq.ft - 3620 Sq.ft",
    //   images: [
    //     {
    //       src: "/projects/wave/plan/Tower2.webp",
    //       alt: "3 BHK + Study Plan 1",
    //       label: "PLAN 01 — CORNER LAYOUT",
    //     },
       
    //   ],
    // },
    // {
    //   id: "TOWER 3&5",
    //   title: "TOWER 3&5",
    //   units: "East & West Facing",
    //   area: "3586 Sq.ft - 3575 Sq.ft",
    //   images: [
    //     {
    //       src: "/projects/wave/plan/Tower3&5.webp",
    //       alt: "5 BHK Sky Villa Plan 1",
    //       label: "PLAN 01 — SKY DECK",
    //     },
    //   ]
    // },
  
  ],
};

export default function page() {
  return (
    <div className="w-full overflow-x-clip">
      <Hero {...HERO_DATA} />
      <MicroOverview {...overviewData} />
      <USP {...USP_DATA} />
      <Amenities {...AMENITIES_DATA} />
      <SpecificationContainer data={SPECIFICATION_DATA} />
      <FloorPlan {...FLOOR_PLAN_DATA} />
      <LocationAdv {...locationAdvData} />
      <Gallery {...GALLERY_DATA} />
      <ConstructionUpdate {...CONSTRUCTION_UPDATE_DATA} />
      {faqsList.length > 0 && <FaqsSection {...faqsData} />}
      <CommonContact />
    </div>
  );
}
