import type { ResolvedClientConfig } from '../types/client';

/**
 * Provides complete English localization for Clinique Dentaire OSD content
 * when the user switches the header toggle from FR to EN.
 */
export function applyClinicLanguage(config: ResolvedClientConfig): ResolvedClientConfig {
  if (config.language !== 'en' || !config.brand.shortName.includes('OSD')) {
    return config;
  }

  return {
    ...config,
    brand: {
      ...config.brand,
      tagline: 'Modernity serving your smile',
      description:
        'Modern dental clinic in Concasseur (Route T1), Conakry. Advanced dental suite, autoclave sterilization, and gentle, transparent care for the whole family.',
      badgeText: 'Dental Care & Aesthetics',
      leadClinician: 'Qualified Dental Surgeons & Care Team',
      sterilizationNote:
        'Strict asepsis protocol: high-temperature autoclave sterilization and single-use consumables.',
    },
    contact: {
      ...config.contact,
      address: 'Concasseur, Route T1, Ratoma District, Conakry',
      landmarks:
        'Directly on Route T1 in Concasseur (Ratoma) — quick access from Kipé, Lambanyi, and Hamdallaye',
      parkingNote: 'Ground-level access with convenient roadside parking right outside on Route T1',
      hours: 'Mon – Sat · 08:00 – 18:00',
      paymentMethods: ['Cash (GNF)', 'Orange Money', 'MTN MoMo'],
    },
    stats: [
      { value: '6 poles', label: 'Care, imaging & aesthetics' },
      { value: '6 days/wk', label: 'Continuous Mon – Sat care' },
      { value: '100% Sterile', label: 'Autoclave & digital X-ray' },
    ],
    highlights: [
      'Digital radiography & modern suite',
      'Autoclave sterilization between patients',
      'Written quote before every treatment',
      'Same-day dental emergency slots',
    ],
    images: {
      ...config.images,
      gallery: [
        {
          url: config.images.gallery[0]?.url ?? '/src/assets/images/osd_dental_suite_1797059634390.jpg',
          caption: 'Air-conditioned treatment suite equipped with ergonomic dental chairs and precision surgical lighting',
          tag: 'Treatment Suite',
        },
        {
          url: config.images.gallery[1]?.url ?? '/assets/aistudio/image_7b923461.png',
          caption: 'On-site digital panoramic radiography for immediate diagnostic clarity before care',
          tag: 'HD Radiography',
        },
        {
          url: config.images.gallery[2]?.url ?? '/src/assets/images/osd_sterilization_1797060207433.jpg',
          caption: 'Autoclave sterilization unit with individually sealed and dated instrument pouches',
          tag: 'Sterilization',
        },
        {
          url: config.images.gallery[3]?.url ?? '/src/assets/images/osd_whitening_smile_1797060207099.jpg',
          caption: 'Aesthetic dental care and preventive follow-up for a healthy, confident smile',
          tag: 'Smile Aesthetics',
        },
      ],
    },
    services: [
      {
        ...config.services[0],
        title: 'Consultation & Digital X-Ray',
        description:
          'Complete oral examination with targeted digital radiography and a transparent treatment plan.',
        tag: 'Diagnostics',
        priceOrNote: 'Clear on-site quote',
        duration: '30 min',
        comfortNote: 'First visit · Gentle & clear',
        steps: [
          'Listening to your symptoms and reviewing dental history',
          'Full clinical exam + instant digital radiography if needed',
          'Walk-through of options and clear quote before any act',
        ],
      },
      {
        ...config.services[1],
        title: 'Ultrasonic Scaling & Cavity Care',
        description:
          'Gentle ultrasonic tartar removal, enamel polishing, and natural-shade composite fillings.',
        tag: 'Prevention & Care',
        priceOrNote: 'Prevention & comfort',
        duration: '30–45 min',
        comfortNote: 'Gentle ultrasonic care',
        steps: [
          'Painless ultrasonic removal of supra- and sub-gingival tartar',
          'Smooth enamel polishing to help prevent plaque buildup',
          'Natural tooth-colored composite restoration for cavities',
        ],
      },
      {
        ...config.services[2],
        title: 'Crowns & Dental Prosthetics',
        description:
          'Functional and aesthetic restoration with custom ceramic crowns, bridges, and dentures.',
        tag: 'Aesthetics',
        priceOrNote: 'Custom estimate',
        duration: '2–3 visits',
        comfortNote: 'Natural-shade ceramic',
        steps: [
          'Precise dental impressions and custom shade matching',
          'Comfortable temporary protection placed during lab crafting',
          'Final try-in, bite adjustment, and durable bonding',
        ],
      },
      {
        ...config.services[3],
        title: 'Orthodontics & Teeth Alignment',
        description:
          'Teeth alignment correction for children, teens, and adults with attentive monthly clinical follow-up.',
        tag: 'Aesthetics',
        priceOrNote: 'Orthodontic checkup',
        duration: 'Monthly follow-up',
        comfortNote: 'Kids, teens & adults',
        steps: [
          'Complete jaw morphology and panoramic X-ray evaluation',
          'Fitting tailored braces or clear aligners',
          'Regular adjustment appointments to guide alignment gently',
        ],
      },
      {
        ...config.services[4],
        title: 'Extractions & Dental Emergencies',
        description:
          'Prompt relief for acute toothaches, abscesses, and atraumatic extractions under local anesthesia.',
        tag: 'Surgery & Emergencies',
        priceOrNote: 'Priority care',
        duration: 'Approx. 30 min',
        comfortNote: 'Gentle local anesthesia',
        steps: [
          'Rapid pain triage and root X-ray verification',
          'Progressive local anesthesia for a calm, pain-free procedure',
          'Atraumatic extraction and clear post-care healing instructions',
        ],
      },
      {
        ...config.services[5],
        title: 'Teeth Whitening & Smile Aesthetics',
        description:
          'Clinician-supervised whitening treatment to brighten your smile safely without weakening enamel.',
        tag: 'Prevention & Care',
        priceOrNote: 'After oral check',
        duration: '45–60 min',
        comfortNote: 'Enamel-safe protocol',
        steps: [
          'Pre-check to ensure healthy gums and absence of untreated cavities',
          'Careful gum barrier protection and whitening gel application',
          'Aftercare tips to maintain brightness long-term',
        ],
      },
    ],
    faqs: [
      {
        question: 'How do I book an appointment at Clinique Dentaire OSD?',
        answer:
          'Prepare your request in 30 seconds right here to send via WhatsApp (+224 610 51 79 33), call us directly, or message our official Facebook page.',
      },
      {
        question: 'What are your opening hours in Concasseur?',
        answer:
          'The clinic is open Monday through Saturday from 08:00 to 18:00 continuously (open through lunchtime). Closed on Sundays.',
      },
      {
        question: 'Where exactly are you located on Route T1?',
        answer:
          'We are located right on Route T1 in Concasseur, Ratoma district, Conakry — easy to reach by car or public transit from Kipé, Lambanyi, and Hamdallaye.',
      },
      {
        question: 'Do you handle dental emergencies the same day?',
        answer:
          'Yes. Monday through Saturday, we keep priority slots open for acute tooth pain, swelling, abscesses, or chipped teeth on the same day.',
      },
      {
        question: 'Does ultrasonic scaling damage tooth enamel?',
        answer:
          'No. Ultrasonic scaling gently detaches hardened tartar using fine water vibrations without scratching enamel, followed by protective polishing.',
      },
      {
        question: 'How do you ensure instrument sterilization and hygiene?',
        answer:
          'All reusable instruments are disinfected, individually sealed in sterile pouches, and autoclaved at 134 °C between patients; gloves, needles, and cups are strictly single-use.',
      },
      {
        question: 'Do you treat children and teenagers as well?',
        answer:
          'Yes, we welcome children from their earliest preventive visits with a calm approach, fissure sealants, and orthodontic growth monitoring.',
      },
    ],
    sectorExtra: {
      ...config.sectorExtra,
      sectionTitle: 'Prepare your dental appointment',
      sectionSubtitle:
        'Filter by specialty, select timing, and generate a ready-to-send WhatsApp message',
      ctaLabel: 'Book Appointment',
      quickOptionsLabel: 'Filter by specialty',
      quickOptions: ['View all', 'Diagnostics', 'Prevention & Care', 'Aesthetics', 'Emergencies'],
      secondaryOptionsLabel: 'Urgency / Timing',
      secondaryOptions: ['Today (Urgent)', 'This week', 'By appointment'],
      items: [
        {
          id: 'consultation-generale',
          title: 'Consultation & Dental Checkup',
          category: 'Diagnostics',
          meta: 'Full exam + HD X-ray',
          detail:
            'Complete oral examination, targeted digital radiography, and clear quote before treatment.',
          priceOrDelay: '30 min slot',
          availability: 'Mon – Sat',
        },
        {
          id: 'detartrage-soins',
          title: 'Ultrasonic Scaling & Fillings',
          category: 'Prevention & Care',
          meta: 'Ultrasonic + polishing',
          detail: 'Gentle tartar removal, gum prevention, and comfortable cavity treatment.',
          priceOrDelay: '30–45 min visit',
          availability: 'Available',
        },
        {
          id: 'prothese-couronne',
          title: 'Crowns, Prosthetics & Whitening',
          category: 'Aesthetics',
          meta: 'Ceramic & orthodontics',
          detail:
            'Durable restoration with ceramic crowns, supervised smile whitening, or alignment checkup.',
          priceOrDelay: 'Custom quote',
          availability: 'Upon checkup',
        },
        {
          id: 'urgence-dentaire',
          title: 'Dental Emergency & Extraction',
          category: 'Emergencies',
          meta: 'Fast pain relief',
          detail:
            'Priority care for acute toothaches, abscesses, or damaged teeth under local anesthesia.',
          priceOrDelay: 'Priority slot',
          availability: 'Same day',
        },
      ],
    },
    navigation: [
      { label: 'Care', href: '#services' },
      { label: 'Booking', href: '#offres' },
      { label: 'Clinic', href: '#galerie' },
      { label: 'Contact', href: '#contact' },
    ],
  };
}
