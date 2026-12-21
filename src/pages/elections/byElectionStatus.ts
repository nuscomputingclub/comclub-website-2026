// Where the 48th NUSSU EXCO Representative By-Elections stand right now, so the
// /elections callout and the by-elections page change on their own as dates pass.
// Times are Singapore time (UTC+8). Voting hours are not fixed yet, so voting is
// taken to run from the start of 20 Dec to the end of 21 Dec.

const sgt = (isoDate: string, time = '00:00') => new Date(`${isoDate}T${time}:00+08:00`);

export const BY_ELECTION_DATES = {
  nominationsOpen: sgt('2026-12-12'),
  nominationsClose: sgt('2026-12-15', '12:00'),
  campaigningStart: sgt('2026-12-16'),
  coolingOff: sgt('2026-12-19'),
  votingOpens: sgt('2026-12-20'),
  votingCloses: sgt('2026-12-22'),
  resultsDayEnd: sgt('2026-12-23'),
};

const NOMINATIONS_CLOSE = BY_ELECTION_DATES.nominationsClose;
const VOTING_OPENS = BY_ELECTION_DATES.votingOpens;
const VOTING_CLOSES = BY_ELECTION_DATES.votingCloses;

export type ByElectionPhase = 'nominations' | 'campaigning' | 'voting' | 'closed';

export function byElectionPhase(now: Date = new Date()): ByElectionPhase {
  if (now < NOMINATIONS_CLOSE) {
    return 'nominations';
  }
  if (now < VOTING_OPENS) {
    return 'campaigning';
  }
  if (now < VOTING_CLOSES) {
    return 'voting';
  }
  return 'closed';
}

/** One plain line for the current phase. */
export const BY_ELECTION_STATUS: Record<ByElectionPhase, string> = {
  nominations: 'Two NUSSU EXCO Representatives will be elected. Nominations close on 15 December 2026, 1200H.',
  campaigning: 'Nominations closed on 15 December 2026, 1200H. '
    + 'Voting will be held on NUSync from 20 to 21 December 2026.',
  voting: 'Voting is open on NUSync until 21 December 2026.',
  closed: 'Voting has closed. Chakola Antony Dennis and Chan Wei Guang have been elected as '
    + 'NUSSU EXCO Representatives. Full results are on the by-elections page.',
};
