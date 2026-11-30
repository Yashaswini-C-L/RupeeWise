import React from 'react';
import { useGame } from '../../context/GameContext.js';
import { parseJargonSegments } from '../../utils/jargonParser.js';

export default function JargonText({ text }) {
  const { openJargon } = useGame();
  const segments = parseJargonSegments(text);

  return (
    <>
      {segments.map((segment, index) => {
        if (segment.type === 'jargon') {
          return (
            <button
              key={`${segment.entry.id}-${index}`}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                openJargon(segment.entry);
              }}
              className="jargon-trigger"
              title={`Explain ${segment.entry.term}`}
            >
              {segment.value}
            </button>
          );
        }
        return <React.Fragment key={index}>{segment.value}</React.Fragment>;
      })}
    </>
  );
}
