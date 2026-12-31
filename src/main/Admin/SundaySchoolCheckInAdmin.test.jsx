import {act, fireEvent, render, screen, within} from '@testing-library/react';
import {onValue, remove, set, update} from 'firebase/database';
import {beforeEach, describe, expect, it, vi} from 'vitest';

import {
  getSchoolYear,
  toDateInputValue,
} from '../RegistrationPages/sundaySchoolRegistration';

import SundaySchoolCheckInAdmin from './SundaySchoolCheckInAdmin';

vi.mock('firebase/database', () => ({
  getDatabase: vi.fn(() => ({})),
  onValue: vi.fn(() => vi.fn()),
  ref: vi.fn((database, path) => ({path})),
  remove: vi.fn(() => Promise.resolve()),
  set: vi.fn(() => Promise.resolve()),
  update: vi.fn(() => Promise.resolve()),
}));

const today = toDateInputValue(new Date());
const registrationsPath = `sundaySchoolRegistrations/${getSchoolYear(new Date())}`;
const logbookPath = `ssLogbook/${today}`;

const registrations = {
  one: {
    childName: {first: 'Grace', last: 'Hopper'},
    parentName: {first: 'Mary', last: 'Hopper'},
    parentPhone: '4105550000',
  },
  two: {
    childName: {first: 'Ada', last: 'Lovelace'},
    parentName: {first: 'Anne', last: 'Lovelace'},
    parentPhone: '4105551111',
  },
  three: {
    childName: {first: 'Adam', last: 'Smith'},
    parentName: {first: 'Jane', last: 'Smith'},
    parentPhone: '4105552222',
  },
};

// Sends a Firebase snapshot to the listener for the given path
function sendSnapshot(path, value) {
  const call = onValue.mock.calls.findLast(
    ([listenRef]) => listenRef.path === path,
  );
  act(() => call[1]({val: () => value}));
}

function renderPage(logbook = {}) {
  render(<SundaySchoolCheckInAdmin />);
  sendSnapshot(registrationsPath, registrations);
  sendSnapshot(logbookPath, logbook);
}

const typeName = (label, value) =>
  fireEvent.change(screen.getByLabelText(label), {target: {value}});

const childNames = () =>
  screen
    .queryAllByRole('row')
    .slice(1)
    .map((row) => within(row).getAllByRole('cell')[0].textContent);

const rowFor = (childName) =>
  screen.getByRole('cell', {name: childName}).closest('tr');

describe('SundaySchoolCheckInAdmin', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("listens to this school year's registrations and today's logbook", () => {
    render(<SundaySchoolCheckInAdmin />);

    const paths = onValue.mock.calls.map(([listenRef]) => listenRef.path);
    expect(paths).toEqual([registrationsPath, logbookPath]);
    expect(screen.getByText('Loading…')).toBeInTheDocument();
  });

  it("shows today's checked in children before searching", () => {
    renderPage({two: {checkInTime: '2026-10-25T13:42:00.000Z'}});

    expect(screen.getByText('Checked in today')).toBeInTheDocument();
    expect(childNames()).toEqual(['Ada Lovelace']);
    expect(
      within(rowFor('Ada Lovelace')).getByText('Anne Lovelace'),
    ).toBeInTheDocument();
    expect(
      within(rowFor('Ada Lovelace')).getByText('4105551111'),
    ).toBeInTheDocument();
  });

  it('says when no one is checked in yet', () => {
    renderPage();

    expect(
      screen.getByText(/No one has been checked in yet today/),
    ).toBeInTheDocument();
  });

  it('matches any part of the first name, ignoring case', () => {
    renderPage();
    typeName("Child's first name", 'AD');

    expect(screen.getByText('Search results')).toBeInTheDocument();
    expect(childNames()).toEqual(['Ada Lovelace', 'Adam Smith']);
  });

  it('matches first and last name together', () => {
    renderPage();
    typeName("Child's first name", 'ad');
    typeName("Child's last name", 'love');

    expect(childNames()).toEqual(['Ada Lovelace']);
  });

  it('says when no registered children match', () => {
    renderPage();
    typeName("Child's last name", 'turing');

    expect(
      screen.getByText('No registered children match.'),
    ).toBeInTheDocument();
  });

  it('checks a child in with only the check in time', async () => {
    renderPage();
    typeName("Child's last name", 'hopper');
    await act(() => fireEvent.click(screen.getByText('Check in')));

    expect(set).toHaveBeenCalledWith(
      {path: `${logbookPath}/one`},
      {checkInTime: expect.any(String)},
    );
    expect(screen.getByRole('status')).toHaveTextContent(
      'Grace Hopper checked in.',
    );
  });

  it('checks a checked in child out', async () => {
    renderPage({one: {checkInTime: '2026-10-25T13:42:00.000Z'}});
    await act(() => fireEvent.click(screen.getByText('Check out')));

    expect(update).toHaveBeenCalledWith(
      {path: `${logbookPath}/one`},
      {checkOutTime: expect.any(String)},
    );
    expect(screen.getByRole('status')).toHaveTextContent(
      'Grace Hopper checked out.',
    );
  });

  it('undoes a check in by removing the entry', async () => {
    renderPage({one: {checkInTime: '2026-10-25T13:42:00.000Z'}});
    await act(() => fireEvent.click(screen.getByText('Undo check in')));

    expect(remove).toHaveBeenCalledWith({path: `${logbookPath}/one`});
  });

  it('undoes a check out by clearing the check out time', async () => {
    renderPage({
      one: {
        checkInTime: '2026-10-25T13:42:00.000Z',
        checkOutTime: '2026-10-25T15:10:00.000Z',
      },
    });

    expect(screen.queryByText('Check out')).not.toBeInTheDocument();
    await act(() => fireEvent.click(screen.getByText('Undo check out')));

    expect(update).toHaveBeenCalledWith(
      {path: `${logbookPath}/one`},
      {checkOutTime: null},
    );
  });

  it('shows an error when saving fails', async () => {
    set.mockRejectedValueOnce(new Error('PERMISSION_DENIED'));
    renderPage();
    typeName("Child's last name", 'hopper');
    await act(() => fireEvent.click(screen.getByText('Check in')));

    expect(screen.getByRole('alert')).toHaveTextContent('PERMISSION_DENIED');
  });
});
