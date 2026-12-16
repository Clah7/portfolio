/**
 * Site-wide facts. Keep the wording as Darren gave it (CLAUDE.md §13 and the
 * earlier records). Unknown values use needs(): flagged in dev, left out in
 * production.
 */
export const site = {
  name: 'Darren Christian Liharja',
  /** Visually hidden <h1> on the homepage. */
  headline: 'Darren Christian Liharja, product-minded iOS engineer',
  roleLine: 'Product-minded iOS engineer. Open to iOS engineering and product management roles.',
  locationLine: 'Batam, Indonesia. Learner at Apple Developer Academy.',
  description:
    'Darren Christian Liharja, a product-minded iOS engineer open to iOS engineering and product management roles. Case studies for Krops, Baur, EarthHunt and M-DAQ.',
  user: 'darren',
  host: 'krush65',
  about: [
    'Final-year Informatics Engineering student at Universitas Padjadjaran and a learner at Apple Developer Academy in Batam. Likes starting with the people who will use an app, then building it.',
    'Also: Product Management Intern at M-DAQ Global (Aug 2025 – Aug 2026), and UN Volunteer (Mar–Jul 2025) teaching machine learning basics to around 30 students in Ethiopia.',
  ],
  aboutComment: 'off the keyboard: R&B, soul and orchestral music, badminton, running',
  contact: {
    email: 'darrenliharja@gmail.com',
    linkedin: 'https://www.linkedin.com/in/darren-christian-liharja',
    github: 'https://github.com/Clah7',
  },
  /** Path under public/. */
  resume: 'resume.pdf',
  footer: 'The keyboard is modelled on my own Krush65.',
} as const;
