export type Moment = {
  /** The entry's path, as in its address on the site. */
  entry: string
  /** Copied word for word from the entry. */
  quote: string
  /** Which of the entry's photos to show, counting from 0. */
  photo?: number
}

export type Theme = {
  question: string
  moments: Omit<Moment, 'photo'>[]
}

export const moments: readonly Moment[] = [
  {
    entry: '/blog/2024/september/final-day-florida',
    quote: 'Now this is my life for the foreseeable future.',
  },
  {
    entry: '/blog/2024/october/iran-missile-attack',
    quote:
      'This was the first time I had feared for my life and experienced the psychological effects of terrorism.',
  },
  {
    entry: '/blog/2024/october/last-night-tbilisi',
    quote:
      'This is why I quit my job, to curate awesome experiences and take calculated risks.',
    photo: 0,
  },
  {
    entry: '/blog/2024/november/safari-complete',
    quote:
      'It was a life changing experience that I would recommend to anyone.',
    photo: 2,
  },
  {
    entry: '/blog/2024/december/annapurna-circuit-complete',
    quote: 'The silence of the mountains was deafening.',
    photo: 2,
  },
  {
    entry: '/blog/2025/february/farm-life-reflections',
    quote: 'Today I chopped wood for a solid hour.',
  },
  {
    entry: '/blog/2025/march/koh-rong-best-day-life',
    quote: 'I hope to never live in an urban city again.',
    photo: 1,
  },
  {
    entry: '/blog/2025/april/motorbike-crash-dog',
    quote: 'Well, today it happened. I crashed my motorbike.',
    photo: 0,
  },
  {
    entry: '/blog/2025/may/epic-surfing-day-siargao',
    quote: 'Today was one of the dopest days ever.',
    photo: 0,
  },
  {
    entry: '/blog/2025/august/one-week-back-clearwater',
    quote:
      'Once I settled in, though, the cracks started to show—especially in the food.',
  },
  {
    entry: '/blog/2026/january/santa-teresa-found-my-place',
    quote:
      'It is the first place in the world I feel like I could live, really live.',
  },
  {
    entry: '/blog/2026/july/one-year-later-ericeira',
    quote:
      'I am a different person from the guy who landed back in the United States a year ago.',
  },
  {
    entry: '/blog/2026/august/first-impressions-of-mostar',
    quote:
      'The old bridge is beautiful, and the river beneath it is freezing cold.',
    photo: 0,
  },
  {
    entry: '/blog/2026/august/coming-home-with-new-eyes',
    quote: 'Now I see the beauty in everything.',
  },
  {
    entry: '/blog/2026/november/back-in-santa-teresa',
    quote: 'I realized internally I like the beat of the modern engine.',
  },
]

export const themes: readonly Theme[] = [
  {
    question: 'Where do I want to live?',
    moments: [
      {
        entry: '/blog/2025/march/koh-rong-best-day-life',
        quote: 'I hope to never live in an urban city again.',
      },
      {
        entry: '/blog/2025/august/from-data-collection-to-implementation',
        quote:
          "I'm looking for a happy medium: a place where I can create a secluded, introspective space while still staying connected to the exciting progress of mankind.",
      },
      {
        entry: '/blog/2026/january/santa-teresa-found-my-place',
        quote:
          'It is the first place in the world I feel like I could live, really live.',
      },
      {
        entry: '/blog/2026/november/back-in-santa-teresa',
        quote: 'I realized internally I like the beat of the modern engine.',
      },
    ],
  },
  {
    question: 'What does home feel like?',
    moments: [
      {
        entry: '/blog/2024/september/final-day-florida',
        quote:
          'Being back home for the first time in 6 months made me realize how amazing it was to grow up in Florida.',
      },
      {
        entry: '/blog/2025/august/one-week-back-clearwater',
        quote:
          'Once I settled in, though, the cracks started to show—especially in the food.',
      },
      {
        entry: '/blog/2026/august/coming-home-with-new-eyes',
        quote: 'Now I see the beauty in everything.',
      },
      {
        entry: '/blog/2026/november/hibernation',
        quote:
          'I feel really at peace, but in times of peace and hibernation, you start to yearn for adventure.',
      },
    ],
  },
  {
    question: 'Turning 25, then 26',
    moments: [
      {
        entry: '/blog/2025/april/turning-25-sapa',
        quote: 'These things make up my current ego.',
      },
      {
        entry: '/blog/2026/april/approaching-26-april-reflections',
        quote:
          'At 26 it is not about escaping anymore. It is about what I am building with this freedom.',
      },
    ],
  },
]
