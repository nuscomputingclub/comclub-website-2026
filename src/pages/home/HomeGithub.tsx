import React from 'react';
import { FaGithub } from 'react-icons/fa';
import { GITHUB_URL, SITE_REPO_URL } from '../../lib/github';
import './HomeGithub.css';

// A strip pointing to the club's GitHub, for students who want to help build things.
function HomeGithub() {
  return (
    <div className='home-github'>
      <div className='home-github-panel'>
        <FaGithub className='home-github-icon' aria-hidden='true' />
        <div className='home-github-copy'>
          <h2>Help us build this site</h2>
          <p>
            Our code is on GitHub and we take pull requests from everyone. Fix
            something that bugs you, or pick an open issue.
          </p>
        </div>
        <div className='home-github-actions'>
          <a
            href={GITHUB_URL}
            target='_blank'
            rel='noreferrer'
            className='home-button home-button--light'
          >
            See our projects
          </a>
          <a
            href={`${SITE_REPO_URL}/issues`}
            target='_blank'
            rel='noreferrer'
            className='home-button home-button--ghost'
          >
            Open issues
          </a>
        </div>
      </div>
    </div>
  );
}

export default HomeGithub;
