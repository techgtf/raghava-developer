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
  title: "IRIS",
  cursiveText: "Stature",
  description:
    "Three sculptural towers, expansive residences and an island suspended above Hyderabad's skyline. An address conceived with an entirely different sense of scale and imagination.",
  location: "Raidurg, Hyderabad",
  projectLabel: "A RAGHAVA PROJECT",
  videoSrc: "/home/locations/iris.mp4",
};

const USP_DATA: USPProps = {
  sectionLabel: "THE IRIS DIFFERENCE",
  items: [
    {
      image: "/microsite/iris/usp/1.webp",
      cursiveTitle: "Sky Island",
      title: "AN ISLAND WITHOUT A SHORE",
      alt: "Sky Island",
      watermark: "Artistic Impression",
      description:
        "An interconnected architectural experience at the summit, bringing together open spaces, greenery and leisure across three soaring towers.",
    },
    {
      image: "/microsite/iris/usp/2_.webp",
      cursiveTitle: "Residences ",
      alt: "Sky Promenade",
      watermark: "Artistic Impression",
      title: "GENEROUS BY DESIGN",
      description:
        "Expansive residences ranging from 5,425 to 6,605 sq. ft., with just four homes per floor.",
    },
      {
      image: "/microsite/iris/usp/clubhouse.webp",
      cursiveTitle: "Clubhouse",
      alt: "Sky Promenade",
      watermark: "Artistic Impression",
      title: "THE FINER ART OF LEISURE",
      description:
        "A 52,000 sq. ft. clubhouse curated around wellness, recreation, entertainment and social pursuits.",
    },
  ],
};
const overviewData: MicroOverviewProps = {
  files: {
    desktopImage: "/projects/micro/overview.webp",
    MobileImage: "/projects/micro/overview.webp",
    logo: "/home/projects/iris-logo.svg",
  },
  alt: "overview image",
  watermark: "Artistic Impression",

  heading: "DIFFERENT PERSPECTIVE ON THE ART OF LIVING",
  description:
    "Set across seven acres in Raidurgam, IRIS brings together considered architecture, generous residences and an interconnected Sky Island, creating an address shaped by space, light and perspective.",
  list: [
    {
      id: "1",
      digit: `7`,
      text: `ACRES`,
    },
    {
      id: "2",
      digit: `45`,
      text: `FLOORS`,
    },
    {
      id: "3",
      digit: `4&6`,
      text: `BHK RESIDENCES`,
    },
    {
      id: "4",
      digit: `540`,
      text: `RESIDENCES`,
    },
    {
      id: "5",
      digit: `3`,
      text: `TOWERS`,
    },
    {
      id: "6",
      digit: `52,000`,
      text: `SQ. FT. CLUBHOUSE`,
    },
  ],
};

const AMENITIES_DATA: AmenitiesProps = {
  headingLine1: "THE LUXURY OF HAVING",
  headingLine2: "YOUR OWN Pursuits.",
  cursiveText: "Living",
  description:
    "From landscaped retreats in the sky to spaces for wellness, sport, entertainment and social engagements, IRIS accommodates the many dimensions of a well-lived life",
  overviewImages: {
    left: "/microsite/iris/amenities/overview/left.png",
    top: "/microsite/iris/amenities/overview/top.png",
    bottom: "/microsite/iris/amenities/overview/bottom.png",
  },
  altTexts: {
    left: "",
    top: "",
    bottom: "",
  },
  watermarks: {
    left: "Artistic Impression",
    top: "Artistic Impression",
    bottom: "Artistic Impression",
  },
  endingHeading: "Just a selection of life's finer indulgences...",
  amenities: [
     {
      id: "Sky Pool & Family Pool",
      label: "Sky Pool & Family Pool",
      image: "/projects/iris/amenities/sky_pool.webp",
      watermark: "Artistic Impression",
    },
    {
      id: "aerobics-yoga",
      label: "AEROBICS & YOGA",
      image: "/projects/iris/amenities/aerobic_yoga.webp",
      watermark: "Artistic Impression",
    },
    {
      id: "banquet-hall",
      label: "Banquet Halls",
      image: "/projects/iris/amenities/banquet_hall.webp",
      watermark: "Artistic Impression",
    },
    {
      id: "cafe-reading-lounge",
      label: " Reading Lounge",
      image: "/projects/iris/amenities/cafe_readinglounge.webp",
      watermark: "Artistic Impression",
    },
    {
      id: "co-working-space",
      label: "  Co-working Space",
      image: "/projects/iris/amenities/co_workspace.webp",
      watermark: "Artistic Impression",
    },
    {
      id: "Billiards",
      label: "  Billiards",
      image: "/projects/iris/amenities/pool_.webp",
      watermark: "Artistic Impression",
    },
    {
      id: "gym",
      label: "Gymnasium",
      image: "/projects/iris/amenities/gym.webp",
      watermark: "Artistic Impression",
    },
    {
      id: "hobby-room",
      label: "HOBBY ROOM",
      image: "/projects/iris/amenities/hovbby_room.webp",
      watermark: "Artistic Impression",
    },
    {
      id: "indoor-games",
      label: "INDOOR GAMES",
      image: "/projects/iris/amenities/indoor_game.webp",
      watermark: "Artistic Impression",
    },
    {
      id: "salon",
      label: "Spa & Salon",
      image: "/projects/iris/amenities/salon.webp",
      watermark: "Artistic Impression",
    },
    {
      id: "theatre",
      label: "Preview Theatre",
      image: "/projects/iris/amenities/theatre.webp",
      watermark: "Artistic Impression",
    },
    {
      id: "toddler-room",
      label: "TODDLER ROOM",
      image: "/projects/iris/amenities/todler_room.webp",
      watermark: "Artistic Impression",
    },
  ],
};

const GALLERY_DATA: GalleryProps = {
  headingLine1: "EXPERIENCE EVERY",
  headingLine2: "DETAIL OF",
  cursiveText: "Iris",
  horseImage: "/microsite/iris/gallery/horse.png",
  walkthrough: {
    type: "video",
    src: "/home/locations/iris.mp4",
    thumbnail: "/microsite/iris/gallery/walkthrough.png",
    label: "WALKTHROUGH",
    alt: "IRIS Walkthrough",
  },
  viewAllLabel: "VIEW FULL GALLERY",
  images: [
    {
      src: "/projects/iris/gallery/front_view.webp",
      alt: "IRIS Front View",
      title: "Front View",
      watermark: "Artistic Impression",
    },
    {
      src: "/projects/iris/gallery/irissky_view.webp",
      alt: "IRIS Sky View",
      title: "Sky View",
      watermark: "Artistic Impression",
    },
    {
      src: "/projects/iris/gallery/iris_entrance view.webp",
      alt: "IRIS Entrance View",
      title: "Entrance View",
      watermark: "Artistic Impression",
    },
    {
      src: "/projects/iris/gallery/club_house.webp",
      alt: "IRIS Clubhouse",
      title: "Clubhouse",
      watermark: "Artistic Impression",
    },
    {
      src: "/projects/iris/gallery/sky_island.webp",
      alt: "IRIS Sky Island",
      title: "Sky Island",
      watermark: "Artistic Impression",
    },
    {
      src: "/projects/iris/gallery/tower_lobby.webp",
      alt: "IRIS Tower Lobby",
      title: "Tower Lobby",
      watermark: "Artistic Impression",
    },
    {
      src: "/projects/iris/gallery/external_waterbodyview.webp",
      alt: "IRIS Water Body View",
      title: "Water Body View",
      watermark: "Artistic Impression",
    },
    {
      src: "/projects/iris/gallery/terrace_view (2).webp",
      alt: "IRIS Terrace View",
      title: "Terrace View",
      watermark: "Artistic Impression",
    },
    {
      src: "/projects/iris/gallery/guest_bedrooom1.webp",
      alt: "IRIS Guest Bedroom 1",
      title: "Guest Bedroom 1",
      watermark: "Artistic Impression",
    },
    {
      src: "/projects/iris/gallery/guest_bedroom2.webp",
      alt: "IRIS Guest Bedroom 2",
      title: "Guest Bedroom 2",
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
      { id: "plastering", name: "Plastering" },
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
        title: "Shear Wall Technology",
        description:
          "Aluminium formwork and RCC shear wall structure system designed to withstand wind and seismic loads as per relevant IS codes.",
      },
      {
        id: "detail-3",
        childId: "plastering",
        title: "Internal Wall Plastering",
        description: "Gypsum plastering for a smooth internal wall finish.",
      },
      {
        id: "detail-4",
        childId: "exterior-finishes",
        title: "External Painting & Finishes",
        description:
          "Textured or smooth finish with two coats of exterior emulsion paint and architectural features.",
      },
      {
        id: "detail-5",
        childId: "railings",
        title: "Balcony Railings",
        description: "Glass railings as per architectural design intent.",
      },
      {
        id: "detail-6",
        childId: "elevators",
        title: "High-Speed Elevators",
        description:
          "High-speed automatic passenger elevators with rescue devices and energy-efficient V3F technology, along with one service elevator in each tower. Makes: Toshiba, Mitsubishi, Hitachi or equivalent.",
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
      { id: "modular-kitchen", name: "Modular Kitchen" },
      { id: "bathroom-fixtures", name: "Bathroom Fixtures" },
    ],
    childList: [
      {
        id: "detail-7",
        childId: "flooring",
        title: "Flooring & Surface Finishes",
        description:
          "Drawing, Living, Dining, TV Lounge & Pooja: Imported marble flooring and skirting as per design.\nMaster Bedroom: Engineered wooden flooring and skirting as per design.\nOther Bedrooms: Imported marble flooring.\nPowder Room: Imported marble flooring as per design intent.\nDry Kitchen: Imported marble flooring.\nWet Kitchen: Vitrified tile flooring.\nUtility: Matte-finish full-body vitrified tiles.\nBalconies & Sit-outs: Wood-finish matte vitrified tiles.\nBedroom Toilets: Imported marble flooring.\nCorridors: Glazed vitrified tiles (GVT).\nArrival & Lift Lobbies: Imported marble flooring.\nStaircases: Tandoor or Kota stone flooring.",
      },
      {
        id: "detail-8",
        childId: "joinery-works",
        title: "Doors, Windows & Joinery",
        description:
          "Main Door: Factory-made solid teakwood frame with solid-core shutter, teak veneer on both sides, PU coating, designer hardware and smart lock.\nInternal Doors: Factory-made solid or engineered wood frames with solid-core shutters, teak veneer on both sides, PU coating and designer hardware.\nToilet Doors: Factory-made solid or engineered wood frames with solid-core shutters, teak veneer with PU coating on one side and PU paint or laminate finish internally.\nUtility Doors: Factory-made aluminium doors with premium hardware.\nSliding Doors: Aluminium double-glazed sliding doors with performance glass as per relevant IS codes, premium hardware and provision for mosquito mesh tracks.\nWindows: Aluminium double-glazed sliding windows with performance glass as per relevant IS codes, premium hardware and provision for mosquito mesh tracks.\nVentilators: Aluminium glazed ventilators with premium hardware and integrated insect screens.\nMaid Room & Toilet Doors: Factory-made flush doors.",
      },
      {
        id: "detail-9",
        childId: "painting",
        title: "Internal Painting & Ceiling Finishes",
        description:
          "Internal Walls: Smooth gypsum finish with skim coat, acrylic primer and two coats of low-VOC luxury acrylic emulsion paint.\nCeiling: Gypsum boxing to conceal services as per design, with a single coat of putty and two coats of low-VOC luxury acrylic emulsion paint.",
      },
      {
        id: "detail-10",
        childId: "wall-cladding",
        title: "Wall & Surface Cladding",
        description:
          "Master Bedroom Toilet: Imported marble cladding as per design.\nOther Bedroom Toilets: Imported marble cladding on one wall and premium large-format tiles on the remaining walls.\nUtility: Glazed vitrified tile cladding up to 3 ft. height.\nLift Lobby: Granite or marble cladding as per design.",
      },
      {
        id: "detail-11",
        childId: "kitchen-utility",
        title: "Kitchen & Utility Provisions",
        description:
          "Water Connections: Separate municipal water tap, supplied by Manjeera or any other GHMC water source, along with borewell water. Provision for an RO water purification system.\nExhaust: Provision for a chimney.\nUtility & Wash: Provision for a washing machine and dishwasher in the utility area.",
      },
      {
        id: "detail-12",
        childId: "modular-kitchen",
        title: "Modular Dry Kitchen",
        description:
          "Basic modular dry kitchen for residences in Towers 1 & 2 only. Makes: Veneta Cucine, Doimo Cucine, Alta Cucine or equivalent.",
      },
      {
        id: "detail-13",
        childId: "bathroom-fixtures",
        title: "Bathroom Fittings & Sanitaryware",
        description:
          "Master Bedroom Toilet — Bath & Shower: Shower cubicle with openable or sliding doors.\nMaster Bedroom Toilet — CP Fittings: High-capacity diverter with integrated thermostatic controls, body jets and rain panel from Maier, Gessi, Fantini or equivalent.\nMaster Bedroom Toilet — Sanitaryware: Smart intelligent wall-hung WC with tornado flush, rimless bowl and CEFIONTECT technology.\nOther Toilets & Powder Room — Bath & Shower: Shower cubicle with openable or sliding doors, as applicable.\nOther Toilets & Powder Room — CP Fittings: High-capacity diverter with integrated thermostatic controls and rain panel from Maier, Gessi, Fantini or equivalent.\nOther Toilets & Powder Room — Sanitaryware: Wall-hung WC with tornado flush, rimless bowl and CEFIONTECT technology.",
      },
    ],
  },
  {
    id: "systems",
    category: "THE SYSTEMS",
    parent: "Technology & Infrastructure",
    image: "/microsite/iris/specifcation/3.webp",
    child: [
      { id: "automation", name: "Home Automation" },
      { id: "hvac", name: "HVAC" },
      { id: "electrical", name: "Electrical" },
      { id: "power-backup", name: "Power Backup" },
      { id: "water-sewage", name: "Water & Sewage Treatment" },
      { id: "plumbing", name: "Plumbing" },
      { id: "gas-supply", name: "Gas Supply" },
      { id: "communication", name: "Communication" },
      { id: "utility-provisions", name: "Utility Provisions" },
    ],
    childList: [
      {
        id: "detail-14",
        childId: "automation",
        title: "Integrated Smart-Home Automation",
        description:
          "Wired smart-home automation with a wired smart assistant for lighting, air conditioning, curtain motors and dimming controls in all residences. Makes: Hager, Moorgen, Lutron or equivalent. Smart curtain motors will be provided.",
      },
      {
        id: "detail-15",
        childId: "hvac",
        title: "Integrated Climate Control",
        description:
          "Suitable-capacity VRV/VRF air-conditioning systems in all residences. Makes: Hitachi, Daikin, Blue Star or equivalent.",
      },
      {
        id: "detail-16",
        childId: "electrical",
        title: "Electrical Systems & Infrastructure",
        description:
          "Wiring: Concealed copper wiring from Havells, Polycab or equivalent.\nSwitches: Modular switches from Schneider, Legrand or equivalent.\nLighting: LED light fixtures across common areas and landscaped spaces.\nPower Supply: Three-phase power supply with prepaid energy meters for each residence.",
      },
      {
        id: "detail-17",
        childId: "power-backup",
        title: "Generator Power Backup",
        description:
          "100% DG power backup with dual-source prepaid energy meters for DG and EB power billing.",
      },
      {
        id: "detail-18",
        childId: "water-sewage",
        title: "Water Supply & Treatment Systems",
        description:
          "Water Treatment Plant (WTP): Treated domestic water supplied through a dedicated water-softening system, with individual water meters.\nSewage Treatment Plant (STP): On-site sewage treatment plant of adequate capacity as per applicable norms. Treated sewage water will be utilised for landscaping and flushing.\nMunicipal Water: Municipal water connection with individual water meters for all residences.",
      },
      {
        id: "detail-19",
        childId: "plumbing",
        title: "Plumbing Line System",
        description:
          "Single-stack plumbing system from Geberit or equivalent.",
      },
      {
        id: "detail-20",
        childId: "gas-supply",
        title: "Piped Gas Supply",
        description:
          "Piped gas/PNG supply to all individual residences with prepaid gas meters.",
      },
      {
        id: "detail-21",
        childId: "communication",
        title: "Internet, Television & Telecom",
        description:
          "Provision for internet, television and intercom connectivity.",
      },
      {
        id: "detail-22",
        childId: "utility-provisions",
        title: "Heat Pump & Central Vacuum Provisions",
        description:
          "Heat Pump: Provision for hot water and return supply in all residences.\nCentral Vacuum: Provision for centralised vacuum systems in all residences.",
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
      { id: "smart-access", name: "Smart Access" },
      { id: "fire-safety", name: "Fire Safety" },
      { id: "building-management", name: "Building Management" },
      { id: "parking-ev", name: "Parking & EV Charging" },
    ],
    childList: [
      {
        id: "detail-23",
        childId: "security-surveillance",
        title: "Round-the-Clock Security",
        description:
          "Sophisticated round-the-clock security system with surveillance cameras at the main security entrance, entrance of each block, clubhouse and designated open areas, as per design.",
      },
      {
        id: "detail-24",
        childId: "smart-access",
        title: "Intelligent Residential Access",
        description:
          "Smart locks and intelligent video door phones for residential access. Video door phone makes: Yale, Samsung or equivalent.",
      },
      {
        id: "detail-25",
        childId: "fire-safety",
        title: "Fire Protection & Emergency Systems",
        description:
          "Fire hydrants and sprinkler systems across all residences, corridors and basements, along with fire alarms and public address systems.",
      },
      {
        id: "detail-26",
        childId: "building-management",
        title: "Integrated Building Management System",
        description:
          "Building Management System (BMS) for electricity, gas and water consumption, with prepaid meters and centralised billing.",
      },
      {
        id: "detail-27",
        childId: "parking-ev",
        title: "Parking Infrastructure & Convenience",
        description:
          "Dedicated Parking: Four dedicated car parking spaces per residence.\nEV Charging: Provision for one EV charging point per residence, as per design intent and applicable norms.\nParking Management: Parking signage and equipment at designated locations for convenient vehicular movement.\nCar Care: Dedicated car-washing facility.",
      },
    ],
  },
];

const locationAdvData: LocationAdvProps = {
  heading: {
    main: "AT THE CENTRE OF ",
    sub: "OF HYDERABAD'S",
    cursive: "Ambition.",
  },
  categories: [
    {
      category: "SCHOOLS",
      items: [
        { title: "Delhi Public School", distance: "4", distanceType: "MINS" },
        { title: "Oakridge", distance: "7", distanceType: "MINS" },
        {
          title: "Shri Ram Universal School",
          distance: "9",
          distanceType: "MINS",
        },
        { title: "The Gaudium", distance: "11", distanceType: "MINS" },
      ],
    },
    {
      category: "HOSPITALS",
      items: [
        { title: "KIMS Hospitals", distance: "1", distanceType: "MIN" },
        { title: "CARE Hospitals", distance: "5", distanceType: "MINS" },
        { title: "AIG Hospitals", distance: "10", distanceType: "MINS" },
        { title: "Continental Hospitals", distance: "15", distanceType: "MINS" },
      ],
    },
    {
      category: "IT HUB & CORPORATE OFFICES",
      items: [
        { title: "Accenture", distance: "5", distanceType: "MINS" },
        { title: "The Skyview", distance: "7", distanceType: "MINS" },
        { title: "DLF Cyber City", distance: "8", distanceType: "MINS" },
        { title: "Oracle", distance: "8", distanceType: "MINS" },
        { title: "Microsoft", distance: "9", distanceType: "MINS" },
        { title: "Capgemini", distance: "10", distanceType: "MINS" },
        { title: "TCS", distance: "12", distanceType: "MINS" },
      ],
    },
    {
      category: "SPORTS & RECREATION",
      items: [
        {
          title: "Hyderabad Bicycling Club",
          distance: "9",
          distanceType: "MINS",
        },
        {
          title: "Pullela Gopichand Badminton Academy",
          distance: "11",
          distanceType: "MINS",
        },
        {
          title: "Hyderabad Runners Society",
          distance: "12",
          distanceType: "MINS",
        },
      ],
    },
    {
      category: "HOTELS & RESTAURANTS",
      items: [
        { title: "Hyatt Gachibowli", distance: "12", distanceType: "MINS" },
        { title: "Chutney’s", distance: "12", distanceType: "MINS" },
        { title: "ITC Kohenur", distance: "14", distanceType: "MINS" },
        { title: "Sheraton", distance: "15", distanceType: "MINS" },
      ],
    },
    {
      category: "ACCESS / CONNECTIVITY",
      items: [
        {
          title: "Raidurgam Metro Station",
          distance: "10",
          distanceType: "MINS",
        },
        { title: "Outer Ring Road", distance: "12", distanceType: "MINS" },
        { title: "RGI Airport", distance: "30", distanceType: "MINS" },
      ],
    },
  ],
};
const CONSTRUCTION_UPDATE_DATA: ConstructionUpdateProps = {
  headingLine1: "FROM BLUEPRINT ",
  headingLine2: "TO THE",
  cursiveText: "Skyline.",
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
    que: "What residential configurations and sizes does IRIS offer?",
    ans: "IRIS offers expansive 4 & 6 BHK residences ranging from 5,425 to 6,605 sq. ft., with just four homes per floor, ensuring generous living spaces and privacy.",
  },
  {
    id: "2",
    que: "What makes the Sky Island at IRIS distinctive?",
    ans: "Positioned atop 45 storeys, the Sky Island connects all three residential towers through a landscaped rooftop featuring sky pools, a putting green, social decks, walking trails and stargazing spaces.",
  },
  {
    id: "3",
    que: "What lifestyle and recreational facilities are available at IRIS?",
    ans: "IRIS features a 52,000 sq. ft. clubhouse with a temperature-controlled swimming pool, spa and salon, gymnasium, preview theatre, business lounge, banquet halls and guest rooms, complemented by extensive outdoor sports facilities.",
  },
  {
    id: "4",
    que: "What premium specifications and technologies are incorporated into the residences?",
    ans: "The residences feature imported marble flooring, engineered wooden flooring in master bedrooms, double-glazed windows, VRV/VRF air conditioning, wired smart-home automation and premium bathroom fixtures.",
  },
  {
    id: "5",
    que: "How well connected is IRIS to Hyderabad's prominent destinations?",
    ans: "Located in Raidurgam, IRIS offers convenient access to HITEC City, Gachibowli and the Financial District, along with reputed international schools, leading hospitals, Raidurgam Metro Station and the Outer Ring Road.",
  },
];

const faqsData: FaqsSectionProps = {
  faqs: faqsList,
  heading: {
    main: "THE DETAILS BEHIND",
    sub: "BEHIND THE",
    cursive: "Distinction.",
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
  downloadHref: "/projects/iris/plan/master_plan.webp",
  masterPlanImage: "/projects/iris/plan/master_plan.webp",
  masterPlanAlt: "IRIS Master Plan",
  masterPlanLabel: "MASTER PLAN",
  headingLine1: "THE ARCHITECTURE",
  headingLine2: "OF A",
  cursiveText: "Vision.",
  mascotImage: "/microsite/iris/floor-plan/leopard.png",
  mascotAlt: "IRIS Leopard Mascot",
  viewPlanLabel: "VIEW PLAN",
  plans: [
    {
      id: "TOWER 1",
      title: "TOWER 1",
      units: "East & West Facing",
      area: "6605 Sq.ft",
      images: [
        {
          src: "/projects/iris/plan/Tower_1.webp",
          alt: "IRIS Tower 1 Floor Plan",
          label: "PLAN 01 — TOWER 2",
        },
      ],
    },
    {
      id: "TOWER 2",
      title: "TOWER 2",
      units: "East & West Facing",
      area: "6605 Sq.ft",
      images: [
        {
          src: "/projects/iris/plan/Tower_2.webp",
          alt: "IRIS Tower 2 Floor Plan",
          label: "PLAN 01 — TOWER 2",
        },
      ],
    },
    {
      id: "TOWER 3",
      title: "TOWER 3",
      units: "East & West Facing",
      area: "5425 Sq.ft - 5430 Sq.ft",
      images: [
        {
          src: "/projects/iris/plan/tower_3.webp",
          alt: "IRIS Tower 3 Floor Plan",
          label: "PLAN 01 — TOWER 3",
        },
      ],
    },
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
