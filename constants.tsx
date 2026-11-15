
import { Product, StockItem, RentalItem } from './types.ts';

export const PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Business-Grade Laptops',
    category: 'Laptops & PCs',
    description: 'Refurbished units sourced from corporate IT assets. Inspected for standard office productivity.',
    priceRange: 'Price starts from ₹14,500*',
    image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80',
    grades: ['A', 'B']
  },
  {
    id: '2',
    name: 'Air Conditioners',
    category: 'Home Appliances',
    description: 'Tested and cleaned Split and Window AC units. Sourced from retail returns and open-box inventory.',
    priceRange: 'Price starts from ₹18,000*',
    image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=800&q=80',
    grades: ['A', 'B']
  },
  {
    id: '3',
    name: 'Smart Televisions',
    category: 'Home Appliances',
    description: 'Inspected LED and Smart TVs. Functional testing performed on display and connectivity modules.',
    priceRange: 'Price starts from ₹8,500*',
    image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=800&q=80',
    grades: ['A', 'B']
  },
  {
    id: '4',
    name: 'Refrigerators',
    category: 'Home Appliances',
    description: 'Single and double door units. Cooling and compressor stability verified through standard checks.',
    priceRange: 'Price starts from ₹9,500*',
    image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80',
    grades: ['A', 'B', 'C']
  },
  {
    id: '5',
    name: 'Laser Printers',
    category: 'Printers & Office',
    description: 'Refurbished monochrome and color laser printers. Roller and toner assembly inspected for reuse.',
    priceRange: 'Price starts from ₹5,500*',
    image: 'https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?auto=format&fit=crop&w=800&q=80',
    grades: ['A', 'B', 'C']
  },
  {
    id: '6',
    name: 'Washing Machines',
    category: 'Home Appliances',
    description: 'Semi and fully automatic machines. Mechanical and drainage systems tested for functionality.',
    priceRange: 'Price starts from ₹7,000*',
    image: 'https://images.unsplash.com/photo-1626806819282-2c1dc01a5e0c?auto=format&fit=crop&w=800&q=80',
    grades: ['A', 'B']
  }
];

export const STOCK_ITEMS: StockItem[] = [
  {
    id: 'S1',
    modelName: 'EliteBook 840 G6',
    brand: 'HP',
    category: 'Laptops',
    grade: 'A',
    price: 24500,
    quantity: 8,
    location: 'Ranchi Whse',
    image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80',
    status: 'In Stock',
    visibility: 'Show',
    lastUpdated: 'May 20, 2024',
    specs: ['Core i5 8th Gen', '16GB DDR4 RAM', '512GB NVMe SSD', '14" FHD Display'],
    conditionNotes: 'Excellent condition, original corporate lease unit.'
  },
  {
    id: 'S2',
    modelName: 'Latitude 7490',
    brand: 'Dell',
    category: 'Laptops',
    grade: 'B',
    price: 21000,
    quantity: 3,
    location: 'Ranchi Whse',
    image: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=800&q=80',
    status: 'In Stock',
    visibility: 'Show',
    lastUpdated: 'May 22, 2024',
    specs: ['Core i7 8th Gen', '8GB RAM', '512GB SSD', 'Backlit Keyboard'],
    conditionNotes: 'Minor scuffs on lid, screen perfect.'
  },
  {
    id: 'S3',
    modelName: 'Smart LED TV 32"',
    brand: 'Samsung',
    category: 'Appliances',
    grade: 'A',
    price: 11999,
    quantity: 5,
    location: 'Lohardaga Hub',
    image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=800&q=80',
    status: 'In Stock',
    visibility: 'Show',
    lastUpdated: 'May 18, 2024',
    specs: ['HD Ready', 'Netflix/Prime Support', '2 HDMI Ports'],
    conditionNotes: 'Open box return, as good as new.'
  }
];

export const RENTAL_ITEMS: RentalItem[] = [
  {
    id: 'R1',
    name: '7kg Fully Automatic Washing Machine',
    category: 'Laundry',
    monthlyRent: 850,
    deposit: 3000,
    minPeriod: '3 Months',
    quantity: 12,
    image: 'https://images.unsplash.com/photo-1626806819282-2c1dc01a5e0c?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'R2',
    name: '190L Single Door Refrigerator',
    category: 'Kitchen',
    monthlyRent: 750,
    deposit: 2500,
    minPeriod: '3 Months',
    quantity: 8,
    image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'R3',
    name: '1.5 Ton Split AC (High Efficiency)',
    category: 'Cooling',
    monthlyRent: 1800,
    deposit: 5000,
    minPeriod: '6 Months',
    quantity: 5,
    image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'R4',
    name: 'Advanced RO Water Purifier',
    category: 'Health',
    monthlyRent: 450,
    deposit: 1500,
    minPeriod: '3 Months',
    quantity: 15,
    image: 'https://images.unsplash.com/photo-1585837554808-a19e1874737d?auto=format&fit=crop&w=800&q=80'
  }
];

export const REFURB_STEPS = [
  {
    title: 'Visual Inspection',
    icon: 'fa-eye',
    description: 'Assessment of physical state to determine cosmetic grade.'
  },
  {
    title: 'Functional Testing',
    icon: 'fa-microchip',
    description: 'Verification of core hardware and electronic components.'
  },
  {
    title: 'Cleaning',
    icon: 'fa-soap',
    description: 'Standard cleaning of external surfaces and accessible parts.'
  },
  {
    title: 'Data Removal',
    icon: 'fa-broom',
    description: 'Sanitization of storage media in IT equipment.'
  },
  {
    title: 'Final Grading',
    icon: 'fa-list-check',
    description: 'Categorization based on physical condition and age.'
  }
];
