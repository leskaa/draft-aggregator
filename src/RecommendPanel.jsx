import React from 'react';
import styled from 'styled-components';
import RecommendEntry from './RecommendEntry';

const RecommendationsList = styled.ul`
  margin-left: -40px;
  margin-top: 0px;
  margin-bottom: 0px;
  background: #1b1e21;
  color: #fefefe;
  list-style-type: none;
`;

function RecommendPanel(props) {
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
