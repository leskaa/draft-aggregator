import React from 'react';
import styled from '@emotion/styled';
import RecommendEntry from './RecommendEntry';
import type { Recommendation } from './types';

const RecommendationsList = styled.ul`
  margin-left: -40px;
  margin-top: 0px;
  margin-bottom: 0px;
  background: #1b1e21;
  color: #fefefe;
  list-style-type: none;
`;

type RecommendPanelProps = {
  recommendations: Recommendation[];
};

function RecommendPanel(props: RecommendPanelProps) {
  return (
    <RecommendationsList>
      {props.recommendations.map(recommendation => (
        <RecommendEntry
          key={recommendation.heroId}
          recommendation={recommendation}
        />
      ))}
    </RecommendationsList>
  );
}

export default RecommendPanel;
