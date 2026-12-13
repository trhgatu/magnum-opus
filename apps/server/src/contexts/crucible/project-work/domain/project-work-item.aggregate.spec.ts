import {
  InvalidProjectWorkItemBlockedReasonException,
  InvalidProjectWorkItemTransitionException,
  InvalidProjectWorkItemTitleException,
} from './exceptions';
import { ProjectWorkItem } from './project-work-item.aggregate';

const createWorkItem = (title = 'Write technical design') =>
  ProjectWorkItem.create({
    projectId: 'project-id',
    ownerId: 'owner-id',
    title,
  });

describe('ProjectWorkItem', () => {
  it('counts title length in Unicode code points', () => {
    expect(() => createWorkItem('😀'.repeat(200))).not.toThrow();
    expect(() => createWorkItem('😀'.repeat(201))).toThrow(
      InvalidProjectWorkItemTitleException,
    );
  });

  it('normalizes content and does not increment revision for a no-op', () => {
    const workItem = ProjectWorkItem.create({
      projectId: 'project-id',
      ownerId: 'owner-id',
      title: '  Write technical design  ',
      description: '  Proposal  ',
    });

    expect(workItem.title).toBe('Write technical design');
    expect(workItem.description).toBe('Proposal');

    workItem.updateContent({
      title: 'Write technical design',
      description: 'Proposal',
    });

    expect(workItem.revision).toBe(1);
  });

  it('records only valid status changes and clears blocked reason when resumed', () => {
    const workItem = createWorkItem();

    expect(workItem.changeStatus('IN_PROGRESS')).toEqual({
      changed: true,
      statusChanged: true,
    });
    expect(workItem.changeStatus('BLOCKED', '  Waiting on review  ')).toEqual({
      changed: true,
      statusChanged: true,
    });
    expect(workItem.blockedReason).toBe('Waiting on review');

    expect(workItem.changeStatus('BLOCKED', null)).toEqual({
      changed: true,
      statusChanged: false,
    });
    expect(workItem.blockedReason).toBeNull();

    workItem.changeStatus('TODO');
    expect(workItem.status).toBe('TODO');
    expect(workItem.revision).toBe(5);
    expect(workItem.blockedReason).toBeNull();

    expect(() => workItem.changeStatus('BLOCKED')).toThrow(
      InvalidProjectWorkItemTransitionException,
    );
  });

  it('allows reopening DONE and restoring CANCELED through TODO', () => {
    const workItem = createWorkItem();
    workItem.changeStatus('IN_PROGRESS');
    workItem.changeStatus('DONE');
    workItem.changeStatus('IN_PROGRESS');
    workItem.changeStatus('CANCELED');
    workItem.changeStatus('TODO');

    expect(workItem.status).toBe('TODO');
    expect(workItem.revision).toBe(6);
  });

  it('rejects a blocked reason for a non-BLOCKED target even on a no-op', () => {
    const workItem = createWorkItem();

    expect(() => workItem.changeStatus('TODO', 'not blocked')).toThrow(
      InvalidProjectWorkItemBlockedReasonException,
    );
    expect(workItem.revision).toBe(1);
  });
});
