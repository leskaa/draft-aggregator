import React, { useEffect, useRef, useState } from 'react'

import { fetchHeroes, fetchMatchups, rankHeroes } from './draft'
import type { Matchups } from './draft'
import type { Hero } from './types'
import HeroSelector from './HeroSelector'
import RecommendPanel from './RecommendPanel'
import ConfigPanel from './ConfigPanel'

import './App.css'

const TEAM_SIZE = 5
const TEAMS = [
  { heading: 'Allies', label: 'Ally', area: 'top-right' },
  { heading: 'Opponents', label: 'Opponent', area: 'bottom-right' }
]
const EMPTY_DRAFT = Array<Hero | null>(TEAM_SIZE * TEAMS.length).fill(null)
const EMPTY_ROSTER: Hero[] = []
type MatchupState = 'loading' | 'failed' | Matchups

function App() {
  const [roster, setRoster] = useState<Hero[] | 'loading' | 'failed'>('loading')
  const [rosterAttempt, setRosterAttempt] = useState(0)
  const [draft, setDraft] = useState(EMPTY_DRAFT)
  const [matchupData, setMatchupData] = useState<Partial<Record<number, MatchupState>>>({})
  const [weights, setWeights] = useState([60, 20, 20])
  const controller = useRef<AbortController | null>(null)

  useEffect(() => {
    const request = new AbortController()
    controller.current = request
    fetchHeroes(request.signal).then(
      heroes => { if (!request.signal.aborted) setRoster(heroes) },
      () => { if (!request.signal.aborted) setRoster('failed') }
    )
    return () => request.abort()
  }, [rosterAttempt])

  const loadMatchups = (heroId: number) => {
    const request = controller.current
    if (!request) return
    setMatchupData(current => ({ ...current, [heroId]: 'loading' }))
    const save = (result: MatchupState) => {
      if (!request.signal.aborted) {
        setMatchupData(current => ({ ...current, [heroId]: result }))
      }
    }
    fetchMatchups(heroId, request.signal).then(save, () => save('failed'))
  }

  const selectHero = (slot: number, hero: Hero | null) => {
    setDraft(current => current.map((pick, index) => index === slot ? hero : pick))
    if (slot >= TEAM_SIZE && hero && matchupData[hero.value] === undefined) {
      loadMatchups(hero.value)
    }
  }

  const picked = new Set<number>()
  const opponents: { hero: Hero; matchups: Matchups }[] = []
  const failed: Hero[] = []
  let loadingMatchups = false
  draft.forEach((hero, slot) => {
    if (!hero) return
    picked.add(hero.value)
    if (slot < TEAM_SIZE) return
    const matchups = matchupData[hero.value]
    if (matchups === 'failed') failed.push(hero)
    else if (matchups === 'loading') loadingMatchups = true
    else if (matchups) opponents.push({ hero, matchups })
  })

  const heroes = Array.isArray(roster) ? roster : EMPTY_ROSTER
  const recommendations = picked.size ? rankHeroes(heroes, picked, opponents, weights) : []

  return (
    <div className="container">
      <div className="header">
        <h1><span className="dota-title">Dota 2</span> Draft Strategy Tool</h1>
      </div>
      <div className="config">
        <p className="team-title">Configure Weights</p>
        <ConfigPanel onChange={(counter, pro, pub) => setWeights([counter, pro, pub])} />
        <p className="draft-note">Data from OpenDota. Ally picks are excluded from recommendations; ally synergy is not scored.</p>
      </div>
      {TEAMS.map(({ heading, label, area }, team) => (
        <div className={area} key={area}>
          <p className="team-title">{heading}</p>
          {draft.slice(team * TEAM_SIZE, (team + 1) * TEAM_SIZE).map((hero, index) => (
            <HeroSelector
              key={index}
              label={`${label} ${index + 1}`}
              selected={hero}
              picked={picked}
              options={heroes}
              onChange={selection => selectHero(team * TEAM_SIZE + index, selection)}
            />
          ))}
        </div>
      ))}
      <div className="left">
        <h2 className="team-title">Draft score (out of 100)</h2>
        {roster === 'loading' && <p className="draft-note" role="status">Loading heroes…</p>}
        {roster === 'failed' && (
          <p className="draft-note" role="status">
            Could not load heroes from OpenDota.{' '}
            <button onClick={() => {
              setRoster('loading')
              setRosterAttempt(attempt => attempt + 1)
            }}>Retry</button>
          </p>
        )}
        {Array.isArray(roster) && !picked.size && (
          <p className="draft-note">Pick a hero to see recommendations.</p>
        )}
        {loadingMatchups && <p className="draft-note" role="status">Loading opponent matchups…</p>}
        {failed.length > 0 && (
          <p className="draft-note" role="status">
            Could not load matchup data for {failed.map(hero => hero.label).join(', ')}.{' '}
            <button onClick={() => failed.forEach(hero => loadMatchups(hero.value))}>Retry</button>
          </p>
        )}
        {picked.size > 0 && !loadingMatchups && recommendations.length === 0 && (
          <p className="draft-note">No data available for the current picks and weights.</p>
        )}
        <RecommendPanel recommendations={recommendations} />
      </div>
      <div className="bottom-bar">
        <h3>© {new Date().getFullYear()} <a href="https://github.com/leskaa">@leskaa</a></h3>
      </div>
    </div>
  )
}

export default App
