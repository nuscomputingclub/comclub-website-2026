/* eslint-disable @stylistic/max-len */
import React from 'react';
import { asset } from '../../lib/asset';
import {
  Card, CardHeader, CardTitle, CardDescription, CardContent,
} from '../../components/Card';
import {
  Table, TableHeader, TableRow, TableHead, TableBody, TableCell,
} from '../../components/Table';
import Timeline, { TimelineEvent } from './Timeline';
import Footer from './Footer';
import RoleCard, { RoleMember } from '../about/RoleCard';
import MemberModal from '../about/MemberModal';
import { findCommitteeMember, useSelectedMember } from '../about/committee';
import { BY_ELECTION_DATES as D, BY_ELECTION_STATUS, byElectionPhase } from './byElectionStatus';
import './index.css';

// Everything on this page comes from the club's By-Election Standing Orders
// (version of 8 Dec 2026) and the 48th UEC By-Elections briefing.

// Results of the Vote of Confidence held on NUSync, 20 - 21 December 2026, as
// counted by the By-Election Committee. Valid votes are Yes + No; Abstain is not a
// valid vote. A candidate is elected with Yes from at least half of the valid votes.
const RESULTS = {
  validBallots: 16,
  candidates: [
    { name: 'Chakola Antony Dennis', yes: 12, no: 3, abstain: 1 },
    { name: 'Chan Wei Guang', yes: 12, no: 3, abstain: 1 },
  ],
};

function ByElectionResults() {
  return (
    <div className='flex flex-col w-full space-y-4'>
      <main className='grid grid-cols-1 gap-4 p-4 md:gap-8 md:p-10'>
        <Card>
          <CardHeader className='flex flex-row items-center justify-between pb-2 space-y-0'>
            <div className='flex flex-col'>
              <CardTitle className='text-base font-bold'>
                48th NUSSU EXCO Representative By-Election Results
              </CardTitle>
              <CardDescription className='text-sm'>
                Vote of Confidence held on NUSync, 20 - 21 December 2026
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className='flex flex-col gap-4'>
            <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
              <Card>
                <CardHeader className='pb-2 space-y-0'>
                  <CardTitle className='text-sm font-medium'>Valid Ballots</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className='text-2xl font-bold'>{RESULTS.validBallots}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className='pb-2 space-y-0'>
                  <CardTitle className='text-sm font-medium'>Total Candidates</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className='text-2xl font-bold'>{RESULTS.candidates.length}</div>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className='pb-2 space-y-0'>
            <CardTitle className='text-base font-bold'>Results</CardTitle>
          </CardHeader>
          <CardContent className='p-2'>
            <Table className='w-full table table-auto'>
              <TableHeader>
                <TableRow>
                  <TableHead>No.</TableHead>
                  <TableHead>Candidate</TableHead>
                  <TableHead>For</TableHead>
                  <TableHead>Against</TableHead>
                  <TableHead>Abstain</TableHead>
                  <TableHead>Valid Votes</TableHead>
                  <TableHead>Final Supporting Rate</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {RESULTS.candidates.map((c, index) => {
                  const valid = c.yes + c.no;
                  const rate = valid === 0 ? 0 : (c.yes / valid) * 100;
                  return (
                    <TableRow key={c.name}>
                      <TableCell className='font-semibold'>{index + 1}</TableCell>
                      <TableCell>{c.name}</TableCell>
                      <TableCell>{c.yes}</TableCell>
                      <TableCell>{c.no}</TableCell>
                      <TableCell>{c.abstain}</TableCell>
                      <TableCell>{valid}</TableCell>
                      <TableCell className={`${rate >= 50 ? 'text-green-500' : 'text-red-500'} font-semibold`}>
                        {rate.toFixed(2)}%
                      </TableCell>
                      <TableCell className={`${rate >= 50 ? 'text-yellow-500' : 'text-neutral-500'} font-semibold`}>
                        {rate >= 50 ? 'Elected' : 'Not elected'}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

const SUBMIT_EMAIL = 'elections@nuscomputing.com';
const NOMINATION_DEADLINE = '15 December 2026, 1200H';
const PUBLICITY_PHRASE = 'NUS Students’ Computing Club EXCO Representative By-Elections';

const NOMINATION_FORM = '/elections/48th NUSSU EXCO Representative By-Elections Nomination Form.docx';
const CLUB_STANDING_ORDERS = '/elections/AY2026_27_Computing_Club_By-Election_Standing_Orders.pdf';

const timelineEvents: TimelineEvent[] = [
  {
    title: 'Nominations open',
    date: '12 Dec 2026, Saturday',
    description: 'Nomination forms can be submitted from this date.',
    start: D.nominationsOpen,
    end: D.nominationsClose,
  },
  {
    title: 'Nominations close',
    date: '15 Dec 2026, Tuesday 1200H',
    description: `Nomination forms must reach ${SUBMIT_EMAIL} by 1200H.`,
    start: D.nominationsClose,
  },
  {
    title: 'Campaigning',
    date: '16 - 18 Dec 2026, Wednesday to Friday',
    description: 'Candidates whose nominations are accepted may campaign.',
    start: D.campaigningStart,
    end: D.coolingOff,
  },
  {
    title: 'Cooling-off day',
    date: '19 Dec 2026, Saturday',
    description: 'No campaigning is allowed on this day.',
    start: D.coolingOff,
    end: D.votingOpens,
  },
  {
    title: 'Voting',
    date: '20 - 21 Dec 2026, Sunday and Monday',
    description: 'Club Members vote for the EXCO Representatives on NUSync.',
    start: D.votingOpens,
    end: D.votingCloses,
  },
  {
    title: 'Results',
    date: '22 Dec 2026, Tuesday',
    description: 'Results are released.',
    start: D.votingCloses,
    end: D.resultsDayEnd,
  },
];

// The By-Election Committee, shown with the same cards as the About page.
// The card title is their by-election role; their MC role sits above it.
// Clicking a card opens their full About page profile.
const byElectionRoles = [
  { name: 'Gullapalli Chetan', role: 'Returning Officer' },
  { name: 'Yin Chengyan Amy', role: 'Election Officer' },
  { name: 'Joshua Jacob Thomas', role: 'Election Officer' },
];

const committee = byElectionRoles.flatMap(({ name, role }) => {
  const member = findCommitteeMember(name);
  return member ? [{ member, card: { ...member, title: role, section: member.title, isLead: false } }] : [];
});

function ByElectionCommittee() {
  const [selected, setSelected] = useSelectedMember();

  const open = (card: RoleMember) => {
    setSelected(committee.find(({ member }) => member.name === card.name)?.member ?? card);
  };

  return (
    <div className='officers w-full px-5'>
      <h1 className='my-8'>By-Election Committee</h1>
      <ul className='by-election-committee'>
        {committee.map(({ card }) => (
          <RoleCard key={card.name} member={card} onSelect={open}></RoleCard>
        ))}
      </ul>
      {selected && <MemberModal member={selected} onClose={() => setSelected(null)}></MemberModal>}
    </div>
  );
}

// Valid candidates, sorted by surname as on the ballot (ECER Part V).
// Taken from the nomination forms. Phone numbers, NUS-IDs and signatures stay private.
const candidates: RoleMember[] = [
  {
    name: 'Chakola Antony Dennis',
    callName: 'Antony',
    section: 'School of Computing, Year 2',
    img: 'chakola_antony_dennis.jpg',
    proposer: 'Chan Wei Guang',
    seconder: 'Jeyaraj Justin',
  },
  {
    name: 'Chan Wei Guang',
    callName: 'Wei Guang',
    section: 'School of Computing, Year 3',
    img: 'chan_wei_guang.jpg',
    proposer: 'Xavier Tham Chi Yin',
    seconder: 'Chakola Antony Dennis',
  },
].map(({ img, proposer, seconder, ...candidate }) => {
  const result = RESULTS.candidates.find((c) => c.name === candidate.name);
  const valid = result ? result.yes + result.no : 0;
  const share = result && valid > 0 ? result.yes / valid : 0;
  const elected = byElectionPhase() === 'closed' && share >= 0.5;

  return {
    ...candidate,
    details: [
      { label: elected ? 'Elected as' : 'Running for', value: 'NUSSU EXCO Representative' },
      ...(elected ? [{ label: 'Result', value: `Elected with ${(share * 100).toFixed(1)}% Yes` }] : []),
      { label: 'Proposed by', value: proposer },
      { label: 'Seconded by', value: seconder },
    ],
    role: elected ? 'NUSSU EXCO Representative (elected)' : 'Candidate',
    title: elected ? 'NUSSU EXCO Representative' : 'Candidate',
    imgSrc: asset(`/elections/candidates/${img}`),
    wing: '',
    sectionIndex: 0,
    isLead: false,
  };
});

function ByElectionCandidates() {
  const [selected, setSelected] = useSelectedMember();
  const closed = byElectionPhase() === 'closed';

  return (
    <div className='officers w-full px-5' id='candidates-section'>
      <h1 className='mt-8 mb-3'>{closed ? 'NUSSU EXCO Representatives' : 'Candidates'}</h1>
      <p className='text-neutral-500 text-lg text-center max-w-2xl mx-auto mb-8'>
        {closed ? (
          <>Elected in the by-election held on 20 - 21 December 2026.</>
        ) : (
          <>
            There are 2 candidates for 2 seats, so a Vote of Confidence will be held. Each candidate is elected if
            Yes votes make up at least half of the valid votes cast for them.
          </>
        )}
      </p>
      <ul className='by-election-committee'>
        {candidates.map((candidate) => (
          <RoleCard key={candidate.name} member={candidate} onSelect={setSelected}></RoleCard>
        ))}
      </ul>
      {selected && <MemberModal member={selected} onClose={() => setSelected(null)}></MemberModal>}
    </div>
  );
}

const consultationSigners = ['Gullapalli Chetan', 'Yin Chengyan Amy', 'Chan Shi Hui, Mikki'];

const documents = [
  { title: '48th NUSSU EXCO Representative By-Elections Nomination Form', link: NOMINATION_FORM },
  { title: 'AY2026/27 Computing Club By-Election Standing Orders', link: CLUB_STANDING_ORDERS },
  { title: 'Standing Orders of the Union Election Committee (48th Council By-Elections)', link: '/elections/48th_UEC_By-Elections_Standing_Orders_AY26_27.pdf' },
  { title: 'NUSSU Executive Committee Election Regulations', link: '/elections/NUSSU_Executive_Committee_Election_Regulations_Rev_Ed_2021_Mar.pdf' },
  { title: 'NUSSU Constitution (Rev Ed Jul 2026)', link: '/elections/NUSSU_Constitution_Rev_Ed_Jul_2026.pdf' },
  { title: 'NUS Regulation 9', link: '/elections/NUS_Regulation_9.pdf' },
  { title: 'NUS Computing Club Constitution', link: '/elections/NUS Computing Club Constitution.pdf' },
];

function Section({ id, title, subtitle, children }: {
  id?: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className='w-full mx-auto px-5 py-8 bg-white h-full' id={id}>
      <div className='flex flex-col items-center process'>
        <h1>{title}</h1>
        {subtitle && (
          <p className='text-neutral-500 text-xl mt-3 text-center'>{subtitle}</p>
        )}
      </div>
      <div className='my-10 md:w-[45%] w-full flex justify-center flex-col mx-auto'>
        {children}
      </div>
    </div>
  );
}

function Divider() {
  return <div className='border-t border-gray-300 my-6 w-full md:w-[48%] mx-auto'></div>;
}

const subList = 'list-inside ml-8 mt-2 space-y-2';
const linkClass = 'text-[#e58e26] font-semibold hover:underline';

function ByElections() {
  return (
    <section className='elections h-full gap-4'>
      <div className='flex flex-col items-center gap-3 px-5'>
        <h1 className='title'>48th NUSSU EXCO Representative By-Elections</h1>
        {byElectionPhase() === 'closed' ? (
          <p className='text-lg text-center font-semibold text-primary max-w-2xl'>
            Voting closed on 21 December 2026.
            <br />
            <span className='text-[#e58e26] whitespace-nowrap'>Chakola Antony Dennis</span> and{' '}
            <span className='text-[#e58e26] whitespace-nowrap'>Chan Wei Guang</span> were elected as NUSSU EXCO Representatives.
          </p>
        ) : (
          <p className='text-lg text-center font-semibold text-primary max-w-2xl'>
            {BY_ELECTION_STATUS[byElectionPhase()]}
          </p>
        )}
      </div>

      {byElectionPhase() === 'closed' && <ByElectionResults />}

      <ByElectionCandidates />

      <Divider />

      <Timeline
        events={timelineEvents}
        blurb={
          <span className='text-sm tracking-wide font-medium'>
            These dates are set by the{' '}
            <span className='text-primary font-bold'>NUSSU Union Election Committee</span>.
          </span>
        }
      />

      <Section id='eligibility-section' title='Eligibility'>
        <ol className='list-decimal space-y-4 ml-4'>
          <li>
            Only a Club Member<strong className='text-red-600'>*</strong> can run and vote in this by-election.
          </li>
          <li>
            Members can only run as a NUSSU EXCO Representative in this by-election.
          </li>
          <li>
            You are NOT eligible if you are:
            <ol className={subList} style={{ listStyle: 'lower-alpha' }}>
              <li>found guilty of a disciplinary offence under NUS Statute 6, Regulations 10 and 10A; or</li>
              <li>under academic warning or probation in AY26/27.</li>
            </ol>
          </li>
          <li>
            You may not run as an EXCO Representative for more than one constituent club.
          </li>
          <li>
            The Union Election Committee conducts a background check on all nominees.
          </li>
        </ol>
        <p className='text-red-600 mt-4'>
          <strong>*</strong> All full-time undergraduates registered under the School of Computing in AY26/27 are Club Members.
          Students in the College of Design and Engineering who have declared Computer Engineering as their primary major are also Club Members.
        </p>
      </Section>

      <Divider />

      <Section id='nomination-section' title='Nominations'>
        <ol className='list-decimal space-y-4 ml-4'>
          <li>
            Nomination period: <b><u>12 December 2026 - {NOMINATION_DEADLINE}</u></b>
          </li>
          <li>
            Submit the{' '}
            <a href={asset(NOMINATION_FORM)} className={linkClass}>48th NUSSU EXCO Representative By-Elections Nomination Form</a>{' '}
            to{' '}
            <a href={`mailto:${SUBMIT_EMAIL}`} className={linkClass}>{SUBMIT_EMAIL}</a>{' '}
            by <b><u>{NOMINATION_DEADLINE}</u></b>. A recent photograph must be attached to the form.
          </li>
          <li>
            Each form must be signed by a proposer and a seconder.
            <ol className={subList} style={{ listStyle: 'lower-alpha' }}>
              <li>Both must be Club Members.</li>
              <li>A candidate cannot be their own proposer or seconder.</li>
              <li>Members of the By-Election Committee cannot be proposers or seconders.</li>
              <li>A Management Committee member may propose or second more than one form.</li>
            </ol>
          </li>
          <li>
            Before submitting, candidates must consult one of the following Management Committee members on the roles and duties of a NUSSU EXCO Representative. That member signs Part III of the form.
            <ol className={subList} style={{ listStyle: 'lower-alpha' }}>
              {consultationSigners.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ol>
          </li>
          <li>
            The By-Election Committee will inform all nominees whether their nomination is accepted by the end of the nomination period.
          </li>
        </ol>
      </Section>

      <Divider />

      <Section title='Rejections and Withdrawals'>
        <ol className='list-decimal space-y-4 ml-4'>
          <li>
            The By-Election Committee may reject forms that are incomplete, irregular or contain false information. Rejected nominees will be informed in writing, with reasons, no later than 1 day after the nomination period ends.
          </li>
          <li>
            A rejected nominee may request a review by the By-Election Committee no later than 2 days after the nomination period ends. The final decision will be made no later than 3 days after the nomination period ends.
          </li>
          <li>
            The nominee may then request a review by the Union Election Committee no later than 4 days after the nomination period ends. The decision of the Union Election Committee is final. Voting will still take place on the stated dates.
          </li>
          <li>
            To withdraw, email a signed letter of withdrawal with your reasons to{' '}
            <a href={`mailto:${SUBMIT_EMAIL}`} className={linkClass}>{SUBMIT_EMAIL}</a>.
            A nomination remains valid until this letter is received.
          </li>
        </ol>
      </Section>

      <Divider />

      <Section id='campaigning-section' title='Campaigning'>
        <ol className='list-decimal space-y-4 ml-4'>
          <li>
            Campaign period: <b><u>16 December 2026 - 18 December 2026</u></b>
          </li>
          <li>
            Candidates may use physical and online publicity materials, such as posters and flyers. These must not cause a public nuisance or harm the reputation of NUSSU or its constituent clubs.
          </li>
          <li>
            Physical materials may only be displayed on the General Notice Boards of any faculty, and must:
            <ol className={subList} style={{ listStyle: 'lower-alpha' }}>
              <li>
                include the exact phrase{' '}
                <span className='font-semibold'>&ldquo;{PUBLICITY_PHRASE}&rdquo;</span>{' '}
                or <span className='font-semibold'>&ldquo;NUSSU 48th EXCO Representative By-Elections&rdquo;</span>;
              </li>
              <li>be no larger than A3; and</li>
              <li>bear the NUSSU noticeboard stamp or the club stamp.</li>
            </ol>
          </li>
          <li>
            Materials that do not follow these rules will be removed. The Union Election Committee and the By-Election Committee may also ask candidates to remove online materials that do not follow them.
          </li>
          <li>
            Candidates who are unsure whether a material is allowed should check with the By-Election Committee first.
          </li>
          <li>
            19 December 2026 is the cooling-off day. Physical materials must be removed 24 hours before voting starts. Existing online materials may stay up, but no new online materials may be created or shared.
          </li>
        </ol>
      </Section>

      <Divider />

      <Section id='voting-section' title='Voting and Results'>
        <ol className='list-decimal space-y-4 ml-4'>
          <li>
            Voting period: <b><u>20 December 2026 - 21 December 2026</u></b>. Voting will be held online on NUSync. Details on how to vote will be sent to all Club Members.
          </li>
          <li>
            If there are two candidates or fewer, a Vote of Confidence will be held. A candidate is elected if they receive Yes votes from at least half of all valid votes cast.
          </li>
          <li>
            If there are more than two candidates, a Contested Vote will be held. The two candidates with the most valid votes are elected. A tie will be decided by a runoff.
          </li>
          <li>
            Abstain votes are not counted as valid votes. Candidates may vote for themselves.
          </li>
          <li>
            Results will be announced within 3 working days of voting and posted on this page.
          </li>
        </ol>
      </Section>

      <ByElectionCommittee />
      <p className='text-neutral-500 text-center px-5 max-w-2xl'>
        This by-election is supervised by the NUSSU Union Election Committee. Disputes and appeals can be sent to{' '}
        <a href='mailto:nussu.president@u.nus.edu' className={linkClass}>nussu.president@u.nus.edu</a>,
        with vicepresident.int@u.nus.edu and gensec@u.nus.edu in CC.
      </p>

      <div className='w-full mx-auto px-5 py-8 bg-white h-full' id='documents-section'>
        <div className='flex flex-col items-center regulations'>
          <h1>Documents</h1>
          <p className='text-neutral-500 text-xl mt-3 text-center'>
            Last updated 11 December 2026.
          </p>
        </div>
        <div className='grid divide-y divide-neutral-200 max-w-xl mx-auto mt-8'>
          {documents.map((doc) => (
            <div key={doc.link} className='py-5 flex items-center'>
              <div className='mr-4'>
                <i className='fa-solid fa-link text-[#e58e26]'></i>
              </div>
              <p className='pt-text'>
                <a
                  href={asset(doc.link)}
                  className='text-black no-underline hover:underline'
                  target='_blank'
                  rel='noopener noreferrer'
                >
                  {doc.title}
                </a>
              </p>
            </div>
          ))}
        </div>
      </div>

      <Footer />
    </section>
  );
}

export default ByElections;
