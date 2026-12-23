export const DomainEvents = {
  sessionRevoked: 'session.revoked',
  memberRole: 'member.role',
  authorityUpdated: 'authority.updated',
  fileUploaded: 'file.uploaded',
  memberRemoved: 'member.removed',
} as const;

export interface SessionRevokedEvent {
  memberId: number;
}

export interface MemberRoleEvent {
  memberId: number;
  role: string;
}

export interface AuthorityUpdatedEvent {
  memberId: number;
}

export interface FileUploadedEvent {
  memberId: number;
  branchId: number;
  uploaded: number;
}

export interface MemberRemovedEvent {
  memberId: number;
  requesterId: number;
}
