import type { GardenLedgerRow } from './garden-week';
import { isSubjectVisibleAt, subjectNameAt } from './garden-subject-history';

const row = (
  kind: GardenLedgerRow['kind'],
  occurredOn: string,
  detail: GardenLedgerRow['detail'] = null,
): GardenLedgerRow => ({
  kind,
  occurredOn,
  mark: null,
  detail,
});

describe('isSubjectVisibleAt', () => {
  it('falls back to currentHidden when there is no visibility history', () => {
    expect(
      isSubjectVisibleAt({
        entries: [],
        at: '2026-11-16',
        currentHidden: true,
      }),
    ).toBe(false);
    expect(
      isSubjectVisibleAt({
        entries: [],
        at: '2026-11-16',
        currentHidden: false,
      }),
    ).toBe(true);
  });

  it('keeps a subject visible before a future HIDDEN entry and hides it from that day on', () => {
    const entries = [row('HIDDEN', '2026-11-20'), row('SHOWN', '2026-11-25')];

    expect(
      isSubjectVisibleAt({ entries, at: '2026-11-19', currentHidden: false }),
    ).toBe(true);
    expect(
      isSubjectVisibleAt({ entries, at: '2026-11-22', currentHidden: false }),
    ).toBe(false);
    expect(
      isSubjectVisibleAt({ entries, at: '2026-11-25', currentHidden: false }),
    ).toBe(true);
  });
});

describe('subjectNameAt', () => {
  it('uses currentName when there is no rename history', () => {
    expect(
      subjectNameAt({
        entries: [],
        at: '2026-11-16',
        nameAtPlanting: 'Run',
        currentName: 'Run 5k',
      }),
    ).toBe('Run 5k');
  });

  it('resolves the name as of the requested date when rename history exists', () => {
    const entries = [
      row('RENAMED', '2026-11-10', { name: 'Run 5k' }),
      row('RENAMED', '2026-11-20', { name: 'Run 10k' }),
    ];

    expect(
      subjectNameAt({
        entries,
        at: '2026-11-05',
        nameAtPlanting: 'Run',
        currentName: 'Run 10k',
      }),
    ).toBe('Run');
    expect(
      subjectNameAt({
        entries,
        at: '2026-11-15',
        nameAtPlanting: 'Run',
        currentName: 'Run 10k',
      }),
    ).toBe('Run 5k');
    expect(
      subjectNameAt({
        entries,
        at: '2026-11-25',
        nameAtPlanting: 'Run',
        currentName: 'Run 10k',
      }),
    ).toBe('Run 10k');
  });
});
