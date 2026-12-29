import React, { useId } from 'react';
import { GLYPH_HEIGHT, GLYPH_WIDTH, glyphPixels, wrapText } from './lcdFont';

// Sizes are in SVG units; the whole module scales to the width of the popup.
const COLUMNS = 20;
const PIXEL = 4;
const PITCH = 4.8; // A pixel plus the hairline between pixels.
const CELL_GAP_X = 3.2;
const CELL_GAP_Y = 4.8;
const CELL_WIDTH = GLYPH_WIDTH * PITCH - (PITCH - PIXEL);
const CELL_HEIGHT = GLYPH_HEIGHT * PITCH - (PITCH - PIXEL);
const GLASS_PAD = 12;
const BEZEL = 10;
const BOARD_SIDE = 20;
const BOARD_TOP = 34; // Room for the pin header.
const BOARD_BOTTOM = 20;
const PINS = 16;

// When the popup opens, characters are written in one at a time, the way a board prints to the screen.
const PRINT_START_MS = 220;
const PRINT_STEP_MS = 28;

const round = (value: number) => Math.round(value * 100) / 100;

interface QuoteLcdProps {
  quote: string;
  lang?: string;
}

/** The quote on a 20-column character LCD module, like the ones wired up to an Arduino. */
function QuoteLcd({ quote, lang }: QuoteLcdProps) {
  const pixelGridId = `lcd-pixels-${useId().replace(/:/g, '')}`;
  const lines = wrapText(quote, COLUMNS);
  const rows = lines.length <= 2 ? 2 : Math.max(4, lines.length);

  const glassWidth = COLUMNS * (CELL_WIDTH + CELL_GAP_X) - CELL_GAP_X + GLASS_PAD * 2;
  const glassHeight = rows * (CELL_HEIGHT + CELL_GAP_Y) - CELL_GAP_Y + GLASS_PAD * 2;
  const glassX = BOARD_SIDE + BEZEL;
  const glassY = BOARD_TOP + BEZEL;
  const width = glassWidth + (BEZEL + BOARD_SIDE) * 2;
  const height = glassHeight + BEZEL * 2 + BOARD_TOP + BOARD_BOTTOM;
  const textX = glassX + GLASS_PAD;
  const textY = glassY + GLASS_PAD;

  let printed = 0;
  const characters = lines.flatMap((line, row) => [...line].map((character, column) => {
    const order = printed++;
    const left = textX + column * (CELL_WIDTH + CELL_GAP_X);
    const top = textY + row * (CELL_HEIGHT + CELL_GAP_Y);
    const d = glyphPixels(character)
      .map(([x, y]) => `M${round(left + x * PITCH)} ${round(top + y * PITCH)}h${PIXEL}v${PIXEL}h-${PIXEL}z`)
      .join('');
    return d && (
      <path
        key={`${row}-${column}`}
        d={d}
        style={{ animationDelay: `${PRINT_START_MS + order * PRINT_STEP_MS}ms` }}
      />
    );
  }));

  const holes = [
    [12, 12],
    [width - 12, 12],
    [12, height - 12],
    [width - 12, height - 12],
  ];

  return (
    <div className='member-quote-lcd'>
      <svg viewBox={`0 0 ${round(width)} ${round(height)}`} aria-hidden='true' focusable='false'>
        <defs>
          <pattern
            id={pixelGridId}
            patternUnits='userSpaceOnUse'
            x={textX}
            y={textY}
            width={CELL_WIDTH + CELL_GAP_X}
            height={CELL_HEIGHT + CELL_GAP_Y}
          >
            {Array.from({ length: GLYPH_WIDTH * GLYPH_HEIGHT }, (_, index) => (
              <rect
                key={index}
                x={round((index % GLYPH_WIDTH) * PITCH)}
                y={round(Math.floor(index / GLYPH_WIDTH) * PITCH)}
                width={PIXEL}
                height={PIXEL}
              />
            ))}
          </pattern>
        </defs>
        <rect className='member-quote-lcd-board' width={round(width)} height={round(height)} rx='8' />
        {holes.map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <circle className='member-quote-lcd-pad' cx={round(x)} cy={round(y)} r='6.5' />
            <circle className='member-quote-lcd-hole' cx={round(x)} cy={round(y)} r='3.5' />
          </g>
        ))}
        {Array.from({ length: PINS }, (_, index) => (
          <g key={index}>
            <circle className='member-quote-lcd-pad' cx={48 + index * 15} cy='17' r='4.5' />
            <circle className='member-quote-lcd-hole' cx={48 + index * 15} cy='17' r='2' />
          </g>
        ))}
        <rect
          className='member-quote-lcd-bezel'
          x={BOARD_SIDE}
          y={BOARD_TOP}
          width={round(glassWidth + BEZEL * 2)}
          height={round(glassHeight + BEZEL * 2)}
          rx='3'
        />
        <rect
          className='member-quote-lcd-glass'
          x={glassX}
          y={glassY}
          width={round(glassWidth)}
          height={round(glassHeight)}
          rx='1.5'
        />
        <rect
          className='member-quote-lcd-unlit'
          x={textX}
          y={textY}
          width={round(glassWidth - GLASS_PAD * 2)}
          height={round(glassHeight - GLASS_PAD * 2)}
          fill={`url(#${pixelGridId})`}
        />
        <g className='member-quote-lcd-lit'>{characters}</g>
      </svg>
      <p className='sr-only' lang={lang}>{quote}</p>
    </div>
  );
}

export default QuoteLcd;
