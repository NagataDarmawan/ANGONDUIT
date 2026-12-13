export type AuditAction = 'CREATE' | 'UPDATE' | 'DELETE';

export interface CreateActivityLogInput {
  userId: string;
  action: AuditAction;
  entity: string;
  entityId?: string;
  description: string;
  details?: Record<string, unknown>;
}