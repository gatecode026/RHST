import type { Metadata } from 'next';

/**
 * Page titles, descriptions and keywords from the SEO sheet ("Vedvet meta tag", Sheet2),
 * keyed by URL path. Only these exact pages use them: filtered or paged listings keep their generated metadata.
 */
export const PAGE_SEO: Record<string, { title: string; description: string; keywords: string[] }> = {
  "/": {
    title: "B2B IT Hardware, Electronics & IT Services | Valnqix",
    description: "Source bulk IT hardware, laptops, SSDs, smart TVs, peripherals, and enterprise IT support services from verified suppliers across India at Valnqix.",
    keywords: ["b2b it hardware", "it hardware marketplace", "enterprise it solutions"],
  },
  "/products": {
    title: "Buy IT Hardware & Electronics Online in India | Valnqix",
    description: "Explore wholesale and retail IT hardware at Valnqix, including laptops, desktops, SSDs, external hard drives, smart TVs, cameras, and computer peripherals.",
    keywords: ["buy it hardware online", "wholesale electronics india", "computer hardware"],
  },
  "/about": {
    title: "About Valnqix | B2B IT Hardware & Services Platform",
    description: "Learn how Valnqix connects businesses and buyers with verified IT hardware suppliers, bulk electronics procurement, and reliable technical support across India.",
    keywords: ["about valnqix", "b2b electronics platform india"],
  },
  "/contact": {
    title: "Contact Valnqix | Bulk IT Hardware & Service Quotes",
    description: "Get in touch with Valnqix for bulk IT hardware pricing, verified supplier inquiries, corporate procurement quotes, and on-site IT support services in India.",
    keywords: ["contact valnqix", "bulk it hardware quotes", "supplier inquiry"],
  },
  "/services/amc": {
    title: "Computer & IT AMC Services for Businesses | Valnqix",
    description: "Minimize downtime with comprehensive annual maintenance contracts (AMC) for office desktops, laptops, servers, and IT infrastructure across India at Valnqix.",
    keywords: ["computer amc services", "it annual maintenance contract"],
  },
  "/services/it-support": {
    title: "Managed IT Support Services for Offices | Valnqix",
    description: "Get fast on-site and remote IT support services for troubleshooting, network setup, workstation maintenance, and business continuity with Valnqix.",
    keywords: ["it support services", "managed it support india"],
  },
  "/services/installation": {
    title: "CCTV Camera & IT Hardware Installation | Valnqix",
    description: "Book professional CCTV camera installation, office networking, AV setup, and enterprise IT hardware deployment services across India through Valnqix.",
    keywords: ["cctv camera installation service", "it hardware installation"],
  },
  "/services/repair-maintenance": {
    title: "Computer, Motherboard & Printer Repair | Valnqix",
    description: "Fast computer repair near you for desktops, laptops, motherboards, and printers. Get expert diagnostics and genuine spare parts replacement at Valnqix.",
    keywords: ["computer repair near me", "motherboard repair service", "printer repair near me"],
  },
  "/services/cloud": {
    title: "Virtual Desktop Infrastructure & Cloud IT | Valnqix",
    description: "Scale your remote workforce with secure virtual desktop infrastructure (VDI), cloud migration, data backup, and managed cloud solutions from Valnqix.",
    keywords: ["virtual desktop infrastructure", "cloud services for business"],
  },
  "/services/consultation": {
    title: "IT Infrastructure & Hardware Consultation | Valnqix",
    description: "Plan cost-effective IT procurement, office networking, and hardware upgrades with expert enterprise IT consultation services tailored to your business at Valnqix.",
    keywords: ["it infrastructure consultation", "enterprise it consulting"],
  },
  "/products/electronics": {
    title: "Buy Commercial & Consumer Electronics Online | Valnqix",
    description: "Shop genuine electronics, networking routers, power supplies, graphics cards, and AV accessories at competitive retail and B2B prices on Valnqix.",
    keywords: ["commercial electronics online", "networking & pc components"],
  },
  "/products/television": {
    title: "Smart TVs, 4K LED TVs & Monitors Online | Valnqix",
    description: "Compare 32 inch, 43 inch, and 55 inch 4K smart TV prices in India alongside commercial monitors and mounts from top brands at Valnqix.",
    keywords: ["32 inch smart tv price in india", "43 inch smart tv price in india", "55 inch 4k smart tv price in india"],
  },
  "/products/speakers": {
    title: "Speakers, Soundbars & Pro Audio Systems | Valnqix",
    description: "Buy Bluetooth speakers, home theater soundbars, subwoofers, amplifiers, and commercial audio systems at competitive prices across India on Valnqix.",
    keywords: ["bluetooth speakers online", "home theater soundbars", "commercial audio"],
  },
  "/products/laptops-computers": {
    title: "Laptops, All-in-One PCs & Desktops Online | Valnqix",
    description: "Compare Dell XPS 13 laptops, Lenovo and Dell all-in-one desktops, Acer PCs, and RAM upgrades for home and enterprise procurement at Valnqix.",
    keywords: ["dell xps 13 laptop price in india", "lenovo all in one desktop", "dell all in one desktop", "acer desktop price"],
  },
  "/products/camera": {
    title: "Desktop Camera Price, HD Webcams & Cameras | Valnqix",
    description: "Compare desktop camera prices, 1080p HD webcams, DSLR & mirrorless cameras, dashcams, and Wi-Fi security cameras with pan-India delivery at Valnqix.",
    keywords: ["desktop camera price", "hd webcam for pc", "digital cameras", "dash cam", "wifi security camera"],
  },
  "/products/storage-devices": {
    title: "SSDs, External Hard Drives & Memory Cards | Valnqix",
    description: "Compare 500GB and 1TB SSD prices, external 1TB SSDs, portable hard drives, and 256GB memory cards for fast, reliable data storage at Valnqix.",
    keywords: ["1tb ssd price", "500 gb ssd price", "1tb ssd external", "1 tb hard disk external", "256 gb memory card"],
  },
  "/products/keyboard-mouse": {
    title: "Wireless Keyboard, Mouse & Gaming Combos | Valnqix",
    description: "Shop Dell and Zebronics wireless keyboard and mouse combos, budget sets under 500, and RGB gaming peripherals for offices and home setups at Valnqix.",
    keywords: ["wireless keyboard and mouse", "keyboard and mouse combo", "dell wireless keyboard and mouse", "zebronics keyboard and mouse", "wireless keyboard and mouse combo under 500", "gaming keyboard and mouse combo"],
  },
  "/suppliers": {
    title: "Verified IT Hardware & Electronics Suppliers | Valnqix",
    description: "Connect directly with verified IT hardware, computer, peripheral, and electronics suppliers for wholesale orders and B2B sourcing across India on Valnqix.",
    keywords: ["verified it hardware suppliers", "b2b electronics suppliers india"],
  },
  "/suppliers/electronics": {
    title: "Verified Electronics Suppliers & Wholesalers | Valnqix",
    description: "Source bulk consumer and commercial electronics, networking gear, and accessories from verified wholesale suppliers across India on Valnqix.",
    keywords: ["electronics wholesale suppliers india", "b2b electronics distributors"],
  },
  "/suppliers/laptops-computers": {
    title: "Verified Laptop & Desktop Computer Suppliers | Valnqix",
    description: "Find trusted B2B laptop, desktop PC, all-in-one computer, and workstation suppliers for corporate and bulk IT hardware procurement on Valnqix.",
    keywords: ["wholesale laptop suppliers india", "b2b desktop computer suppliers"],
  },
  "/suppliers/television": {
    title: "Verified Smart TV & Display Suppliers India | Valnqix",
    description: "Connect with verified wholesale suppliers for 4K smart TVs, commercial LED displays, monitors, and projectors for retail and institutional orders on Valnqix.",
    keywords: ["smart tv wholesale suppliers india", "commercial display suppliers"],
  },
  "/suppliers/speakers": {
    title: "Verified Audio & Speaker Suppliers in India | Valnqix",
    description: "Source bulk Bluetooth speakers, soundbars, home theater systems, and commercial audio equipment from verified suppliers across India on Valnqix.",
    keywords: ["speaker wholesale suppliers india", "commercial audio suppliers"],
  },
  "/suppliers/camera": {
    title: "Verified Camera, Webcam & CCTV Suppliers | Valnqix",
    description: "Source bulk HD desktop webcams, CCTV surveillance cameras, digital cameras, and dashcams from verified wholesale suppliers across India at Valnqix.",
    keywords: ["wholesale camera suppliers india", "webcam & cctv distributors", "b2b camera vendors"],
  },
  "/suppliers/storage-devices": {
    title: "Verified SSD, HDD & Memory Card Suppliers | Valnqix",
    description: "Procure wholesale internal SSDs, external hard drives, NAS storage, and memory cards from verified storage device suppliers across India at Valnqix.",
    keywords: ["wholesale ssd suppliers india", "bulk hard drive & memory card suppliers"],
  },
  "/suppliers/keyboard-mouse": {
    title: "Verified Keyboard & Mouse Wholesale Suppliers | Valnqix",
    description: "Source bulk wireless keyboard and mouse combos, gaming peripherals, and office accessories from verified B2B suppliers across India on Valnqix.",
    keywords: ["wholesale keyboard and mouse suppliers", "computer peripherals suppliers"],
  },
  "/blog": {
    title: "IT Hardware Buying Guides & Tech Insights | Valnqix Blog",
    description: "Read expert buying guides, hardware comparisons, workspace setup tips, and enterprise IT maintenance insights on the official Valnqix blog.",
    keywords: ["it hardware blog", "tech buying guides india"],
  },
  "/faq": {
    title: "Frequently Asked Questions (FAQs) | Valnqix",
    description: "Find answers to common questions about bulk IT hardware orders, verified suppliers, shipping, returns, warranties, and IT support services at Valnqix.",
    keywords: ["valnqix faq", "b2b it hardware order questions"],
  },
};

/** Title, description and keywords for a path listed in PAGE_SEO; empty for any other path. */
export function getPageSeo(path: string): Pick<Metadata, 'title' | 'description' | 'keywords'> {
  const seo = PAGE_SEO[path];
  return seo ? { title: seo.title, description: seo.description, keywords: seo.keywords } : {};
}
