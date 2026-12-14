export interface Hero {
  value: number
  label: string
  imageName: string
  publicWinRate?: number
  proScore?: number
}

export type RecommendationReason =
  | { type: 'counter'; name: string; value: number }
  | { type: 'meta' | 'pub'; value: number }

export interface Recommendation {
  heroId: number
  name: string
  imageName: string
  score: number
  reasons: RecommendationReason[]
}
