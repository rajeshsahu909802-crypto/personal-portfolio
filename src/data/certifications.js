// ✏️  EDIT ME: add a new certificate by copying one object below.
// Fields: category (must match certCategories), title, issuer, date, hours (optional),
// credentialUrl (verification link; leave '' to show a disabled button), image (file in /public).
export const certCategories = ['All', 'Web Development', 'Cybersecurity', 'Artificial Intelligence', 'Programming', 'Other Technical'];

export const certifications = [
  {
    id: 'c-genai-aws',
    category: 'Artificial Intelligence',
    title: 'AWS Academy Graduate – Generative AI Foundations (Training Badge)',
    issuer: 'AWS Academy',
    date: 'Nov 04, 2026',
    hours: '12 hours',
    credentialUrl: 'https://www.credly.com/badges/04bb3c9e-ad5f-459e-bfa6-722b367fa6ce/public_url',
    image: '/certs/awsgenai.jpg',
  },
  {
    id: 'c-cyber-threat',
    category: 'Cybersecurity',
    title: 'Cyber Threat Management',
    issuer: 'Cisco Networking Academy',
    date: 'Jun 07, 2026',
    credentialUrl: 'https://www.credly.com/badges/2282711c-3a74-405d-af92-70ae5f6adfed/public_url',
    image: '/certs/cyber.jpg',
  },
  {
    id: 'c-aws-cloud',
    category: 'Other Technical',
    title: 'AWS Academy Graduate – Cloud Foundations (Training Badge)',
    issuer: 'AWS Academy',
    date: '2026', // the certificate prints "05/02/2026", which could be read two ways, so only the year is shown
    hours: '20 hours',
    credentialUrl: 'https://www.credly.com/go/k0edPWp4',
    image: '/certs/awscloud.jpg',
  },
  {
    id: 'c-modern-ai',
    category: 'Artificial Intelligence',
    title: 'Introduction to Modern AI',
    issuer: 'Cisco Networking Academy',
    date: 'Nov 27, 2025',
    credentialUrl: 'https://www.credly.com/badges/5d11f7a7-8704-4362-bfb7-41072f775f4e/public_url',
    image: '/certs/modernai.jpg',
  },
  {
    id: 'c-python',
    category: 'Programming',
    title: 'Python Essentials 1',
    issuer: 'Cisco Networking Academy · OpenEDG Python Institute',
    date: 'Nov 02, 2025',
    credentialUrl: 'https://www.credly.com/badges/2c1d49d9-367d-4d95-a656-95d128e9db69/public_url',
    image: '/certs/python.jpg',
  },
];
