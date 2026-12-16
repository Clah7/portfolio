/**
 * Case studies, in the order `cd ../<next>` walks them.
 *
 * Facts come from CLAUDE.md §13 (Krops is new there) and the records Darren
 * confirmed in Oct 2026. Never invent: anything unknown is needs(…), which dev
 * flags in yellow and production leaves out.
 * Keep internal team, client and product names out of M-DAQ (generic wording).
 */
import type { CaseStudy } from './types.ts';

export const work: CaseStudy[] = [
  {
    slug: 'krops',
    entry: 'krops/',
    key: 'K',
    title: 'Krops',
    short: 'Drone imagery that shows oil palm smallholders which trees need extra fertilizer.',
    listRole: 'ML engineer',
    summary:
      'Drone imagery that tells independent oil palm smallholders which trees need extra fertilizer, instead of spreading the same dose across the whole field.',
    details: [
      { key: 'role', value: 'Machine learning engineer, one of two on AI/ML' },
      { key: 'team', value: '8 people, Apple Developer Academy' },
      { key: 'for', value: 'Independent oil palm smallholders farming about 2–4 ha' },
      { key: 'timeline', value: 'Oct–Dec 2026' },
      { key: 'stack', value: 'CoreML, Python, WeatherKit' },
    ],
    hero: {
      kind: 'image',
      label: 'tree-detection.webp',
      shot: {
        src: 'records/krops/hero.webp',
        width: 1200,
        height: 1024,
        alt: 'A top-down drone map of an oil palm plot. Each palm crown the model found sits in a thin red box labelled with a tree number and a score, such as T19 0.50.',
        caption: 'Every palm the model found on the drone map, boxed and numbered.',
      },
    },
    challenge: [
      "Smallholders apply fertilizer evenly, regardless of each tree's need. The team set out to make tree-by-tree dosing practical on a 2–4 ha farm, working with farmers in the field and their own drone.",
    ],
    learned: [
      'The first idea moved fertilizer from healthy trees to deficient ones. Research, and the professors the team consulted, showed that the donor trees could then become deficient themselves.',
    ],
    decisions: [
      {
        topic: 'Where the extra dose comes from',
        dropped: 'move fertilizer from healthy trees to deficient ones',
        kept: 'every tree keeps a minimum dose, and only deficient trees get extra',
        why: 'Donor trees could become deficient.',
      },
      {
        topic: 'Camera',
        dropped: 'NDRE camera (planned)',
        kept: 'RGB camera',
        why: 'A regular drone camera, without expensive sensors.',
      },
    ],
    how: [
      'A drone with an RGB camera maps greenness zone by zone, as a signal of nutrient absorption. An automatic spreader doses each tree.',
      'The Krops app connects to the spreader over Bluetooth.',
      'Village cooperatives and mills (KUD/PKS) pay, not farmers.',
    ],
    built: [
      {
        list: [
          'Trained a tree-detection model on more than 10,000 oil palm plantation images to locate individual trees on drone orthomosaics, with 77% accuracy, running fully on device with CoreML.',
          "Scored each tree's canopy greenness with the VARI index, ranking trees into four health tiers against the rest of the same plantation, so smallholders can spot nutrient deficiency.",
          "Calibrated the greenness scores against sun angle, solar irradiance and weather at capture time, so differences between trees reflect nutrient uptake rather than lighting. This sets each tree's fertilizer baseline.",
        ],
      },
    ],
    result: [
      'One of three Apple Developer Academy Batam teams selected to present Krops at the Apple Graduate Showcase 2026 in Jakarta (1 December 2026), among 725 graduates from five academies.',
      'Krops is running on 12 ha of smallholder oil palm farms in Bintan.',
      'Next steps, still at the concept stage: an autonomous fertilizer robot that follows the Krops map, scheduled drone flights to keep the tree map current, and a trunk-mounted sensor for daily monitoring between flights.',
    ],
  },
  {
    slug: 'baur',
    entry: 'baur/',
    key: 'B',
    title: 'Baur',
    short:
      'iOS app teaching Indonesian regional culture through short videos, gestures and flashcards.',
    listRole: 'iOS developer, user researcher',
    summary:
      'An iOS app that teaches Indonesian regional culture through short videos, gestures and flashcards: food, local terms and unwritten rules. A learning tool, not an assessment tool.',
    details: [
      { key: 'role', value: 'iOS developer and user researcher' },
      { key: 'team', value: '10 people, Apple Developer Academy' },
      { key: 'for', value: 'Young adults navigating unfamiliar cultural norms' },
      { key: 'timeline', value: 'Jul–Sep 2026' },
      { key: 'stack', value: 'SwiftUI, SwiftData, AVFoundation, CoreMotion' },
    ],
    hero: {
      kind: 'screens',
      device: 'phone',
      label: 'screens/',
      shots: [
        {
          src: 'records/baur/screen-1.webp',
          width: 600,
          height: 1229,
          alt: "An airmail envelope labelled YOGYAKARTA, with a Jogjakarta stamp, on an old-paper background, and the hint 'Tap the envelope to open'.",
          caption: 'Opening the Yogyakarta envelope',
        },
        {
          src: 'records/baur/screen-2.webp',
          width: 600,
          height: 1228,
          alt: "A video scene of a man at a food stall with the question 'Do you know what nasi and sate kucing are?' and two answers: A, 'Huh? Cat rice?', and B, 'Of course I know!'",
          caption: 'A question in the story',
        },
        {
          src: 'records/baur/screen-3.webp',
          width: 600,
          height: 1229,
          alt: "Over a dimmed video, the prompt 'Knock on Mr. RT's gate (3x)' with the instruction 'Shake your phone to knock on the gate' and a Skip button.",
          caption: 'Shake to knock: a gesture prompt',
        },
      ],
    },
    challenge: [
      "Young adults navigating unfamiliar cultural norms in Indonesia's regions. The team interviewed them, then turned their stories into user needs.",
    ],
    learned: [
      'The team ran qualitative interviews on how young adults navigate unfamiliar Indonesian cultural traditions, then used affinity maps to iterate on challenge and user-need statements. Frameworks that came out of it: a five-stage pain chain, a broker-variable model and a two-axis norm typology.',
      "Using a user journey map, the team found the gap: people often don't know what they did wrong, because they simply act the way they usually do.",
    ],
    decisions: [
      {
        topic: 'How stories are told',
        dropped: 'articles',
        kept: 'video-based storytelling',
        why: "Video shows the context and environment of each situation, so it's easier to understand; text-only articles overwhelmed users.",
      },
      {
        topic: 'How you take part',
        dropped: 'simple taps or buttons',
        kept: 'gesture interactions (CoreMotion)',
        why: 'Gestures immerse the user in the situation.',
      },
      {
        topic: 'A learning tool, not a test',
        dropped: 'scoring and quizzes',
        kept: 'no scores or tests',
        why: 'Baur is a learning tool, not an assessment tool.',
      },
      {
        topic: 'Cut: online forums',
        dropped: 'online forums',
        why: 'Forums depend on users for content, with too many edge cases, such as wrong information being shared.',
      },
    ],
    takeaway: 'To empathise more with users.',
    how: [
      'Video-based storytelling with gesture interactions and cultural flashcards.',
      {
        list: [
          'Content pillars: food, language and terms, and unwritten norms.',
          'Collectible fragments are the rewards.',
        ],
      },
    ],
    built: [
      {
        list: [
          'Built the gesture interactions with CoreMotion.',
          'Handled data storage and connected the CoreMotion gesture logic to the interface.',
          'Ran user interviews.',
          'Lit the video shoots.',
        ],
      },
    ],
    result: [
      'Tested with users. They were engaged with the content, and the feedback showed the sound quality needs to improve.',
    ],
  },
  {
    slug: 'earthhunt',
    entry: 'earthhunt/',
    key: 'E',
    title: 'EarthHunt',
    short: 'iPad camera app that helps children learn English vocabulary, on device.',
    listRole: 'Product manager',
    summary:
      'An iPad camera app (landscape) that helps children learn English vocabulary, with image and speech recognition on the device.',
    details: [
      { key: 'role', value: 'Product manager' },
      { key: 'team', value: '5 people, Apple Developer Academy' },
      { key: 'for', value: 'Children learning English vocabulary' },
      { key: 'timeline', value: 'May–Jun 2026' },
      {
        key: 'stack',
        value:
          'SwiftUI, Apple Vision, Foundation Models, MobileCLIP-S2, Apple Speech, Aseprite (pixel art)',
      },
    ],
    hero: {
      kind: 'screens',
      device: 'tablet',
      label: 'screens/',
      shots: [
        {
          src: 'records/earthhunt/screen-1.webp',
          width: 1373,
          height: 1029,
          alt: "Welcome screen in pixel art: a pixel Earth with a UFO above the heading 'Greetings, Drone!', a short mission text about finding objects, scanning them and beaming the discoveries up to the Hive, a card reading 'Recommended age: ages 5–6 years', a 'Tap to listen' button and a pink LAUNCH! button.",
          caption: 'The welcome screen',
        },
        {
          src: 'records/earthhunt/screen-2.webp',
          width: 1373,
          height: 1036,
          alt: "EarthHunt home screen in pixel art: the EARTH HUNT title above a pink LET'S HUNT button and a teal COLLECTION button, with a pixel Earth, an orange creature and a UFO below.",
          caption: 'The home screen',
        },
      ],
    },
    challenge: ['Children learning English vocabulary, some of them too young to read yet.'],
    decisions: [
      {
        topic: 'How kids learn',
        dropped: 'a drag-and-drop game matching objects to written words',
        kept: 'the camera: kids photograph a real object to learn its English word',
        why: "Some young kids can't read text yet, so a text-based game wasn't accessible enough.",
      },
    ],
    takeaway:
      'Making a learning app is hard. The difficulty has to be just right, so kids stay engaged without feeling pressured.',
    how: [
      'Kids take a picture of a real object to learn its English word. Image recognition (MobileCLIP-S2) and speech recognition run on the device.',
    ],
    built: [
      {
        list: [
          'Ran daily meetings.',
          'Split work into tasks sized with story points.',
          "Wrote the PRD and each feature's definition of done.",
          'Kept the project on its timeline.',
          'Made the UI assets as pixel art in Aseprite.',
          'Helped with UI slicing, turning the designs into the SwiftUI interface.',
          'Planned the demo video.',
        ],
      },
      'The team built the on-device image recognition (MobileCLIP-S2) and speech recognition.',
    ],
    result: ['Released as a TestFlight build.'],
  },
  {
    slug: 'mdaq',
    entry: 'mdaq/',
    key: 'M',
    title: 'M-DAQ Global',
    aliases: ['m-daq', 'mdaq-global', 'm-daq-global'],
    short: 'A KYB document pipeline in n8n for Indonesian company documents.',
    listRole: 'PM intern',
    summary:
      'A remote product management internship at a fintech company. The main work: a KYB document pipeline in n8n that turns Indonesian company documents into summaries of what changed over the years.',
    details: [
      { key: 'role', value: 'Product Management Intern (remote)' },
      { key: 'team', value: 'A compliance-focused team and a bank reconciliation project team' },
      { key: 'for', value: 'Compliance reviewers' },
      { key: 'timeline', value: 'Aug 2025 – Aug 2026' },
      { key: 'stack', value: 'n8n, regex, LLM, MongoDB, web scraping' },
    ],
    hero: {
      kind: 'pipeline',
      label: 'kyb-documents.sh',
      steps: [
        'company documents',
        'extract key info (regex + n8n nodes)',
        'classify',
        'one LLM call',
        'summary of changes over the years',
        'compliance reviewer',
      ],
      caption: 'From stacks of company documents to a summary of what changed, year by year.',
    },
    challenge: [
      'The compliance team reviewed Indonesian company documents by hand to work out what had changed in a company over the years.',
    ],
    decisions: [
      {
        topic: 'Fewer LLM calls',
        dropped: 'three LLM calls per document',
        kept: "regex and n8n's built-in nodes for extraction, one LLM call per document",
        why: 'To cut cost while keeping results consistent, because regex is deterministic.',
      },
      {
        topic: 'Evidence before obligation',
        dropped: 'inferring required/optional status from screenshots',
        kept: 'mark status unknown ("?") until validation errors or admin configuration confirm it',
        why: 'A matrix that looks complete but is wrong is worse than one that is honest about gaps.',
      },
      {
        topic: 'One market at a time',
        dropped: 'building the comparison in one pass',
        kept: 'document each market separately before aggregating',
        why: "Each market's onboarding flow differed enough that comparing them all at once risked mistakes.",
      },
    ],
    takeaway:
      "Keeping a client's trust sometimes means spending more than the minimum, such as paying for ISO audits and putting extra resources into additional checks.",
    how: [
      'Two n8n pipelines for KYB checks. The first extracts key information from company documents with regex, classifies it, and structures it into summaries of what changed over the years. The second researches a business name on the web and stores structured findings.',
      {
        figure: {
          kind: 'pipeline',
          label: 'kyb-web-research.sh',
          steps: [
            'business name',
            'web search + scrape (top 10 results)',
            'LLM, 5 at a time in parallel',
            'structured JSON',
            'MongoDB',
          ],
          caption: 'Name in, structured findings out.',
        },
      },
    ],
    built: [
      {
        list: [
          'Built the KYB document pipeline in n8n for Indonesian company documents.',
          'Built the automated web research pipeline in n8n: searches and scrapes the web for a business name, processes the top 10 results with an LLM in parallel batches of five, and stores structured JSON in MongoDB.',
          'Mapped business onboarding requirements across four markets (Indonesia, Singapore, Hong Kong, Malaysia): about 56 fields across 8 onboarding steps, with market differences and open questions flagged.',
          'Designed reference UI components and user flows for financial ledger reconciliation.',
          'Restructured a field-mapping spec into a config-ready format and designed a minimal reference UI component for it.',
          'Wrote an implementation spec for standardizing company names across scripts via transliteration, for compliance screening.',
        ],
      },
    ],
    result: ['Cut document review time by 40% compared with the previous automated review.'],
  },
  {
    slug: 'power-smart',
    entry: 'power-smart.md',
    title: 'Power Smart',
    short: 'IoT energy anomaly detection with Evomo for the Bangkit Academy capstone.',
    listRole: 'ML engineer',
    summary:
      'IoT energy anomaly detection with Evomo, a Telkom startup, for the Bangkit Academy company capstone.',
    details: [
      { key: 'role', value: 'Machine learning engineer' },
      { key: 'team', value: '5 people from different learning paths, Bangkit Academy' },
      { key: 'timeline', value: 'Oct–Dec 2024' },
      { key: 'stack', value: 'Python, TensorFlow, scikit-learn, Google Cloud Run' },
    ],
    hero: {
      kind: 'screens',
      device: 'phone',
      label: 'screens/',
      shots: [
        {
          src: 'records/power-smart/screen-1.webp',
          width: 291,
          height: 618,
          alt: 'Real-time monitoring screen: the energy reading for one meter (0.04 kWh) above a list of the latest notifications.',
          caption: 'Real-time monitoring',
        },
        {
          src: 'records/power-smart/screen-2.webp',
          width: 291,
          height: 618,
          alt: 'Monitoring detail screen: start and end date pickers above a line chart of active energy import.',
          caption: 'Visualization dashboard',
        },
        {
          src: 'records/power-smart/screen-3.webp',
          width: 291,
          height: 618,
          alt: 'Notifications screen listing anomaly alerts for different meters, each with a date and time.',
          caption: 'Notification alerts',
        },
        {
          src: 'records/power-smart/screen-4.webp',
          width: 291,
          height: 618,
          alt: 'Anomaly detail screen: measurement information and energy consumption values for one flagged reading.',
          caption: 'Anomaly detection',
        },
      ],
    },
    challenge: ['Detecting anomalies in IoT energy time-series data.'],
    learned: [
      'Three approaches were built and compared on the same IoT energy time-series data: Isolation Forest, LSTM forecasting and an LSTM autoencoder.',
      {
        figure: {
          kind: 'image',
          label: 'lstm-forecast.png',
          shot: {
            src: 'records/power-smart/chart-lstm-forecast.webp',
            width: 480,
            height: 310,
            alt: 'Line chart of actual and predicted energy usage over one week from the LSTM forecasting model, with its error metrics above.',
            caption: 'LSTM forecasting: predicted vs actual usage (comparison model)',
          },
        },
      },
    ],
    decisions: [
      {
        topic: 'Which anomaly detector',
        dropped: 'LSTM forecasting and an LSTM autoencoder (both built for comparison)',
        kept: 'Isolation Forest',
      },
    ],
    how: [
      'The team built the app around four features: real-time monitoring, a visualization dashboard, notification alerts and anomaly detection. The model runs on Google Cloud Run.',
    ],
    built: [
      {
        list: [
          'Selected as the sole Machine Learning path representative, out of 54 participants.',
          'Data preprocessing and exploratory data analysis.',
          'Built and compared the three approaches.',
          'Model optimization.',
          'Deployed the final model on Google Cloud Run.',
        ],
      },
    ],
    result: [
      'Selected as Best Team in the Bangkit Company Track Capstone with Evomo. The capstone scored 92.',
    ],
  },
  {
    slug: 'thesis',
    entry: 'thesis.md',
    title: 'Thesis',
    short: 'GraphRAG vs. hybrid retrieval (BM25 and dense) on Indonesian tax regulations.',
    listRole: 'Undergraduate thesis',
    summary:
      'Comparing GraphRAG with hybrid retrieval (BM25 and dense) on Indonesian tax regulations. Undergraduate thesis, Informatics Engineering, Universitas Padjadjaran.',
    details: [
      { key: 'role', value: 'Undergraduate thesis (solo)' },
      {
        key: 'supervisors',
        value: 'Drs. Akik Hidayat, M.Kom. and Dr. Mira Suryani, S.Pd., M.Kom.',
      },
      { key: 'timeline', value: 'Feb 2026 – present' },
      {
        key: 'stack',
        value:
          'Python, ChromaDB, Neo4j, BM25 + dense retrieval (RRF), Ollama (qwen3.5:9b), RAGAS (claude-haiku-4-5 as judge)',
      },
    ],
    hero: {
      kind: 'chart',
      label: 'results.txt',
      title: 'Retrieval on the test split (n = 33)',
      metric: 'recall@5',
      series: [
        { label: 'hybrid baseline', value: 0.571 },
        { label: '+ graph expansion', value: 0.677 },
      ],
      note: 'Δ +0.106 · 95% CI [+0.020, +0.202] · p = 0.044',
    },
    challenge: [
      'Legal questions often need several connected articles, which plain keyword-plus-vector retrieval can miss. The thesis tests whether following the references between articles (a graph) retrieves better context than a hybrid baseline.',
    ],
    decisions: [
      {
        topic: 'Comparable by construction',
        dropped: 'comparing two independent systems',
        kept: 'an identical seeding pipeline for both systems',
        why: 'Any performance difference can then be attributed solely to graph expansion.',
      },
      {
        topic: 'Separate judge',
        dropped: "letting the generator's own model judge its answers",
        kept: 'a different model as the RAGAS judge (claude-haiku-4-5) than the generator (qwen3.5:9b)',
        why: 'Avoids the judge being biased toward its own output.',
      },
      {
        topic: 'Report what the data supports',
        kept: 'keep null and negative results as they are, with the small-sample caveats',
        why: 'Claims must match what the confidence intervals support.',
      },
    ],
    takeaway:
      "The latest technique, such as GraphRAG, doesn't always give the best result, and not for every use case.",
    how: [
      'Both systems share an identical seeding stage (BM25 and dense retrieval, fused with RRF), so graph expansion along the references between articles is the only difference between them.',
    ],
    built: [
      {
        list: [
          'Built the corpus from JDIH: 118,966 deduplicated articles, indexed in ChromaDB (dense) and Neo4j (graph), with 81,315 reference edges between articles.',
          'Designed the comparison so both systems share an identical seeding stage.',
          'Wrote and verified a 50-question evaluation set (29 multi-hop, 21 single-hop as a control), with a frozen dev/test split (17/33).',
          'Evaluated with recall@5, precision@5, hit@5, MRR, and RAGAS (LLM-as-judge), using Wilcoxon signed-rank tests and 95% bootstrap confidence intervals.',
          'Ran a reachability audit to separate gaps in the graph from failures of the system.',
        ],
      },
    ],
    result: [
      {
        list: [
          'Graph expansion improved recall@5 from 0.571 to 0.677 (Δ +0.106, 95% CI [+0.020, +0.202], p = 0.044) and precision@5 from 0.170 to 0.212 (p = 0.035) over the hybrid baseline.',
          'On pure dense seeds, graph expansion showed no significant effect (Δ +0.020, p = 0.55).',
          'Generation-quality (RAGAS) gains were directional only.',
        ],
      },
    ],
  },
];

/** The four projects with keyboard shortcuts and a row in `ls -l work/`. */
export const featured = work.filter((w) => w.key);
/** The extra files: power-smart.md and thesis.md. */
export const files = work.filter((w) => !w.key);

export const findWork = (slug: string) => work.find((w) => w.slug === slug);
