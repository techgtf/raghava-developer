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
  title: "SAGE",
  cursiveText: "Retreat.",
  description:
    "Somewhere between the intimacy of a private residence and the indulgence of a resort, we imagined SAGE. A collection of villas conceived around privacy, personal leisure and a rather refined way of life.",
  location: "Kollur, Hyderabad",
  projectLabel: "A RAGHAVA PROJECT",
  videoSrc: "/home/locations/sage.mp4",
};

const USP_DATA: USPProps = {
  sectionLabel: "THE SAGE DIFFERENCE",
  items: [
    {
      image: "/projects/sage/private_pool.webp",
      cursiveTitle: "Private Pools",
      title: "SOME INDULGENCES ARE BEST KEPT PRIVATE.",
      description:
        "An exclusive indoor swimming pool in every villa, bringing resort-style indulgence into the privacy of home.",
      watermark: "Artistic Impression",
    },
    {
      image: "/projects/sage/sage_overview.webp",
      cursiveTitle: "Independent G+2 Villas",
      title: "A WORLD ENTIRELY YOUR OWN.",
      description:
        "Expansive four-bedroom villas across three levels, with dedicated spaces for family living, entertaining and personal retreat.",
      watermark: "Artistic Impression",
    },
     {
      image: "/projects/sage/sage_skyview.jpg",
      cursiveTitle: "Clubhouse",
      title: "LEISURE, WITH A TASTE OF ITS OWN.",
      description:
        "A 28,500 sq. ft. clubhouse featuring a bowling alley, wellness facilities, an open-air theatre and curated social spaces.",
      watermark: "Artistic Impression",
    },
  ],
};
const overviewData: MicroOverviewProps = {
  files: {
    desktopImage: "/projects/sage/sage_overview.webp",
    MobileImage: "/projects/micro/sage_overview.webp",
    logo: "/home/projects/sage-logo.png",
  },
  alt: "overview image",
  watermark: "Artistic Impression",
  heading: "THE ART OF PRIVATE LIVING. BEAUTIFULLY REIMAGINED.",
  description:
   " With SAGE, we bring the pleasures of a private retreat into everyday living. Individually conceived villas, personal swimming pools and immersive landscapes create an address that celebrates the luxury of having a world of one's own.",
  list: [
    {
      id: "1",
      digit: `20.86`,
      text: `ACRES`,
    },
    {
      id: "2",
      digit: `169`,
      text: `VILLAS`,
    },
    {
      id: "3",
      digit: `4`,
      text: `BHK RESIDENCES`,
    },
    {
      id: "4",
      digit: `335–400`,
      text: `SQ. YD. PLOTS`,
    },
    {
      id: "5",
      digit: `G+2`,
      text: `VILLAS`,
    },
    {
      id: "6",
      digit: `28,500`,
      text: `SQ. FT. CLUBHOUSE`,
    },
  ],
};

const AMENITIES_DATA: AmenitiesProps = {
  headingLine1: "THE PLEASURE OF LIVING",
  headingLine2: "AT YOUR OWN",
  cursiveText: "Pace.",
  description:
    "SAGE brings together thoughtfully curated spaces for recreation, wellness and relaxation, creating more ways to connect, unwind and enjoy everyday living.",
  overviewImages: {
    left: "/projects/sage/amenities/sage_view.webp",
    top: "/projects/sage/amenities/swimming_pool.webp",
    bottom: "/projects/sage/amenities/sage_view2.webp",
  },
  watermarks: {
    left: "Artistic Impression",
    top: "Artistic Impression",
    bottom: "Artistic Impression",
  },
  endingHeading: "Just a selection of life's finer indulgences...",
  amenities: [
    
    {
      id: "clubhouse",
      label: "CLUBHOUSE",
      image: "/projects/sage/amenities/club_house.webp",
      watermark: "Artistic Impression",
    },
    {
      id: "Gentleman's Lounge",
      label: "Gentleman's Lounge",
      image: "/projects/sage/amenities/gentlemen_lounge.webp",
      watermark: "Artistic Impression",
    },
     {
      id: "BANQUET HALL",
      label: "BANQUET HALL",
      image: "/projects/sage/amenities/Banquet_hall.webp",
      watermark: "Artistic Impression",
    },
     {
      id: "outdoor cafe",
      label: "OUTDOOR CAFE",
      image: "/projects/sage/amenities/outdoor_cafe.webp",
      watermark: "Artistic Impression",
    },
    {
      id: "gym-yoga",
      label: " Gymnasium",
      image: "/projects/sage/amenities/gym_.webp",
      watermark: "Artistic Impression",
    },
    {
      id: "indoor-games",
      label: "INDOOR GAMES",
     image: "/projects/sage/amenities/play_zone_.webp",
      watermark: "Artistic Impression",
    },
     {
      id: " Mini Soccer Field",
      label: " Mini Soccer Field",
     image: "/projects/sage/amenities/football_court.webp",
      watermark: "Artistic Impression",
    },
    {
      id: "Play Zone",
      label: "Elevated Walkway",
     image: "/projects/sage/amenities/kids_playzone.webp",
      watermark: "Artistic Impression",
    },
    {
      id: "movie-theater",
      label: "OPEN THEATER",
     image: "/projects/sage/amenities/open_theatre.webp",
      watermark: "Artistic Impression",
    },
     {
      id: "Badminton_court",
      label: "BADMINTON COURT",
     image: "/projects/sage/amenities/Badminton_court.webp",
      watermark: "Artistic Impression",
    },
       {
      id: "SQUASH COURT",
      label: "SQUASH COURT",
     image: "/projects/sage/amenities/squash_court.webp",
      watermark: "Artistic Impression",
    },
     {
      id: "jogging area",
      label: "JOGGING TRACK",
     image: "/projects/sage/amenities/jogging_area.webp",
      watermark: "Artistic Impression",
    },
    {
      id: "swimming-pool",
      label: "Sky Pool & Family Pool",
     image: "/projects/sage/amenities/swimming.webp",
      watermark: "Artistic Impression",
    },
    
    
    
  ],
};

const GALLERY_DATA: GalleryProps = {
  headingLine1: "A PRIVATE WORLD,",
  headingLine2: "WORTH",
  cursiveText: "Exploring.",
  horseImage: "/microsite/iris/gallery/horse.png",
  walkthrough: {
    type: "video",
    src: "/home/locations/sage.mp4",
    thumbnail: "/home/sage_thumbnail.webp",
    label: "WALKTHROUGH",
    alt: "IRIS Walkthrough",
  },
  viewAllLabel: "VIEW FULL GALLERY",
  images: [
    {
      src: "/projects/sage/gallery/sage_ov.webp",
      alt: "IRIS Clubhouse Lobby",
      title: "Clubhouse Lobby",
      watermark: "Artistic Impression",
    },
    {
     src: "/projects/sage/gallery/sage_skyview_.jpg",
      alt: "IRIS Yoga & Wellness Studio",
      title: "Yoga & Wellness Studio",
      watermark: "Artistic Impression",
    },
    {
      src: "/projects/sage/gallery/gf_familylounge.webp",
      alt: "IRIS Twin Towers & Sky Island",
      title: "Twin Towers & Sky Island",
      watermark: "Artistic Impression",
    },
    {
      src: "/projects/sage/gallery/Gf_interior.webp",
      alt: "IRIS Clubhouse Lobby",
      title: "Clubhouse Lobby",
      watermark: "Artistic Impression",
    },
    {
      src: "/projects/sage/gallery/gf_livingdinning.webp",
      alt: "IRIS Yoga & Wellness Studio",
      title: "Yoga & Wellness Studio",
      watermark: "Artistic Impression",
    },
    {
      src: "/projects/sage/gallery/gf_livingroom.webp",
      alt: "IRIS Twin Towers & Sky Island",
      title: "Twin Towers & Sky Island",
      watermark: "Artistic Impression",
    },
    {
      src: "/projects/sage/gallery/FF_livingroom.webp",
      alt: "IRIS Clubhouse Lobby",
      title: "Clubhouse Lobby",
      watermark: "Artistic Impression",
    },
    {
      src: "/projects/sage/gallery/FF_kitcheninterior.webp",
      alt: "IRIS Yoga & Wellness Studio",
      title: "Yoga & Wellness Studio",
      watermark: "Artistic Impression",
    },
    {
      src: "/projects/sage/gallery/FF_familylounge.webp",
      alt: "IRIS Twin Towers & Sky Island",
      title: "Twin Towers & Sky Island",
      watermark: "Artistic Impression",
    },
     {
      src: "/projects/sage/gallery/FF_Bedroom.webp",
      alt: "IRIS Twin Towers & Sky Island",
      title: "Twin Towers & Sky Island",
      watermark: "Artistic Impression",
    },
     {
      src: "/projects/sage/gallery/SF_Bedroom.webp",
      alt: "IRIS Twin Towers & Sky Island",
      title: "Twin Towers & Sky Island",
      watermark: "Artistic Impression",
    },
     {
      src: "/projects/sage/gallery/SF_masterbedroom.webp",
      alt: "IRIS Twin Towers & Sky Island",
      title: "Twin Towers & Sky Island",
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
      { id: "lifts", name: "Lifts" },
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
          "RCC framed structure with earthquake-resistant foundation. Solid cement concrete blocks for internal and external walls.",
      },
      {
        id: "detail-3",
        childId: "plastering",
        title: "Internal & External Plastering",
        description:
          "Double-coat cement plaster with smooth finish for internal and external walls.",
      },
      {
        id: "detail-4",
        childId: "exterior-finishes",
        title: "External Painting & Cladding",
        description:
          "Textured or smooth finish with two coats of exterior emulsion paint and exterior cladding as per architectural design.",
      },
      {
        id: "detail-5",
        childId: "railings",
        title: "Staircase & Balcony Railings",
        description:
          "Stainless steel handrails for staircases and glass balcony railings as per design intent.",
      },
      {
        id: "detail-6",
        childId: "lifts",
        title: "Lift Provision",
        description: "Provision for lifts in villas.",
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
        id: "detail-7",
        childId: "flooring",
        title: "Flooring & Surface Finishes",
        description:
          "Drawing & Living Rooms: Imported marble flooring and skirting as per design.\nLobby, Home Theatre & Dining: Glazed vitrified tile flooring and skirting.\nBedrooms, Walk-in Closets, Pooja Room & Kitchen: Glazed vitrified tile flooring and skirting.\nBalconies & Sit-outs: Wood-finish matte vitrified tiles.\nToilets & Utility: Anti-skid ceramic tiles.\nStaircase: Granite flooring.\nParking & Driveway: Rough-finish granite or pavers as per architectural intent.\nSwimming Pool Deck: Wood-finish vitrified tiles.",
      },
      {
        id: "detail-8",
        childId: "joinery-works",
        title: "Doors, Windows & Joinery",
        description:
          "Main Door: Factory-made solid or engineered wood frame with solid-core shutter, teak veneer on both sides, PU coating, designer hardware and smart lock.\nInternal Doors: Factory-made solid or engineered wood frames with 8 ft. high solid-core shutters, veneer on both sides and PU coating.\nToilet Doors: Factory-made solid or engineered wood frames with 8 ft. high solid-core shutters, veneer and PU coating on one side, with PU paint and laminate finish on the other.\nHardware: Hardware from reputed brands.\nUtility Doors: Aluminium doors as per design.\nBalcony Sliding Doors: Aluminium glazed sliding doors with toughened glass, hardware and provision for mosquito mesh tracks.\nWindows: Aluminium sliding windows with toughened glass, hardware and provision for mosquito mesh tracks.\nVentilators: Aluminium-framed glass ventilators with hardware.",
      },
      {
        id: "detail-9",
        childId: "painting",
        title: "Internal Painting & Finishes",
        description:
          "Smooth putty finish with two coats of acrylic emulsion paint.",
      },
      {
        id: "detail-10",
        childId: "wall-cladding",
        title: "Toilet & Utility Wall Finishes",
        description:
          "Toilets: Glazed ceramic wall tiles up to false ceiling level, as per design.\nUtility: Ceramic tile dado.",
      },
      {
        id: "detail-11",
        childId: "kitchen-utility",
        title: "Kitchen & Utility Provisions",
        description:
          "Water Connections: Treated water supply with water meters and provision for an RO system.\nExhaust: Provision for chimney.\nUtility: Provision for washing machine and dishwasher.",
      },
      {
        id: "detail-12",
        childId: "bathroom-fixtures",
        title: "CP Fittings & Sanitaryware",
        description:
          "Washbasins with granite countertops and wall-mounted WCs in all bathrooms.\nMaster Bedroom Toilet: Three-way diverter with shower, spout and hand shower.\nOther Toilets: Single-lever tap and shower mixer with shower and spout.\nCP fittings and sanitaryware from reputed brands.",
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
      { id: "electrical", name: "Electrical" },
      { id: "power-backup", name: "Power Backup" },
      { id: "water-sewage", name: "Water & Sewage Treatment" },
      { id: "plumbing", name: "Plumbing" },
      { id: "communication", name: "Communication" },
      { id: "heat-pump", name: "Heat Pump" },
      { id: "swimming-pool", name: "Swimming Pool" },
      { id: "roads", name: "Roads" },
    ],
    childList: [
      {
        id: "detail-13",
        childId: "automation",
        title: "Smart-Home Automation",
        description:
          "Wired smart-home automation with smart assistant for lighting control in all villas. Makes: Hager, Schneider, Lutron or equivalent.",
      },
      {
        id: "detail-14",
        childId: "electrical",
        title: "Electrical Infrastructure",
        description:
          "Wiring: Concealed copper wiring from Havells, Polycab, RR Kabel or equivalent.\nSwitches: Modular switches from Schneider, Legrand or equivalent.\nLighting: LED fixtures across common areas and landscaped spaces.\nPower Supply: Three-phase power supply with prepaid energy meters for each villa.\nCircuit Protection: Miniature circuit breakers for each distribution board. Makes: Schneider, Legrand, ABB or equivalent.\nPower Outlets: Air-conditioning outlets in drawing rooms, living rooms and all bedrooms.\nAppliance Provisions: Power points for refrigerators, dishwashers, geysers and cooking appliances.",
      },
      {
        id: "detail-15",
        childId: "power-backup",
        title: "Generator Power Backup",
        description:
          "100% DG power backup with prepaid energy metering for DG and EB power billing.",
      },
      {
        id: "detail-16",
        childId: "water-sewage",
        title: "Water Supply & Treatment Systems",
        description:
          "WTP: Treated domestic water through a dedicated water-softening system with individual water meters and pneumatic supply system.\nSTP: On-site sewage treatment plant of adequate capacity as per applicable norms. Treated water utilised for landscaping and flushing.\nMunicipal Water: Municipal water points with individual water meters.",
      },
      {
        id: "detail-17",
        childId: "plumbing",
        title: "Internal Water Distribution",
        description:
          "Internal distribution lines enclosed within box-type enclosures. A 1,000-litre PVC backup water tank on each villa terrace.",
      },
      {
        id: "detail-18",
        childId: "communication",
        title: "Internet, Television & Telecom",
        description:
          "Provision for internet, television and intercom connectivity.",
      },
      {
        id: "detail-19",
        childId: "heat-pump",
        title: "Heat Pump Provision",
        description: "Provision for heat pump systems.",
      },
      {
        id: "detail-20",
        childId: "swimming-pool",
        title: "Private Swimming Pool",
        description: "Individual swimming pool for each villa.",
      },
      {
        id: "detail-21",
        childId: "roads",
        title: "Internal Road Infrastructure",
        description: "40 ft. wide bituminous-finish roads as per landscape intent.",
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
      { id: "access-control", name: "Access Control" },
      { id: "building-management", name: "Building Management" },
      { id: "parking-ev", name: "Parking & EV Charging" },
    ],
    childList: [
      {
        id: "detail-22",
        childId: "security-surveillance",
        title: "Community Security Systems",
        description:
          "Security cabins at all entrances and exits, with peripheral CCTV coverage. CCTV surveillance at designated locations, including project entrances, sports areas, clubhouse and parking areas, as per consultant recommendations.",
      },
      {
        id: "detail-23",
        childId: "smart-access",
        title: "Intelligent Access Systems",
        description:
          "Smart locks and intelligent video door phones from Yale, Samsung or equivalent, as applicable.",
      },
      {
        id: "detail-24",
        childId: "access-control",
        title: "Controlled Community Access",
        description:
          "Provision for access control systems at the clubhouse and main entry and exit passages. Proposed boom barriers.",
      },
      {
        id: "detail-25",
        childId: "building-management",
        title: "Integrated Building Management System",
        description:
          "BMS for electricity, gas and water consumption with prepaid meters and centralised billing.",
      },
      {
        id: "detail-26",
        childId: "parking-ev",
        title: "Dedicated Parking Infrastructure",
        description:
          "Three dedicated car parking spaces and provision for one EV charging point per villa.",
      },
    ],
  },
];

const locationAdvData: LocationAdvProps = {
  heading: {
    main: "A WORLD APART.",
    sub: "YET REMARKABLY ",
    cursive: "Connected.",
  },
  categories: [
    {
      category: "BUSINESS / IT INSTITUTIONS",
      items: [
        { title: "Google", distance: "22", distanceType: "MINS" },
        { title: "Amazon", distance: "23", distanceType: "MINS" },
        { title: "Wipro", distance: "23", distanceType: "MINS" },
        { title: "Infosys", distance: "23", distanceType: "MINS" },
        { title: "Accenture", distance: "25", distanceType: "MINS" },
        { title: "Microsoft", distance: "25", distanceType: "MINS" },
      ],
    },
    {
      category: "EDUCATION INSTITUTIONS",
      items: [
        { title: "Delhi Public School", distance: "5", distanceType: "MINS" },
        { title: "Birla Open Minds School", distance: "5", distanceType: "MINS" },
        { title: "Samasthi International School", distance: "10", distanceType: "MINS" },
        { title: "ICFAI Business School", distance: "10", distanceType: "MINS" },
        { title: "Rockwell International", distance: "15", distanceType: "MINS" },
      ],
    },
    {
      category: "HOTELS",
      items: [
        { title: "Golkonda Resorts & Spa", distance: "15", distanceType: "MINS" },
        { title: "Hyatt Gachibowli", distance: "20", distanceType: "MINS" },
        { title: "Sheraton Hyderabad", distance: "20", distanceType: "MINS" },
        { title: "Oakwood Hotel", distance: "20", distanceType: "MINS" },
        { title: "Radisson Hotel", distance: "30", distanceType: "MINS" },
      ],
    },
    {
      category: "HEALTHCARE FACILITIES",
      items: [
        { title: "Continental Hospital", distance: "18", distanceType: "MINS" },
        { title: "Sunshine Hospital", distance: "22", distanceType: "MINS" },
        { title: "AIG Hospital", distance: "25", distanceType: "MINS" },
      ],
    },
    {
      category: "ENTERTAINMENT & SHOPPING",
      items: [
        { title: "Skyzone", distance: "10", distanceType: "MINS" },
        { title: "Gandipet Lake", distance: "10", distanceType: "MINS" },
        { title: "Sarath City Capital Mall", distance: "30", distanceType: "MINS" },
      ],
    },
    {
      category: "PUBLIC TRANSPORT",
      items: [
        { title: "ORR", distance: "10", distanceType: "MINS" },
        { title: "RGIA Airport", distance: "43", distanceType: "MINS" },
      ],
    },
    {
      category: "IMPORTANT NEARBY LOCATIONS",
      items: [
        { title: "Kollur SEZ", distance: "5", distanceType: "MINS" },
        { title: "Neopolis", distance: "9", distanceType: "MINS" },
        { title: "Kokapet SEZ", distance: "15", distanceType: "MINS" },
        { title: "US Consulate", distance: "17", distanceType: "MINS" },
        { title: "Financial District", distance: "20", distanceType: "MINS" },
        { title: "Wave Rock", distance: "21", distanceType: "MINS" },
      ],
    },
  ],
};
const CONSTRUCTION_UPDATE_DATA: ConstructionUpdateProps = {
  headingLine1: "FROM VISION",
  headingLine2: "TO ",
  cursiveText: "Reality",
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
    que: "What villa configurations are available at SAGE?",
    ans: "SAGE comprises 169 four-bedroom villas across 20.86 acres, available in 335 and 400 sq. yd. plot sizes with east- and west-facing configurations.",
  },
  {
    id: "2",
    que: "What distinguishes the individual villas at SAGE?",
    ans: "Each villa features a private indoor swimming pool, spacious living areas, a master suite with a private balcony, walk-in closets, three dedicated car parking spaces and two rooms for domestic help.",
  },
  {
    id: "3",
    que: "What lifestyle and recreational facilities are available at SAGE?",
    ans: "SAGE features a 28,500 sq. ft. clubhouse with a mini bowling alley, open-air theatre, spa, salon, gymnasium, outdoor café and sports facilities, complemented by landscaped recreational spaces.",
  },
  {
    id: "4",
    que: "What premium specifications are incorporated into the villas?",
    ans: "The villas feature imported marble flooring in drawing and living rooms, toughened-glass windows, premium bathroom fittings, smart-home lighting automation, lift provision and provision for EV charging.",
  },
  {
    id: "5",
    que: "How well connected is SAGE to Hyderabad's key destinations?",
    ans: "Located in Kollur, SAGE is approximately 10 minutes from the Outer Ring Road, nine minutes from Neopolis and 20 minutes from the Financial District, with convenient access to schools, hospitals and major corporate destinations.",
  },
];

const faqsData: FaqsSectionProps = {
  faqs: faqsList,
  heading: {
    main: "THE DETAILS ",
    sub: "BEHIND THE",
    cursive: "Distinction.",
  },
  files: {
    charImage: "/projects/horse.png",
  },
  alt: "Char Image",
  description:
    "Explore the finer aspects of SAGE, from its private villas and architectural details to the experiences that make it a distinctive residential retreat.",
};
const FLOOR_PLAN_DATA: FloorPlanProps = {
  sectionLabel: "FLOOR PLANS",
  downloadLabel: "DOWNLOAD SITE PLAN",
  downloadHref: "/microsite/iris/floor-plan/master-plan.png",
  masterPlanImage: "/microsite/iris/floor-plan/master-plan.png",
  masterPlanAlt: "IRIS Master Plan",
  masterPlanLabel: "MASTER PLAN",
  headingLine1: "THE ANATOMY",
  headingLine2: "OF A",
  cursiveText: "Retreat",
  mascotImage: "/microsite/iris/floor-plan/leopard.png",
  mascotAlt: "IRIS Leopard Mascot",
  viewPlanLabel: "VIEW PLAN",
  plans: [
    {
      id: "Ground Floor Plan",
      title: "Ground Floor Plan",
      units: "East Facing",
      area: "335 Sq.yards",
      images: [
        {
          src: "/projects/sage/plan/East_335gf_.webp",
          alt: "Ground Floor Plan",
        },
      ],
    },
    {
      id: "First Floor Plan",
      title: "First Floor Plan",
      units: "East Facing",
      area: "335 Sq.yards",
      images: [
        {
         src: "/projects/sage/plan/East_335ff_.webp",
          alt: "First Floor Plan",
        },
      ],
    },
    {
    id: "Ground Floor Plan",
      title: "Ground Floor Plan",
      units: "East Facing",
      area: "400 Sq.yards",
      images: [
        {
           src: "/projects/sage/plan/East_400gf_.webp",
          alt: "Ground Floor Plan",
        },
      ],
    },
    {
      id: "First Floor Plan",
      title: "First Floor Plan",
      units: "East Facing",
      area: "400 Sq.yards",
      images: [
        {
           src: "/projects/sage/plan/East_400ff_.webp",
          alt: "First Floor Plan",
        },
      ],
    },
    // west
      {
      id: "Ground Floor Plan",
      title: "Ground Floor Plan",
      units: "West Facing",
      area: "400 Sq.yards",
      images: [
        {
          src: "/projects/sage/plan/West_400gf_.webp",
          alt: "Ground Floor Plan",
        },
      ],
    },
    {
      id: "First Floor Plan",
      title: "First Floor Plan",
      units: "West Facing",
      area: "400 Sq.yards",
      images: [
        {
         src: "/projects/sage/plan/West_400ff_.webp",
          alt: "First Floor Plan",
        },
      ],
    },
    {
    id: "Ground Floor Plan",
      title: "Ground Floor Plan",
      units: "West Facing",
      area: "335 Sq.yards",
      images: [
        {
           src: "/projects/sage/plan/West_335GF_.webp",
          alt: "Ground Floor Plan",
        },
      ],
    },
    {
      id: "First Floor Plan",
      title: "First Floor Plan",
      units: "West Facing",
      area: "335 Sq.yards",
      images: [
        {
           src: "/projects/sage/plan/West_335ff_.webp",
          alt: "First Floor Plan",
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
