// Mock data for development - Replace with actual API calls

export const mockJobs = [
  {
    id: 1,
    title: 'Senior Frontend Developer',
    company: 'TechCorp Solutions',
    location: 'San Francisco, CA',
    type: 'Full-time',
    salary: '$120k - $160k',
    postedDate: '2024-02-01',
    description: 'We are looking for an experienced Frontend Developer to join our dynamic team. You will be responsible for building scalable web applications using React and modern JavaScript frameworks.',
    requirements: [
      '5+ years of experience with React',
      'Strong understanding of JavaScript/TypeScript',
      'Experience with state management (Redux, Context API)',
      'Knowledge of RESTful APIs',
      'Excellent problem-solving skills'
    ],
    applicants: 24
  },
  {
    id: 2,
    title: 'Full Stack Engineer',
    company: 'StartupHub',
    location: 'Remote',
    type: 'Full-time',
    salary: '$100k - $140k',
    postedDate: '2024-02-03',
    description: 'Join our fast-paced startup as a Full Stack Engineer. Work on cutting-edge technologies and help build products that impact millions of users.',
    requirements: [
      'Experience with MERN stack',
      'Strong knowledge of Node.js and Express',
      'Database design (MongoDB, PostgreSQL)',
      'AWS or cloud platform experience',
      'Startup mindset and adaptability'
    ],
    applicants: 18
  },
  {
    id: 3,
    title: 'Backend Developer',
    company: 'DataFlow Inc',
    location: 'New York, NY',
    type: 'Full-time',
    salary: '$110k - $150k',
    postedDate: '2024-02-04',
    description: 'We need a talented Backend Developer to design and implement robust APIs and microservices for our enterprise platform.',
    requirements: [
      '3+ years backend development',
      'Proficiency in Node.js or Python',
      'Experience with microservices architecture',
      'Knowledge of Docker and Kubernetes',
      'Strong database skills'
    ],
    applicants: 31
  },
  {
    id: 4,
    title: 'UI/UX Designer',
    company: 'DesignStudio',
    location: 'Los Angeles, CA',
    type: 'Contract',
    salary: '$80k - $100k',
    postedDate: '2024-02-05',
    description: 'Creative UI/UX Designer needed to craft beautiful and intuitive user experiences for web and mobile applications.',
    requirements: [
      'Portfolio demonstrating UI/UX work',
      'Proficiency in Figma and Adobe XD',
      'Understanding of design systems',
      'Experience with user research',
      'Strong communication skills'
    ],
    applicants: 12
  },
  {
    id: 5,
    title: 'DevOps Engineer',
    company: 'CloudScale',
    location: 'Austin, TX',
    type: 'Full-time',
    salary: '$130k - $170k',
    postedDate: '2024-02-06',
    description: 'Looking for a DevOps Engineer to manage our cloud infrastructure and implement CI/CD pipelines.',
    requirements: [
      'Strong AWS/Azure/GCP experience',
      'Expertise in Docker and Kubernetes',
      'CI/CD pipeline setup (Jenkins, GitLab)',
      'Infrastructure as Code (Terraform)',
      'Monitoring and logging tools'
    ],
    applicants: 27
  },
  {
    id: 6,
    title: 'Product Manager',
    company: 'InnovateNow',
    location: 'Seattle, WA',
    type: 'Full-time',
    salary: '$140k - $180k',
    postedDate: '2024-02-02',
    description: 'Experienced Product Manager to lead product strategy and roadmap for our SaaS platform.',
    requirements: [
      '5+ years product management',
      'Experience with Agile methodologies',
      'Strong analytical skills',
      'Excellent stakeholder management',
      'Technical background preferred'
    ],
    applicants: 15
  }
];

export const mockApplications = [
  {
    id: 1,
    jobId: 1,
    jobTitle: 'Senior Frontend Developer',
    company: 'TechCorp Solutions',
    appliedDate: '2024-02-05',
    status: 'Applied'
  },
  {
    id: 2,
    jobId: 2,
    jobTitle: 'Full Stack Engineer',
    company: 'StartupHub',
    appliedDate: '2024-02-04',
    status: 'Shortlisted'
  },
  {
    id: 3,
    jobId: 5,
    jobTitle: 'DevOps Engineer',
    company: 'CloudScale',
    appliedDate: '2024-02-03',
    status: 'Rejected'
  }
];

export const mockApplicants = [
  {
    id: 1,
    name: 'John Smith',
    email: 'john.smith@email.com',
    appliedDate: '2024-02-05',
    status: 'Applied',
    resumeUrl: '#'
  },
  {
    id: 2,
    name: 'Sarah Johnson',
    email: 'sarah.j@email.com',
    appliedDate: '2024-02-04',
    status: 'Shortlisted',
    resumeUrl: '#'
  },
  {
    id: 3,
    name: 'Michael Brown',
    email: 'michael.b@email.com',
    appliedDate: '2024-02-03',
    status: 'Applied',
    resumeUrl: '#'
  },
  {
    id: 4,
    name: 'Emily Davis',
    email: 'emily.davis@email.com',
    appliedDate: '2024-02-02',
    status: 'Rejected',
    resumeUrl: '#'
  }
];
