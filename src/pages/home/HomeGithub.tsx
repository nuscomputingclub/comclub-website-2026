import React, { useEffect, useRef, useState } from 'react';
import { FaGithub } from 'react-icons/fa';
import { GoArrowRight } from 'react-icons/go';
import { formatDistanceToNow, parseISO } from 'date-fns';
import { GITHUB_URL } from '../../lib/github';
import { pixelText } from './pixelText';
import stats from './githubStats.json';
import './HomeGithub.css';

const FACES_SHOWN = 8;
const DRAWING_MS = 2000;

/** The same "random" number every time for a given square, so the pattern never jumps around. */
function scatter(row: number, column: number) {
  const value = Math.sin(row * 127.1 + column * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

// Letters use the bright shades and the squares around them the dim ones, like a busy GitHub graph.
// Squares touching a letter stay empty, so the words are easy to read.
function shade(rows: boolean[][], row: number, column: number) {
  const value = scatter(row, column);
  if (rows[row][column]) return value > 0.6 ? 6 : value > 0.2 ? 5 : 4;

  const isTouching = [-1, 0, 1].some((down) => (
    [-1, 0, 1].some((across) => rows[row + down]?.[column + across])
  ));
  if (isTouching) return 0;
  return value > 0.9 ? 3 : value > 0.75 ? 2 : value > 0.5 ? 1 : 0;
}

function PixelGrid({ lines, margin, className }: {
  lines: string[];
  margin: number;
  className: string;
}) {
  const rows = pixelText(lines, margin);
  return (
    <div
      className={`home-github-grid ${className}`}
      style={{ '--columns': rows[0].length } as React.CSSProperties}
    >
      {rows.map((row, y) => row.map((_, x) => (
        <i
          key={`${x}-${y}`}
          className={`home-github-square home-github-square--${shade(rows, y, x)}`}
          style={{ '--delay': `${x * 18 + scatter(x, y) * 260}ms` } as React.CSSProperties}
        ></i>
      )))}
    </div>
  );
}

// Our GitHub, written the way people draw in their own GitHub graphs. Same window as the hero.
function HomeGithub() {
  const ref = useRef<HTMLAnchorElement>(null);
  const [isDrawn, setIsDrawn] = useState(false);
  const [isPlayful, setIsPlayful] = useState(false);

  // The squares fill in once the window is on screen.
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setIsDrawn(true),
      { threshold: 0.35 },
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  // After that they light up under the cursor.
  useEffect(() => {
    if (!isDrawn) return undefined;
    const timer = setTimeout(() => setIsPlayful(true), DRAWING_MS);
    return () => clearTimeout(timer);
  }, [isDrawn]);

  const lastCommit = formatDistanceToNow(parseISO(stats.lastCommit), { addSuffix: true });

  return (
    <div className='home-github'>
      <a
        href={GITHUB_URL}
        target='_blank'
        rel='noreferrer'
        ref={ref}
        className={`home-github-window ${isDrawn ? 'is-drawn' : ''} ${isPlayful ? 'is-playful' : ''}`}
      >
        <div className='home-hero-bar'>
          <span className='home-hero-dots' aria-hidden='true'>
            <span></span>
            <span></span>
            <span></span>
          </span>
          <span className='home-github-title'>
            <FaGithub aria-hidden='true' />
            github.com/nuscomputingclub
          </span>
        </div>

        <div className='home-github-body' aria-hidden='true'>
          <PixelGrid lines={['HELLO WORLD']} margin={3} className='home-github-grid--wide' />
          <PixelGrid lines={['HELLO', 'WORLD']} margin={2} className='home-github-grid--tall' />
        </div>

        <div className='home-github-foot'>
          <span className='home-github-faces' aria-hidden='true'>
            {stats.people.slice(0, FACES_SHOWN).map(({ name, id }) => (
              <img
                key={id}
                src={`https://avatars.githubusercontent.com/u/${id}?s=80`}
                title={name}
                alt=''
                loading='lazy'
              />
            ))}
          </span>
          <span className='home-github-text'>
            <b>We build this site ourselves.</b>{' '}
            <span>
              {stats.people.length} people, {stats.commits} commits, last one {lastCommit}
            </span>
          </span>
          <span className='home-github-more'>
            See our GitHub
            <GoArrowRight aria-hidden='true' />
          </span>
        </div>
      </a>
    </div>
  );
}

export default HomeGithub;
