export interface Project {
  title: string
  description: string
  stack: string[]
  url?: string
}

export interface Milestone {
  date?: string
  organization: string
  title: string
  description?: string
  logo?: string
  url?: string
  profile?: { label: string; url: string }
}

interface Portfolio {
  fullName: string
  shortName: string
  username: string
  biography: string
  location: string
  status: string
  availability?: string
  focus: [string, string][]
  hero: { heading: string[], intro: string[] }
  email?: string
  mobile?: string
  whatsapp?: string
  github?: string
  linkedin?: string
  profilePhoto: string
  contactPhoto: string
  resumeUrl?: string
  contact: string
  projects: Project[]
  skills: Record<string, string[]>
  experience: Milestone[]
  awards: Milestone[]
  certifications: Milestone[]
  education: Milestone[]
}

const github = 'https://github.com/kajal19-dehub'
const oracle = 'https://catalog-education.oracle.com/ords/certview/sharebadge?id='
const shortName = 'Kajal'
const mobile = '+917009586754'

export const portfolio: Portfolio = {
  fullName: 'Kajal Dwivedi',
  shortName,
  username: 'kajal',
  biography: 'I build web apps with Angular, React and Node.js. I’ve worked on recycling pickup scheduling and text-to-image generation.',
  location: 'Phagwara, Punjab, India',
  status: 'B.Tech student at Lovely Professional University.',
  availability: undefined,
  focus: [
    ['frontend', 'Angular and React interfaces'],
    ['backend', 'Java, Node.js and REST APIs'],
    ['databases', 'MongoDB and MySQL'],
    ['practice', 'LeetCode and HackerRank'],
  ],
  hero: {
    heading: ['Think.', 'Build.', 'Refine.'],
    intro: ['I’m ' + shortName + ', a software engineer.', 'Swipe or use the arrow keys to explore.'],
  },
  email: 'kajaldwivedi10f30271.17@gmail.com',
  mobile,
  whatsapp: mobile,
  github,
  linkedin: 'https://www.linkedin.com/in/kajaldwivedi19',
  profilePhoto: '/images/profile.png',
  contactPhoto: '/images/contact.png',
  resumeUrl: undefined,
  contact: 'I study at Lovely Professional University in Phagwara, Punjab, India. Get in touch to talk about full-stack projects, Java or backend development.',
  projects: [
    {
      title: 'Flipzon: Fashion Marketplace',
      description: 'A full-stack fashion marketplace with a shoppable lookbook. Customers can browse outfits, open individual pieces, save favorites to a wishlist and add items to their bag. Savia AI provides shopping assistance.',
      stack: ['Next.js', 'React', 'TypeScript', 'Savia AI', 'Render'],
      url: 'https://flipzon-o7ul.onrender.com/',
    },
    {
      title: 'WasteZero: Waste Pickup & Recycling',
      description: 'Residents schedule waste pickups and volunteers find recycling opportunities. I built role-specific dashboards for users, volunteers and admins, with JWT authentication and a shared API for managing requests.',
      stack: ['Angular', 'TypeScript', 'Node.js', 'Express.js', 'MongoDB', 'JWT', 'Bootstrap'],
      url: github + '/group4-wastezero',
    },
    {
      title: 'AI Image Generator: Text to Image',
      description: 'A React app that turns a text prompt into an image using the OpenAI API. Users can refine a prompt, preview the result and download the image. A Node.js and Express backend handles generation requests.',
      stack: ['React', 'JavaScript', 'OpenAI API', 'Node.js', 'Express.js', 'MongoDB', 'Bootstrap'],
      url: github + '/AI-Image-Generator',
    },
  ],
  skills: {
    Languages: ['Java', 'JavaScript', 'C++', 'Python', 'TypeScript'],
    Frontend: ['React', 'Angular', 'HTML5', 'CSS3', 'Bootstrap'],
    'Backend & Databases': ['Node.js', 'Express.js', 'REST APIs', 'JWT', 'JDBC', 'MySQL', 'MongoDB'],
    'DevOps, Cloud & Tools': [
      'Docker', 'Ansible', 'AWS', 'Terraform', 'Puppet', 'Nagios',
      'GitHub', 'CI/CD basics', 'Linux', 'Vercel', 'Render', 'Visual Studio',
    ],
    'Soft Skills': ['Problem solving', 'Teamwork', 'Communication', 'Adaptability', 'Critical thinking'],
  },
  experience: [
    {
      date: 'Apr 2026', title: 'Full-Stack Development Intern', organization: 'Infosys Springboard · Virtual Internship 6.0',
      description: 'Built web features for scheduling waste pickups and coordinating volunteers. Connected an Angular and TypeScript frontend to REST APIs built with Node.js and Express, using JWT for authentication.',
    },
    {
      date: 'Oct 2025', title: 'Java Backend Bootcamp', organization: 'GeeksforGeeks',
      description: 'Practiced object-oriented programming, collections and file I/O in Java. Used JDBC to connect Java applications to MySQL.',
    },
  ],
  awards: [
    {
      date: 'Jan 2024', title: '200+ programming problems solved', organization: 'LeetCode & HackerRank',
      profile: { label: 'LeetCode · Kajal__19', url: 'https://leetcode.com/u/Kajal__19/' },
    },
    {
      date: 'Mar 2025', title: 'Web Development Workshop', organization: 'Workshop participation',
    },
  ],
  certifications: [
    {
      date: 'Apr 2026', organization: 'Oracle', title: 'Oracle Cloud Infrastructure 2025 Certified AI Foundations Associate',
      url: oracle + '8F71FAB90B8C9709995F522BC73D615FD8D9AE0460E1872BD0CD17F3CBEE0FB4',
    },
    {
      organization: 'Oracle', title: 'Oracle Data Platform 2025 Certified Foundations Associate',
      url: oracle + 'DD1424847D86345BC2E4A8C0C719DD89BA6C9BFA2B984B33BF8F1E86AF82D3E9',
    },
    {
      organization: 'Coursera', title: 'Fundamentals of Network Communication',
      url: 'https://www.coursera.org/account/accomplishments/verify/QUX9GZCXOQYU',
    },
  ],
  education: [
    {
      date: 'Aug 2023 – Present', title: 'B.Tech in Computer Science and Engineering',
      organization: 'Lovely Professional University · Phagwara, Punjab',
    },
    {
      date: 'Apr 2022 – Mar 2023', title: 'Intermediate · Physics, Chemistry and Mathematics',
      organization: 'Army Public School JRC · Jalandhar Cantt, Punjab',
    },
    {
      date: 'Apr 2019 – Mar 2020', title: 'Matriculation',
      organization: 'Army Public School JRC · Jalandhar Cantt, Punjab',
    },
  ],
}
