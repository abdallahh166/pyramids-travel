import heroPyramids from '@/assets/hero-pyramids.jpg';
import nileCruise from '@/assets/nile-cruise.jpg';
import redSeaBeach from '@/assets/red-sea-beach.jpg';
import luxorTemple from '@/assets/luxor-temple.jpg';
import aswan from '@/assets/aswan.jpg';
import sharmDiving from '@/assets/sharm-diving.jpg';
import alexandria from '@/assets/alexandria.jpg';
import cairoCity from '@/assets/cairo-city.jpg';
import hurghada from '@/assets/hurghada.jpg';
import aboutHero from '@/assets/about-hero.jpg';

export const images = {
  heroPyramids,
  nileCruise,
  redSeaBeach,
  luxorTemple,
  aswan,
  sharmDiving,
  alexandria,
  cairoCity,
  hurghada,
  aboutHero,
};

// Map package slugs to images
export const packageImages: Record<string, string> = {
  'cairo-pyramids-discovery': heroPyramids,
  'nile-cruise-adventure': nileCruise,
  'red-sea-beach-escape': redSeaBeach,
  'ultimate-egypt-explorer': luxorTemple,
  'sharm-el-sheikh-diving': sharmDiving,
  'alexandria-heritage-tour': alexandria,
};

// Map destination names to images
export const destinationImages: Record<string, string> = {
  'Cairo': cairoCity,
  'Luxor': luxorTemple,
  'Aswan': aswan,
  'Hurghada': hurghada,
  'Sharm El Sheikh': sharmDiving,
  'Alexandria': alexandria,
};

export default images;
