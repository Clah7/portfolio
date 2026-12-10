/**
 * Everything that isn't a case study: `ls -l experience/ community/ honors/`.
 * Ported from the Oct 2026 records. Internal hrefs are paths under the site
 * base; certificates are redacted images in public/records/.
 * The Duolingo English Test entry stays out until Darren decides to publish it.
 */
import type { Entry } from './types.ts';

export const more: { dir: string; label: string; entries: Entry[] }[] = [
  {
    dir: 'experience/',
    label: 'Experience',
    entries: [
      {
        title: 'Apple Developer Academy',
        meta: ['Learner', 'Batam'],
        text: 'Working within the Challenge-Based Learning framework. Case studies from the Academy: Krops, Baur and EarthHunt.',
        links: [
          { label: 'krops/', href: 'work/krops/' },
          { label: 'baur/', href: 'work/baur/' },
          { label: 'earthhunt/', href: 'work/earthhunt/' },
        ],
      },
      {
        title: 'Bangkit Academy 2024',
        meta: ['Machine Learning path', 'Sep–Dec 2024'],
        text: 'Led by Google with Tokopedia, Gojek and Traveloka; selected from 45,800 applicants. Capstone: Power Smart.',
        links: [
          { label: 'power-smart.md', href: 'work/power-smart/' },
          { label: 'certificate.webp', href: 'records/bangkit-academy-2024/certificate.webp' },
        ],
      },
    ],
  },
  {
    dir: 'community/',
    label: 'Community',
    entries: [
      {
        title: 'United Nations Volunteer',
        meta: ['Machine Learning Training Support', 'Mar–Jul 2025'],
        text: 'Taught machine learning basics to around 30 students in Ethiopia.',
      },
      {
        title: 'IFest 2023',
        meta: ['UI/UX design lead, event website', '2023'],
        text: 'Led the UI/UX design of the Informatics Festival website in a team of 7, with prototypes for web, mobile and tablet. In the Event Division for the National Seminar, liaised with 4 guest speakers and managed 150 attendees.',
        links: [
          { label: 'website-screens.webp', href: 'records/ifest-2023/website-screens.webp' },
          {
            label: 'figma prototype',
            href: 'https://www.figma.com/proto/BUnSjNhLe8i1zqGvLD18JW/Web-Design?page-id=4%3A2&node-id=46-109&viewport=438%2C280%2C0.23&t=1hCmtlKOotQeIlpi-1&scaling=min-zoom&content-scaling=fixed&starting-point-node-id=46%3A109&show-proto-sidebar=1',
            external: true,
          },
        ],
      },
      {
        title: 'Character Building Season 2023',
        meta: ['Mentor', '2023'],
        text: 'Guided a group of 10 mentees in fundamental programming concepts.',
      },
      {
        title: 'IFFD 2023',
        meta: ['Publication, Design & Documentation', '2023'],
        text: 'Social media marketing and content creation (Instagram posts and stories).',
      },
      {
        title: 'Musyawarah Besar 2022',
        meta: ['Head of Fundraising', '2022'],
        text: 'Sold food and beverages, with a 300% profit margin.',
      },
    ],
  },
  {
    dir: 'honors/',
    label: 'Honors',
    entries: [
      {
        title: 'Bangkit Distinction',
        meta: ['Machine Learning path', 'Bangkit Academy'],
        text: 'One of the top 197 of 4,600 machine learning graduates.',
        links: [
          { label: 'certificate.webp', href: 'records/bangkit-academy-2024/certificate.webp' },
        ],
      },
      {
        title: 'Best Company Capstone',
        meta: ['Power Smart', 'Bangkit Academy, with Evomo'],
        text: 'Best Team in the Bangkit Company Track Capstone Project, in collaboration with Evomo.',
        links: [
          { label: 'power-smart.md', href: 'work/power-smart/' },
          { label: 'certificate.webp', href: 'records/best-company-capstone/certificate.webp' },
        ],
      },
      {
        title: 'PKM-VGK',
        meta: ['Team Mentalku Merdeka', '2023'],
        text: 'Funded in the Student Creativity Programme (Ministry of Education, Research and Technology), Gagasan Video Konstruktif category: one of 5,102 funded teams out of 42,368, with IDR 8.5 million, and the only Universitas Padjadjaran team funded in that category. The video tackles the stigma around mental health, focusing on stress, and proposes a wireless sensor glove that detects stress levels.',
        links: [
          {
            label: 'watch the video',
            href: 'https://www.youtube.com/watch?v=Iak-5gEkvbQ',
            external: true,
          },
        ],
      },
      {
        title: 'PIMNAS 36 Technology Fair',
        meta: ['3rd place, Favourite category', '27–30 Nov 2023'],
        text: '"Juara 3 Terfavorit" as Team Mentalku Merdeka, at Universitas Padjadjaran, Jatinangor.',
        links: [{ label: 'certificate.webp', href: 'records/pimnas-36/certificate.webp' }],
      },
    ],
  },
];
