export const CONTEST_SELECTION_KEY = 'evenflow-contest-selection';
export const CANDIDATE_SELECTION_KEY = 'evenflow-candidate-selection';

const baseCandidateProfiles = [
  {
    id: 'cand-sarah',
    name: 'Sarah Ahouandjinou',
    votes: 4700,
    slogan: 'Une voix qui inspire toute une generation.',
    image:
      'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=1200&q=80',
    biography:
      'Sarah Ahouandjinou est artiste gospel et coach vocal. Depuis 8 ans, elle accompagne des chorales locales et participe a des scenes panafricaines. Elle defend une musique engagee qui valorise l\'identite, la foi et la solidarite communautaire.',
    gallery: [
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=900&q=80'
    ],
    social: {
      instagram: 'https://instagram.com/',
      facebook: 'https://facebook.com/'
    }
  },
  {
    id: 'cand-kevin',
    name: 'Kevin Mawuena',
    votes: 4300,
    slogan: 'Faire rayonner le gospel africain sur toutes les scenes.',
    image:
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1200&q=80',
    biography:
      'Kevin est auteur-compositeur et directeur artistique. Son univers combine tradition et modernite avec une approche scenique energique. Il milite pour la professionnalisation des jeunes talents musicaux en Afrique de l\'Ouest.',
    gallery: [
      'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1460723237483-7a6dc9d0b212?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1501612780327-45045538702b?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1487180144351-b8472da7d491?auto=format&fit=crop&w=900&q=80'
    ],
    social: {
      instagram: 'https://instagram.com/',
      facebook: 'https://facebook.com/'
    }
  },
  {
    id: 'cand-nina',
    name: 'Nina Koffi',
    votes: 3900,
    slogan: 'La scene comme un message d\'espoir et de paix.',
    image:
      'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1200&q=80',
    biography:
      'Nina est chanteuse et meneuse de louange. Elle utilise sa musique pour des actions sociales dans les quartiers populaires. Son style est reconnu pour sa profondeur vocale et sa proximite avec le public.',
    gallery: [
      'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=900&q=80'
    ],
    social: {
      instagram: 'https://instagram.com/',
      facebook: 'https://facebook.com/'
    }
  },
  {
    id: 'cand-yao',
    name: 'Yao Tchalla',
    votes: 3200,
    slogan: 'Un vote, une voix pour changer les codes.',
    image:
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1200&q=80',
    biography:
      'Yao est performeur et compositeur live. Il est connu pour ses collaborations inter-chorales et ses projets de mediation culturelle. Son objectif est d\'ouvrir la musique gospel a un public plus large.',
    gallery: [
      'https://images.unsplash.com/photo-1501612780327-45045538702b?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1487180144351-b8472da7d491?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=900&q=80',
      'https://images.unsplash.com/photo-1460723237483-7a6dc9d0b212?auto=format&fit=crop&w=900&q=80'
    ],
    social: {
      instagram: 'https://instagram.com/',
      facebook: 'https://facebook.com/'
    }
  }
];

function totalVotes(candidates) {
  return candidates.reduce((sum, candidate) => sum + candidate.votes, 0);
}

function buildContest(contest) {
  const votes = totalVotes(contest.candidates);

  return {
    ...contest,
    candidatesCount: contest.candidates.length,
    totalVotes: votes,
    leaderboard: [...contest.candidates].sort((a, b) => b.votes - a.votes)
  };
}

const contestRecords = [
  buildContest({
    id: 'concours-gospel-2025',
    title: 'Concours Musique Gospel 2025',
    subtitle:
      'Participez aux plus grands concours et soutenez vos candidats preferes avec un vote simple et securise.',
    description:
      'Le Concours Musique Gospel 2025 met en lumiere les artistes qui reinventent la scene gospel en Afrique francophone. Les performances sont evaluees par un jury professionnel et le public.',
    category: 'Musique',
    status: 'Vote en cours',
    votePrice: 500,
    remainingLabel: '3 jours restants',
    isVotingOpen: true,
    banner:
      'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1700&q=80',
    startDate: '10 Mars 2025',
    endDate: '28 Mars 2025',
    votesStart: '15 Mars 2025',
    votesEnd: '25 Mars 2025',
    maxVotesPerAccount: 50,
    candidates: baseCandidateProfiles,
    contestThumbnail:
      'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=500&q=80'
  }),
  buildContest({
    id: 'best-afro-dancer-2026',
    title: 'Best Afro Dancer 2026',
    subtitle: 'Votez pour les meilleurs talents urbains et performances de danse afro.',
    description:
      'Le challenge Best Afro Dancer met a l\'honneur des choregraphies originales, des crews innovants et des artistes solo venant de toute la sous-region.',
    category: 'Danse',
    status: 'Vote en cours',
    votePrice: 300,
    remainingLabel: '6 jours restants',
    isVotingOpen: true,
    banner:
      'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=1700&q=80',
    startDate: '18 Avril 2026',
    endDate: '30 Avril 2026',
    votesStart: '20 Avril 2026',
    votesEnd: '29 Avril 2026',
    maxVotesPerAccount: 100,
    candidates: baseCandidateProfiles.map((candidate, index) => ({
      ...candidate,
      id: `${candidate.id}-dancer`,
      votes: Math.max(1600, candidate.votes - (index + 2) * 650),
      slogan: 'L\'energie de la scene, le rythme de la victoire.'
    })),
    contestThumbnail:
      'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=500&q=80'
  }),
  buildContest({
    id: 'talent-comedy-night',
    title: 'Talent Comedy Night',
    subtitle: 'Decouvrez les humoristes qui font rire la nouvelle generation.',
    description:
      'Talent Comedy Night met en competition des stand-uppers et humoristes urbains. Le public choisit ses favoris et contribue a la finale nationale.',
    category: 'Humour',
    status: 'Termine',
    votePrice: 400,
    remainingLabel: 'Termine',
    isVotingOpen: false,
    banner:
      'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1700&q=80',
    startDate: '10 Janvier 2026',
    endDate: '22 Janvier 2026',
    votesStart: '11 Janvier 2026',
    votesEnd: '20 Janvier 2026',
    maxVotesPerAccount: 30,
    candidates: baseCandidateProfiles.map((candidate, index) => ({
      ...candidate,
      id: `${candidate.id}-comedy`,
      votes: Math.max(900, candidate.votes - (index + 1) * 900),
      slogan: 'Un sourire peut changer la journee de quelqu\'un.'
    })),
    contestThumbnail:
      'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=500&q=80'
  })
];

export const contestsCatalog = contestRecords.map((contest, index) => ({
  id: contest.id,
  title: contest.title,
  candidate: contest.leaderboard[0]?.name || 'Top candidat',
  status: contest.status,
  rank: `#${index + 1}`,
  image: contest.banner,
  category: contest.category,
  short: contest.subtitle
}));

export const contestDetailsById = contestRecords.reduce((acc, contest) => {
  acc[contest.id] = contest;
  return acc;
}, {});

export function formatCompactVotes(value) {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1).replace('.0', '')}M`;
  }

  if (value >= 1000) {
    return `${(value / 1000).toFixed(1).replace('.0', '')}K`;
  }

  return `${value}`;
}

export function setSelectedContestId(contestId) {
  window.localStorage.setItem(CONTEST_SELECTION_KEY, contestId);
}

export function getSelectedContestId() {
  return window.localStorage.getItem(CONTEST_SELECTION_KEY) || contestsCatalog[0].id;
}

export function getContestDetails(contestId) {
  return contestDetailsById[contestId] || contestRecords[0];
}

export function setSelectedCandidate(contestId, candidateId) {
  window.localStorage.setItem(
    CANDIDATE_SELECTION_KEY,
    JSON.stringify({ contestId, candidateId })
  );
}

export function getSelectedCandidateSelection() {
  try {
    const raw = window.localStorage.getItem(CANDIDATE_SELECTION_KEY);

    if (!raw) {
      return null;
    }

    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function getCandidateDetails(contestId, candidateId) {
  const contest = getContestDetails(contestId);

  if (!contest) {
    return { contest: contestRecords[0], candidate: contestRecords[0].leaderboard[0] };
  }

  const candidate =
    contest.candidates.find((item) => item.id === candidateId) || contest.leaderboard[0];

  return { contest, candidate };
}
