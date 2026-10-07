// Self-contained authentication & database stubs for demo mode
// Contains zero external credentials, API keys, or live network connections

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
  };
  console.error('Database Notice: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testFirestoreConnection(): Promise<void> {
  // Demo mode: local only
}

export async function sendMagicLink(_email: string): Promise<void> {
  // Demo mode: local only
}

export async function completeEmailLinkSignIn(): Promise<null> {
  // Demo mode: local only
  return null;
}

export async function signInWithGoogle(): Promise<null> {
  // Demo mode: local only
  return null;
}

export async function signOutUser(): Promise<void> {
  // Demo mode: local only
}
