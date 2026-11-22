import heroShowroom from "@/assets/hero-showroom.jpg";
import carDetailing from "@/assets/gallery/car-detailing.jpg";
import doorstepEvaluation from "@/assets/gallery/doorstep-evaluation.jpg";
import familyNewCar from "@/assets/gallery/family-new-car.jpg";
import hatchbackCity from "@/assets/gallery/hatchback-city-motion.jpg";
import innovaAerial from "@/assets/gallery/innova-aerial.jpg";
import interiorDashboard from "@/assets/gallery/interior-dashboard.jpg";
import keysHandover from "@/assets/gallery/keys-handover.jpg";
import loanHandshake from "@/assets/gallery/loan-handshake.jpg";
import lotAtDusk from "@/assets/gallery/lot-at-dusk.jpg";
import mechanicInspection from "@/assets/gallery/mechanic-inspection.jpg";
import papersAndKeys from "@/assets/gallery/papers-and-keys.jpg";
import scorpioHill from "@/assets/gallery/scorpio-hill-road.jpg";
import sedanNight from "@/assets/gallery/sedan-night-trails.jpg";
import seltosMonsoon from "@/assets/gallery/seltos-monsoon.jpg";
import suvHighway from "@/assets/gallery/suv-highway-motion.jpg";
import testDrive from "@/assets/gallery/test-drive.jpg";

export type Photo = { src: string; alt: string; caption: string };

export const PHOTOS = {
  showroom: { src: heroShowroom, alt: "Ranch Car Bazar showroom lot at sunset", caption: "Our lot on Kanke Road" },
  suvHighway: { src: suvHighway, alt: "White SUV driving on a highway at sunset", caption: "Highway ready SUVs" },
  hatchbackCity: { src: hatchbackCity, alt: "Red hatchback driving through city traffic", caption: "Easy city hatchbacks" },
  scorpioHill: { src: scorpioHill, alt: "Black SUV climbing a hill road through forest", caption: "Built for Jharkhand roads" },
  sedanNight: { src: sedanNight, alt: "Silver sedan driving on a flyover at night", caption: "Comfortable sedans" },
  seltosMonsoon: { src: seltosMonsoon, alt: "Maroon SUV splashing through monsoon rain", caption: "Monsoon tested" },
  innovaAerial: { src: innovaAerial, alt: "White MPV on a road through golden paddy fields", caption: "Family trips in an MPV" },
  keysHandover: { src: keysHandover, alt: "Couple receiving car keys from a salesman", caption: "Key handover day" },
  familyNewCar: { src: familyNewCar, alt: "Family standing beside their new car with a garland", caption: "Another happy family" },
  mechanic: { src: mechanicInspection, alt: "Mechanic inspecting a car engine with a torch", caption: "Every car inspected" },
  detailing: { src: carDetailing, alt: "Worker washing and polishing a blue SUV", caption: "Cleaned and polished" },
  interior: { src: interiorDashboard, alt: "Car dashboard and steering wheel interior", caption: "Interiors checked too" },
  loan: { src: loanHandshake, alt: "Loan officer shaking hands with a customer", caption: "Quick car loans" },
  evaluation: { src: doorstepEvaluation, alt: "Evaluator photographing a car at a customer's home", caption: "Doorstep evaluation" },
  lotDusk: { src: lotAtDusk, alt: "Rows of used cars on the lot at dusk with string lights", caption: "The lot after sunset" },
  testDrive: { src: testDrive, alt: "Woman smiling while test driving a car", caption: "Test drive before you buy" },
  papers: { src: papersAndKeys, alt: "Car keys and registration papers on a desk", caption: "Paperwork handled" },
} satisfies Record<string, Photo>;

/** Cars in motion, used by the home slideshow and moving strips. */
export const MOTION_PHOTOS: Photo[] = [
  PHOTOS.suvHighway,
  PHOTOS.scorpioHill,
  PHOTOS.sedanNight,
  PHOTOS.seltosMonsoon,
  PHOTOS.hatchbackCity,
  PHOTOS.innovaAerial,
];

/** Sample car photos stored in /public/cars. */
export const LOT_PHOTOS: Photo[] = [
  { src: "/cars/swift.jpg", alt: "Red Maruti Swift", caption: "Maruti Swift" },
  { src: "/cars/creta.jpg", alt: "Hyundai Creta", caption: "Hyundai Creta" },
  { src: "/cars/city.jpg", alt: "Honda City", caption: "Honda City" },
  { src: "/cars/nexon.jpg", alt: "Tata Nexon", caption: "Tata Nexon" },
  { src: "/cars/scorpio.jpg", alt: "Mahindra Scorpio", caption: "Mahindra Scorpio" },
  { src: "/cars/baleno.jpg", alt: "Maruti Baleno", caption: "Maruti Baleno" },
  { src: "/cars/innova.jpg", alt: "Toyota Innova", caption: "Toyota Innova" },
  { src: "/cars/seltos.jpg", alt: "Kia Seltos", caption: "Kia Seltos" },
];

export const LIFE_PHOTOS: Photo[] = [
  PHOTOS.keysHandover,
  PHOTOS.mechanic,
  PHOTOS.familyNewCar,
  PHOTOS.detailing,
  PHOTOS.testDrive,
  PHOTOS.lotDusk,
  PHOTOS.interior,
  PHOTOS.papers,
];
