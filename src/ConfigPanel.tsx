import React, { useState } from 'react'
import styled from '@emotion/styled'
import ReactSlider, { ReactSliderProps } from 'react-slider'

type SliderValue = number[]
const StyledSlider = styled(ReactSlider<SliderValue>)`
  width: 90%;
  height: 1.5rem;
  margin-top: 0.5rem;
  margin-left: 5%;
`

const StyledThumb = styled.div`
  height: 1.5rem;
  line-height: 1.5rem;
  width: 1.5rem;
  text-align: center;
  background-color: #2f363d;
  color: #fefefe;
  border-radius: 50%;
  cursor: grab;
`

type RenderThumb = NonNullable<ReactSliderProps<number[]>['renderThumb']>
type RenderTrack = NonNullable<ReactSliderProps<number[]>['renderTrack']>

const renderThumb: RenderThumb = ({ key, ...props }, state) => (
  <StyledThumb key={key} {...props} as="div">{state.valueNow}</StyledThumb>
)

const StyledTrack = styled.div<{ index: number }>`
  top: 0;
  bottom: 0;
  background: ${({ index }) =>
    index === 2 ? '#64d74a' : index === 1 ? '#daa520' : '#167c13'};
  border-radius: 999px;
`

const renderTrack: RenderTrack = ({ key, ...props }, state) => (
  <StyledTrack key={key} {...props} as="div" index={state.index} />
)

const ReasonCounters = styled.span`
  font-size: 1rem;
  color: #167c13;
`

const ReasonMeta = styled.span`
  font-size: 1rem;
  color: #daa520;
`

const ReasonPubMeta = styled.span`
  font-size: 1rem;
  color: #64d74a;
`

const FlexContainer = styled.div`
  display: flex;
  justify-content: space-between;
  margin-left: 3em;
  margin-right: 3em;
  margin-top: 0em;
`

type ConfigPanelProps = {
  onChange: (
    counterWeight: number,
    proWeight: number,
    pubWeight: number
  ) => void
}

function ConfigPanel(props: ConfigPanelProps) {
  const [counterWeight, setCounterWeight] = useState(60)
  const [proWeight, setProWeight] = useState(20)
  const [pubWeight, setPubWeight] = useState(20)

  const handleChange = ([counterEnd, proEnd]: number[]) => {
    const pro = proEnd - counterEnd
    const pub = 100 - proEnd
    props.onChange(counterEnd, pro, pub)
    setCounterWeight(counterEnd)
    setProWeight(pro)
    setPubWeight(pub)
  }

  return (
    <div>
      <StyledSlider
        defaultValue={[counterWeight, counterWeight + proWeight]}
        renderTrack={renderTrack}
        renderThumb={renderThumb}
        onAfterChange={handleChange}
      />
      <FlexContainer>
        <ReasonCounters>Head-to-head</ReasonCounters>
        <ReasonMeta>Pro Picks/Bans</ReasonMeta>
        <ReasonPubMeta>Ranked Wins</ReasonPubMeta>
      </FlexContainer>
      <FlexContainer style={{ marginLeft: '4em', marginRight: '4em' }}>
        <ReasonCounters>
          <strong>{counterWeight}%</strong>
        </ReasonCounters>
        <ReasonMeta>
          <strong>{proWeight}%</strong>
        </ReasonMeta>
        <ReasonPubMeta>
          <strong>{pubWeight}%</strong>
        </ReasonPubMeta>
      </FlexContainer>
    </div>
  )
}

export default ConfigPanel
