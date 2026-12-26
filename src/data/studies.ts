import { projects } from './site';

const selection = [
  {
    id: 'candis',
    topic: 'Candidate ranking',
    question: 'Can seven keywords get you shortlisted?',
    result: 'I ranked 100,000 profiles for one job, then tried to fool the ranking.',
    intro: 'I added seven AI skills to 500 nontechnical profiles without changing their work history. How many made the top 100?',
    sections: [
      ['The shortlist', 'For the Redrob challenge, I had to find 100 people for a senior machine learning role. A skills list was easy to match. What I wanted to know was whether the person had used those skills on the job.'],
      ['What I changed', 'I compared each profile’s skills with job titles, time spent using those skills and descriptions of past work. Scoring 100,000 profiles took about 13 seconds on a CPU with the language model scores already cached.'],
      ['What got through', 'Keyword matching put 15 of the edited profiles in the top 100. Candis let none through, although 191 still moved up. I held the semantic scores fixed during the test to isolate the effect of the ranking rules.'],
    ],
    source: '/blob/main/docs/robustness_audit.md',
    link: 'Read the audit',
  },
  {
    id: 'hydrous',
    topic: 'AI memory',
    question: 'Which laptop did I use in January?',
    result: 'I built a memory system that can answer the same question at two points in time.',
    intro: 'In this example, I switched laptops on 15 March 2024. Move the date to see which answer Hydrous should return.',
    sections: [
      ['The handover', 'An assistant remembers that I use a Dell. Then I tell it I switched to a MacBook. Overwriting the first fact loses my history. Keeping both without dates leaves the assistant guessing.'],
      ['Two clocks', 'I kept track of when each fact was true and when the system learned it. Those dates can differ. If I mention the switch in April, the new laptop still belongs in the answer for late March.'],
      ['The boundary', 'The Dell record ends exactly where the MacBook record begins. A search for 14 March returns the Dell. Move forward one day and only the MacBook qualifies. The timeline above uses the dates from my local demo.'],
    ],
    source: '#four-demos',
    link: 'Explore the demos',
  },
  {
    id: 'sar',
    topic: 'Computer vision',
    question: 'What can you see in a radar image?',
    result: 'I explored how a model might estimate the colors of a landscape from grayscale imagery.',
    intro: 'Slide across the same landscape in radar and visible light. Look for the water first, then follow the ridgelines.',
    sections: [
      ['Two views', 'The dark shapes in the radar image line up with reservoirs in the optical photograph. The surrounding hills are harder to read. A bright patch in one view can look completely different in the other.'],
      ['My experiment', 'I built a generator in PyTorch to predict three color channels from one grayscale channel. For one training experiment, I averaged the color channels of optical images to create grayscale inputs.'],
      ['What I learned', 'A grayscale photograph and a radar measurement capture different things. A convincing color estimate can help someone interpret a scene, but it can’t establish the true color of the ground.'],
    ],
    source: '/tree/main/SAR_Image_Colorization_Pairs',
    link: 'View the image pairs',
  }
] as const;

export type StudyId = typeof selection[number]['id'];
export const studies = selection.map(study => {
  const { title, href, year } = projects.find(project => project.id === study.id)!;
  return { ...study, title, href, year, path: '/projects/' + study.id + '/' };
});
