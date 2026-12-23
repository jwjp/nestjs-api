export const JOB_UPLOAD_LOGS = 'logs.upload';
export const JOB_MEMBER_REMOVED = 'member.removed';

export interface MemberRemovedJob {
  memberId: number;
  username: string;
  requesterId: number;
}
