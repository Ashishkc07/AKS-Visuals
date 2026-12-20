/*
  AKS Visuals — Studio Data Store
  Edit projects, process stages, estimator ranges, and form endpoint here.
  Loaded via <script> so it works both from a web server and directly via file://.
*/
window.AKS_DATA = {
  studio: {
    name: "AKS Visuals",
    founder: "Ashish Khatri KC",
    role: "Creative Director",
    tagline: "Real stories through visuals",
    phoneDisplay: "+351 920 050 017",
    phoneHref: "+351920050017",
    email: "ashishkc04@gmail.com",
    // Drop in a Formspree / Web3Forms endpoint URL to enable instant async sending.
    // Leave blank to use the built-in email-client fallback + brief copy action.
    formEndpoint: ""
  },

  projects: [
    {
      id: "faces-of-the-valley",
      title: "Faces of the Valley",
      category: "photo",
      categoryLabel: "Photography",
      year: "2026",
      location: "On location",
      image: "assets/valley-portraits.jpg",
      alt: "Editorial portrait of an artisan lit by warm lantern glow in a misty mountain valley at blue hour",
      fallbackClass: "t1",
      summary: "Environmental portraits capturing craft, quiet resolve, and natural blue-hour atmosphere.",
      story:
        "Built around unhurried conversations and available light, this series documents makers in their own working environment. Every frame prioritizes eye contact, texture, and the stillness right between gestures.",
      approach:
        "Shot with a fast 85mm prime during the last thirty minutes of daylight, balancing cool valley haze against warm tungsten practicals so skin tones remain natural without artificial studio stiffness.",
      deliverables: ["Editorial portrait set (24 finals)", "Print-ready masters", "Web & social crops"],
      specs: [
        { label: "Lens", value: "85mm f/1.4" },
        { label: "Lighting", value: "Blue hour + practicals" },
        { label: "Grade", value: "Warm amber / deep slate" }
      ]
    },
    {
      id: "festival-season",
      title: "Festival Season",
      category: "video",
      categoryLabel: "Videography",
      year: "2026",
      location: "Evening coverage",
      image: "assets/festival-season.jpg",
      alt: "Nocturnal cultural festival scene illuminated by floating amber lanterns and drifting incense haze",
      fallbackClass: "t2",
      summary: "Anamorphic night reel shaped by lantern glow, crowd rhythm, and layered ambient sound.",
      story:
        "Instead of a loud highlight montage, Festival Season paces itself like a short documentary—moving from quiet preparation at dusk into the pulse, heat, and shimmer of late evening.",
      approach:
        "Handheld low-light cinematography paired with clean natural sound design. Cutdowns were structured separately for widescreen premiere playback and vertical social distribution.",
      deliverables: ["90s hero film", "3× vertical reels", "Original ambient sound edit"],
      specs: [
        { label: "Optics", value: "50mm anamorphic" },
        { label: "Capture", value: "4K Log / 24 & 60fps" },
        { label: "Finish", value: "Halation & film grain" }
      ]
    },
    {
      id: "brand-identity-suite",
      title: "Brand Identity Suite",
      category: "design",
      categoryLabel: "Graphic Design",
      year: "2025",
      location: "Studio direction",
      image: "assets/brand-identity.jpg",
      alt: "Minimalist matte black embossed stationery suite with crisp olive-lime edge accents on dark volcanic slate",
      fallbackClass: "t3",
      summary: "Tactile print identity pairing matte obsidian stock, crisp embossing, and surgical lime detail.",
      story:
        "A visual system designed to feel unmistakably quiet on screen and unmistakable in hand. Restraint carries the weight: generous negative space, disciplined hierarchy, and a single electric accent used with intent.",
      approach:
        "Developed from monochrome typographic studies first so the mark holds at favicon scale, then expanded into print specifications, stationery mockups, and digital social templates.",
      deliverables: ["Wordmark & monogram", "Print stationery specs", "Brand guidelines deck"],
      specs: [
        { label: "Palette", value: "Obsidian / Ivory / Lime" },
        { label: "Finish", value: "Matte + blind emboss" },
        { label: "System", value: "Print & digital ready" }
      ]
    },
    {
      id: "studio-portraits",
      title: "Studio Portraits",
      category: "photo",
      categoryLabel: "Photography",
      year: "2025",
      location: "Controlled studio",
      image: "assets/studio-portraits.jpg",
      alt: "Warm-silver monochrome chiaroscuro profile portrait looking upward through drifting light and bokeh",
      fallbackClass: "t4",
      summary: "Sculpted low-key monochrome portraiture shaped by soft rim light, bokeh depth, and silver toning.",
      story:
        "When colour steps back, expression, light falloff, and atmosphere carry everything. This portrait study strips away distractions to highlight skin texture, gaze, and subtle highlight roll-off.",
      approach:
        "Captured with wide-open optics against practical evening bokeh, then graded into warm-silver monochrome so deep blacks stay velvety without crushing midtone detail.",
      deliverables: ["12 retouched hero frames", "Monochrome & colour sets", "Press kit sizing"],
      specs: [
        { label: "Lighting", value: "Single key + negative fill" },
        { label: "Tone", value: "Silver-warm monochrome" },
        { label: "Output", value: "16-bit TIFF & web" }
      ]
    },
    {
      id: "brand-film",
      title: "Brand Film",
      category: "video",
      categoryLabel: "Videography",
      year: "2025",
      location: "Soundstage",
      image: "assets/brand-film.jpg",
      alt: "Cinema camera rig mounted on a dolly inside a moody hazed soundstage with dramatic backlight",
      fallbackClass: "t5",
      summary: "Controlled commercial production focused on deliberate camera movement and sculptural haze.",
      story:
        "Designed to give an emerging brand the visual authority of a flagship campaign. Every dolly move and lighting cue serves one clear narrative beat from opening frame to closing mark.",
      approach:
        "Storyboarded frame-by-frame before stepping onto set, allowing a tight shooting schedule without compromising lighting polish or post-production flexibility.",
      deliverables: ["Brand launch film", "15s & 30s cutdowns", "Behind-the-scenes stills"],
      specs: [
        { label: "Rig", value: "Cinema package on dolly" },
        { label: "Atmosphere", value: "Haze + steel backlight" },
        { label: "Delivery", value: "16:9 / 9:16 / 4:5" }
      ]
    },
    {
      id: "poster-series",
      title: "Poster Series",
      category: "design",
      categoryLabel: "Graphic Design",
      year: "2025",
      location: "Exhibition print",
      image: "assets/poster-series.jpg",
      alt: "Three framed abstract editorial art prints hung symmetrically on a dark concrete gallery wall",
      fallbackClass: "t6",
      summary: "Triptych print collection translating organic ink motion into architectural gallery rhythm.",
      story:
        "Conceived as a cohesive wall sequence rather than isolated graphics. Each composition balances raw tactile mark-making against razor-straight grid proportions so the series reads from across a room.",
      approach:
        "Mixed analog ink textures scanned at high resolution with restrained vector framing, calibrated specifically for matte archival pigment printing.",
      deliverables: ["3× A1 archival posters", "Digital campaign banners", "Framing specs"],
      specs: [
        { label: "Format", value: "A1 archival triptych" },
        { label: "Texture", value: "Analog ink + digital grid" },
        { label: "Accent", value: "Olive-lime spot tone" }
      ]
    }
  ],

  process: [
    {
      num: "01",
      key: "story",
      title: "Discover & Story",
      lead: "Every strong frame starts before the camera leaves the bag.",
      body: "We map your audience, visual territory, search intent, and key narrative moments into a lean creative treatment—so photography, video, design, and copy all pull in one direction.",
      outputs: ["Creative direction brief", "Shot & mood references", "Channel & SEO keyword map"]
    },
    {
      num: "02",
      key: "shoot",
      title: "Capture & Production",
      lead: "Deliberate light, authentic subjects, zero rushed frames.",
      body: "Whether on location at blue hour or inside a controlled studio, production runs cleanly with minimal friction so real moments stay natural and technically rock-solid for grading.",
      outputs: ["On-location or studio shoot", "Log video & RAW stills", "Clean ambient audio capture"]
    },
    {
      num: "03",
      key: "craft",
      title: "Edit, Grade & Design",
      lead: "Cohesive color, rhythm, and typography across every touchpoint.",
      body: "Frames move through calibrated color grading, editorial pacing, retouching, and graphic layout—turning raw captures into a signature visual language people recognize instantly.",
      outputs: ["Custom filmic color grade", "Hero cuts & vertical reels", "Identity, print & social assets"]
    },
    {
      num: "04",
      key: "rank",
      title: "Launch & Search Visibility",
      lead: "Great visuals deserve to be found by the right audience.",
      body: "We optimize file weight, alt metadata, structured schema, and landing-page copy so your finished portfolio, campaign, or website loads fast and compounds organic discovery over time.",
      outputs: ["Performance & WebP optimization", "On-page SEO & schema markup", "Launch-ready format pack"]
    }
  ],

  gradeShowcase: {
    image: "assets/color-grade-hero.jpg",
    alt: "Environmental portrait of a craftsman beside a glowing brass lantern overlooking a misty pine valley at blue hour",
    caption: "Drag or use arrow keys to compare flat camera LOG footage against the final studio grade.",
    presets: [
      {
        id: "editorial-gold",
        label: "Editorial Gold",
        note: "Balanced golden highlights, deep pine shadows, natural skin warmth.",
        filter: "contrast(1.16) saturate(1.22) brightness(0.98) sepia(0.08)"
      },
      {
        id: "nocturnal-emerald",
        label: "Nocturnal Emerald",
        note: "Cool shadow separation with restrained olive-lime midtones.",
        filter: "contrast(1.22) saturate(0.96) brightness(0.92) hue-rotate(8deg)"
      },
      {
        id: "silver-mono",
        label: "Silver Mono",
        note: "Classic archival monochrome with crisp highlights and velvet blacks.",
        filter: "grayscale(1) contrast(1.28) brightness(0.96)"
      }
    ]
  },

  estimator: {
    currency: "€",
    disciplines: [
      { id: "Photography", label: "Photography", base: 380, days: 2 },
      { id: "Videography", label: "Videography", base: 650, days: 4 },
      { id: "Graphic Design", label: "Graphic Design", base: 420, days: 3 },
      { id: "SEO & Digital", label: "SEO & Digital", base: 350, days: 3 }
    ],
    scales: [
      { id: "lean", label: "Focused", hint: "Single shoot / core pack", multiplier: 1, extraDays: 0 },
      { id: "campaign", label: "Campaign", hint: "Full story + cutdowns", multiplier: 1.65, extraDays: 4 },
      { id: "retainer", label: "Flagship", hint: "Multi-day + rollout", multiplier: 2.4, extraDays: 8 }
    ],
    timelines: [
      { id: "standard", label: "Standard (2–3 wks)", multiplier: 1, note: "Ideal pace for polish" },
      { id: "priority", label: "Priority (7 days)", multiplier: 1.25, note: "Fast-track edit queue" }
    ]
  }
};
