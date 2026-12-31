import '../../firebaseApp';
import {
  getDatabase,
  onValue,
  ref,
  remove,
  set,
  update,
} from 'firebase/database';
import {useEffect, useState} from 'react';
import styled from 'styled-components';

import {
  SS_LOGBOOK_REF_NAME,
  SUNDAY_SCHOOL_REF_NAME,
  getSchoolYear,
  toDateInputValue,
} from '../RegistrationPages/sundaySchoolRegistration';
import Button from '../commonComponents/Button/Button';
import PlainButton from '../commonComponents/PlainButton';
import TextField from '../commonComponents/TextField';

import StatusMessage from './StatusMessage';

const StyledSundaySchoolCheckInAdmin = styled.div`
  .search {
    display: grid;
    gap: 1em;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    margin-bottom: 1em;
    max-width: 600px;
  }

  table {
    width: 100%;
  }

  th,
  td {
    text-align: left;
    vertical-align: middle;
  }

  .actions {
    align-items: center;
    display: flex;
    flex-wrap: wrap;
    gap: 1em;
  }

  .undo {
    color: var(--maroon);
    font-size: 14px;
    text-decoration: underline;
  }
`;

const formatName = (name) => `${name?.first ?? ''} ${name?.last ?? ''}`.trim();

const formatTime = (isoTime) =>
  new Date(isoTime).toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });

const sortName = ({registration}) =>
  `${registration.childName?.last ?? ''} ${registration.childName?.first ?? ''}`.toLowerCase();

// True when the typed text appears anywhere in the name part, ignoring case
const nameMatches = (namePart, typed) =>
  (namePart ?? '').toLowerCase().includes(typed.trim().toLowerCase());

function describeStatus(entry) {
  if (entry?.checkOutTime) {
    return `Checked in ${formatTime(entry.checkInTime)}, out ${formatTime(entry.checkOutTime)}`;
  }
  if (entry) {
    return `Checked in ${formatTime(entry.checkInTime)}`;
  }
  return 'Not checked in';
}

function SundaySchoolCheckInAdmin() {
  // Fixed for the life of the page: check in/out happens within one morning
  const [today] = useState(() => toDateInputValue(new Date()));
  const [schoolYear] = useState(() => getSchoolYear(new Date()));
  // {registration id: registration} for this school year
  const [registrations, setRegistrations] = useState(null);
  // {registration id: {checkInTime, checkOutTime}} for today
  const [logbook, setLogbook] = useState({});
  const [search, setSearch] = useState({first: '', last: ''});
  const [status, setStatus] = useState(null);

  useEffect(() => {
    const showError = (loadError) =>
      setStatus({type: 'error', text: loadError.message});
    const stopRegistrations = onValue(
      ref(getDatabase(), `${SUNDAY_SCHOOL_REF_NAME}/${schoolYear}`),
      (snapshot) => setRegistrations(snapshot.val() ?? {}),
      showError,
    );
    const stopLogbook = onValue(
      ref(getDatabase(), `${SS_LOGBOOK_REF_NAME}/${today}`),
      (snapshot) => setLogbook(snapshot.val() ?? {}),
      showError,
    );
    return () => {
      stopRegistrations();
      stopLogbook();
    };
  }, [schoolYear, today]);

  // Runs a logbook write and reports the outcome for the child
  async function saveLogbook(write, child, doneText) {
    setStatus(null);
    try {
      await write(
        ref(getDatabase(), `${SS_LOGBOOK_REF_NAME}/${today}/${child.id}`),
      );
      setStatus({type: 'success', text: `${child.name} ${doneText}.`});
    } catch (err) {
      setStatus({type: 'error', text: err.message});
    }
  }

  const checkIn = (child) =>
    saveLogbook(
      (entryRef) => set(entryRef, {checkInTime: new Date().toISOString()}),
      child,
      'checked in',
    );
  const checkOut = (child) =>
    saveLogbook(
      (entryRef) => update(entryRef, {checkOutTime: new Date().toISOString()}),
      child,
      'checked out',
    );
  const undoCheckIn = (child) =>
    saveLogbook(remove, child, 'is no longer checked in');
  const undoCheckOut = (child) =>
    saveLogbook(
      (entryRef) => update(entryRef, {checkOutTime: null}),
      child,
      'is checked in again',
    );

  if (!registrations) {
    return (
      <StyledSundaySchoolCheckInAdmin>
        <h2>Sunday School Check In/Out</h2>
        <StatusMessage status={status} />
        {!status && <p>Loading…</p>}
      </StyledSundaySchoolCheckInAdmin>
    );
  }

  const isSearching = Boolean(search.first.trim() || search.last.trim());
  // Searching looks through every registration; otherwise show today's log
  const ids = isSearching ? Object.keys(registrations) : Object.keys(logbook);
  const rows = ids
    .filter((id) => registrations[id])
    .map((id) => ({id, registration: registrations[id], entry: logbook[id]}))
    .filter(
      ({registration}) =>
        !isSearching ||
        (nameMatches(registration.childName?.first, search.first) &&
          nameMatches(registration.childName?.last, search.last)),
    )
    .sort((first, second) => sortName(first).localeCompare(sortName(second)));

  function renderActions({id, registration, entry}) {
    const child = {id, name: formatName(registration.childName)};
    if (!entry) {
      return <Button onClick={() => checkIn(child)}>Check in</Button>;
    }
    if (!entry.checkOutTime) {
      return (
        <>
          <Button onClick={() => checkOut(child)}>Check out</Button>
          <PlainButton className="undo" onClick={() => undoCheckIn(child)}>
            Undo check in
          </PlainButton>
        </>
      );
    }
    return (
      <PlainButton className="undo" onClick={() => undoCheckOut(child)}>
        Undo check out
      </PlainButton>
    );
  }

  return (
    <StyledSundaySchoolCheckInAdmin>
      <h2>Sunday School Check In/Out</h2>
      <div className="search">
        <TextField
          id="checkin-first-name"
          label="Child's first name"
          onChange={(value) => setSearch((prev) => ({...prev, first: value}))}
          value={search.first}
        />
        <TextField
          id="checkin-last-name"
          label="Child's last name"
          onChange={(value) => setSearch((prev) => ({...prev, last: value}))}
          value={search.last}
        />
      </div>

      <StatusMessage status={status} />

      <h3>{isSearching ? 'Search results' : 'Checked in today'}</h3>
      {rows.length === 0 && (
        <p>
          {isSearching
            ? 'No registered children match.'
            : 'No one has been checked in yet today. Search for a child above.'}
        </p>
      )}
      {rows.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Child</th>
              <th>Parent/Guardian</th>
              <th>Phone</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{formatName(row.registration.childName)}</td>
                <td>{formatName(row.registration.parentName)}</td>
                <td>{row.registration.parentPhone}</td>
                <td>{describeStatus(row.entry)}</td>
                <td>
                  <div className="actions">{renderActions(row)}</div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </StyledSundaySchoolCheckInAdmin>
  );
}

export default SundaySchoolCheckInAdmin;
