import React, { useState } from 'react'
import styled from '@emotion/styled'
import Modal from 'react-modal'

import BreakdownInfo from './BreakdownInfo'
import type { Recommendation } from './types'

Modal.setAppElement('#root')

const modalStyles = {
  overlay: {
    backgroundColor: 'rgba(47, 54, 61, 0.75)',
    zIndex: '10'
  },
  content: {
    color: '#fefefe',
    border: '5px solid #a52a2a',
    backgroundColor: '#1b1e21',
    top: '50%',
    left: '50%',
    right: 'auto',
    bottom: 'auto',
    marginRight: '-50%',
    transform: 'translate(-50%, -50%)',
    zIndex: '10'
  }
}

const EntryButton = styled.button`
  font-family: 'Gothic A1', sans-serif;
  font-size: 1.75em;
  border: 5px solid #2f363d;
  margin-bottom: -5px;
  padding: 0;
  width: 100%;
  height: 43px;
  display: flex;
  align-items: center;
  text-align: left;
  background: transparent;
  color: inherit;
  cursor: pointer;

  &:hover {
    border-color: #41484e;
  }
`

const Name = styled.div`
  margin-left: 0.5em;
  margin-right: 0.5em;
  flex-basis: 100%;
`

const Reason = styled.span`
  font-size: 0.35cm;
  margin: 1em;
  margin-left: 0.5em;
  flex: 1;
  min-width: 11em;
  @media screen and (max-width: 1080px) {
    display: none;
  }
`

const ReasonCounters = styled(Reason)`
  color: #167c13;
`

const ReasonCountered = styled(Reason)`
  color: #a52a2a;
`

const ReasonMeta = styled(Reason)`
  color: #daa520;
`

const ReasonNotMeta = styled(Reason)`
  color: #5b388f;
`

const ReasonPubMeta = styled(Reason)`
  color: #64d74a;
`

const ReasonNotPubMeta = styled(Reason)`
  color: #476291;
`

const Score = styled.span`
  margin-left: auto;
  padding-right: 0.25em;
`

function RecommendEntry({ recommendation }: { recommendation: Recommendation }) {
  const [isOpen, setIsOpen] = useState(false)
  const { name, imageName, score, reasons } = recommendation
  const imageURL = `https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/heroes/${imageName}.png`

  const topReasons = reasons
    .filter(reason => Math.abs(reason.value - 0.5) > 0.04)
    .sort((a, b) => Math.abs(b.value - 0.5) - Math.abs(a.value - 0.5))
    .slice(0, 2)

  return (
    <li>
      <EntryButton type="button" onClick={() => setIsOpen(true)}>
        <img src={imageURL} alt="" height={33} />
        <Name>{name}</Name>
        {topReasons.map((reason, index) => {
          if (reason.type === 'counter') {
            const Tag = reason.value > 0.5 ? ReasonCounters : ReasonCountered
            return (
              <Tag key={index}>
                {reason.value > 0.5 ? 'Strong vs.' : 'Weak vs.'}<br />
                <strong>{reason.name}</strong>
              </Tag>
            )
          }
          if (reason.type === 'pub') {
            const Tag = reason.value > 0.5 ? ReasonPubMeta : ReasonNotPubMeta
            return <Tag key={index}>{reason.value > 0.5 ? 'High ranked win rate' : 'Low ranked win rate'}</Tag>
          }
          const Tag = reason.value > 0.5 ? ReasonMeta : ReasonNotMeta
          return <Tag key={index}>{reason.value > 0.5 ? 'High pro contest score' : 'Low pro contest score'}</Tag>
        })}
        <Score>{(score * 100).toFixed(1)}</Score>
      </EntryButton>
      <Modal
        isOpen={isOpen}
        onRequestClose={() => setIsOpen(false)}
        style={modalStyles}
        contentLabel={`Draft score for ${name}`}
      >
        <BreakdownInfo hero={name} reasons={reasons} />
      </Modal>
    </li>
  )
}

export default RecommendEntry
