import React, { useEffect, useRef, useState } from 'react';
import { FaGithub } from 'react-icons/fa';
import { GoArrowRight } from 'react-icons/go';
import { formatDistanceToNow, parseISO } from 'date-fns';
import {
  fetchGithubStats,
  GITHUB_ORG,
  GITHUB_URL,
  GithubStats,
  SITE_REPO,
} from '../../lib/github';
import './HomeGithub.css';

const TYPING_MS = 32;
const AVATARS_SHOWN = 12;

interface TerminalLine {
  command: string;
  output: string;
}

function terminalLines(stats: GithubStats | null): TerminalLine[] {
  const lines = [
    { command: 'whoami', output: 'the computing club tech team' },
    {
      command: `git clone ${GITHUB_ORG}/${SITE_REPO}`,
      output: 'the site you\'re looking at right now',
    },
  ];
  if (!stats) return lines;

  return [
    ...lines,
    {
      command: 'git rev-list --count main',
      output: `${stats.commits.toLocaleString('en-SG')} commits so far`,
    },
    {
      command: 'git log -1 --format=%cr',
      output: `last push ${formatDistanceToNow(parseISO(stats.lastPush), { addSuffix: true })}`,
    },
  ];
}

/** Types the commands out one by one, once the terminal is on screen. */
function Terminal({ lines }: { lines: TerminalLine[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [typed, setTyped] = useState(0);

  const total = lines.reduce((sum, { command }) => sum + command.length, 0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTyped(Infinity);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setIsVisible(true),
      { threshold: 0.4 },
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible || typed >= total) return undefined;
    const timer = setTimeout(() => setTyped(typed + 1), TYPING_MS);
    return () => clearTimeout(timer);
  }, [isVisible, typed, total]);

  // The untyped text is there but hidden, so the window never changes size.
  let start = 0;
  const rows = lines.map(({ command, output }) => {
    const shown = Math.max(0, Math.min(command.length, typed - start));
    const isStarted = typed >= start;
    start += command.length;
    return { command, output, shown, isStarted, isDone: shown === command.length };
  });
  const isFinished = typed >= total;

  return (
    <div className='home-github-terminal' ref={ref} aria-hidden='true'>
      <div className='home-github-terminal-bar'>
        <span className='home-hero-dots'>
          <span></span>
          <span></span>
          <span></span>
        </span>
        <span>tech@nuscomputing: ~</span>
      </div>
      <div className='home-github-terminal-body'>
        {rows.map(({ command, output, shown, isStarted, isDone }) => (
          <div key={command}>
            <p className={isStarted ? '' : 'invisible'}>
              <b>$</b> {command.slice(0, shown)}
              {isStarted && !isDone && <i className='home-github-cursor'></i>}
              <span className='invisible'>{command.slice(shown)}</span>
            </p>
            <p className={isDone ? 'home-github-output' : 'invisible'}>{output}</p>
          </div>
        ))}
        <p className={isFinished ? '' : 'invisible'}>
          <b>$</b> <i className='home-github-cursor'></i>
        </p>
      </div>
    </div>
  );
}

// Our GitHub org, shown off. The numbers and faces come live from GitHub, and the section still
// works without them if GitHub can't be reached.
function HomeGithub() {
  const [stats, setStats] = useState<GithubStats | null>(null);

  useEffect(() => {
    let isCurrent = true;
    fetchGithubStats()
      .then((result) => isCurrent && setStats(result))
      .catch(() => undefined);
    return () => {
      isCurrent = false;
    };
  }, []);

  const hiddenPeople = stats ? stats.people.length - AVATARS_SHOWN : 0;

  return (
    <div className='home-github'>
      <FaGithub className='home-github-mark' aria-hidden='true' />
      <div className='home-github-inner'>
        <div className='home-github-copy'>
          <h2>Made by our own tech team</h2>
          <h1>
            <a href={GITHUB_URL} target='_blank' rel='noreferrer'>
              <span>@</span>{GITHUB_ORG}
            </a>
          </h1>

          {stats && (
            <div className='home-github-people'>
              <ul>
                {stats.people.slice(0, AVATARS_SHOWN).map(({ name, avatar, url }) => (
                  <li key={name}>
                    <a href={url} target='_blank' rel='noreferrer' title={name}>
                      <img src={avatar} alt={name} loading='lazy' />
                    </a>
                  </li>
                ))}
                {hiddenPeople > 0 && <li className='home-github-more'>+{hiddenPeople}</li>}
              </ul>
              <p>
                <b>{stats.people.length}</b> people have worked on this site
              </p>
            </div>
          )}

          <a
            href={GITHUB_URL}
            target='_blank'
            rel='noreferrer'
            className='home-button home-button--light home-github-button'
          >
            <FaGithub aria-hidden='true' />
            See our GitHub
            <GoArrowRight aria-hidden='true' />
          </a>
        </div>

        <Terminal lines={terminalLines(stats)} />
      </div>
    </div>
  );
}

export default HomeGithub;
