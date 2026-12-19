import crypto from 'node:crypto';

interface ServiceAccountConfig {
  projectId: string;
  clientEmail: string;
  privateKey: string;
}

let cachedToken: { token: string; expiresAt: number } | null = null;

/**
 * Reads Firebase Admin service account credentials from environment variables.
 * Returns null if not configured so callers can fall back cleanly.
 */
export function getServiceAccountConfig(): ServiceAccountConfig | null {
  const rawJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson);
      if (parsed.project_id && parsed.client_email && parsed.private_key) {
        return {
          projectId: parsed.project_id,
          clientEmail: parsed.client_email,
          privateKey: String(parsed.private_key).replace(/\\n/g, '\n'),
        };
      }
    } catch {
      return null;
    }
  }

  const projectId = process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (projectId && clientEmail && privateKey) {
    return { projectId, clientEmail, privateKey };
  }
  return null;
}

function base64Url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

async function getAccessToken(cfg: ServiceAccountConfig): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  if (cachedToken && cachedToken.expiresAt > now + 60) {
    return cachedToken.token;
  }

  const header = base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = base64Url(
    JSON.stringify({
      iss: cfg.clientEmail,
      scope: 'https://www.googleapis.com/auth/datastore',
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
    })
  );

  const unsigned = `${header}.${claim}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(unsigned);
  const signature = base64Url(signer.sign(cfg.privateKey));

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${unsigned}.${signature}`,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`OAuth token exchange failed (${res.status}): ${errText}`);
  }

  const data = (await res.json()) as { access_token: string; expires_in?: number };
  cachedToken = {
    token: data.access_token,
    expiresAt: now + (data.expires_in ?? 3600),
  };
  return data.access_token;
}

function toFirestoreValue(val: unknown): Record<string, unknown> {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === 'boolean') return { booleanValue: val };
  if (typeof val === 'number') {
    return Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
  }
  if (typeof val === 'string') return { stringValue: val };
  if (Array.isArray(val)) {
    return { arrayValue: { values: val.map(toFirestoreValue) } };
  }
  if (typeof val === 'object') {
    return { mapValue: { fields: toFirestoreFields(val as Record<string, unknown>) } };
  }
  return { stringValue: String(val) };
}

function toFirestoreFields(obj: Record<string, unknown>): Record<string, Record<string, unknown>> {
  const fields: Record<string, Record<string, unknown>> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      fields[k] = toFirestoreValue(v);
    }
  }
  return fields;
}

function fromFirestoreValue(val: Record<string, unknown>): unknown {
  if ('stringValue' in val) return val.stringValue;
  if ('booleanValue' in val) return val.booleanValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('nullValue' in val) return null;
  if ('arrayValue' in val) {
    const arr = (val.arrayValue as { values?: Record<string, unknown>[] })?.values || [];
    return arr.map(fromFirestoreValue);
  }
  if ('mapValue' in val) {
    const fields = (val.mapValue as { fields?: Record<string, Record<string, unknown>> })?.fields || {};
    return fromFirestoreFields(fields);
  }
  return undefined;
}

function fromFirestoreFields(fields: Record<string, Record<string, unknown>>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(fields)) {
    out[k] = fromFirestoreValue(v);
  }
  return out;
}

function baseUrl(cfg: ServiceAccountConfig): string {
  return `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/(default)/documents`;
}

export async function getFirestoreDoc<T = Record<string, unknown>>(
  collectionName: string,
  docId: string
): Promise<T | null> {
  const cfg = getServiceAccountConfig();
  if (!cfg) throw new Error('FIREBASE_ADMIN_UNCONFIGURED');
  const token = await getAccessToken(cfg);
  const res = await fetch(`${baseUrl(cfg)}/${collectionName}/${encodeURIComponent(docId)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(`Firestore GET failed (${res.status}): ${await res.text()}`);
  }
  const doc = (await res.json()) as { fields?: Record<string, Record<string, unknown>> };
  return (doc.fields ? fromFirestoreFields(doc.fields) : null) as T | null;
}

export async function setFirestoreDoc(
  collectionName: string,
  docId: string,
  data: Record<string, unknown>
): Promise<void> {
  const cfg = getServiceAccountConfig();
  if (!cfg) throw new Error('FIREBASE_ADMIN_UNCONFIGURED');
  const token = await getAccessToken(cfg);
  const res = await fetch(`${baseUrl(cfg)}/${collectionName}/${encodeURIComponent(docId)}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ fields: toFirestoreFields(data) }),
  });
  if (!res.ok) {
    throw new Error(`Firestore SET failed (${res.status}): ${await res.text()}`);
  }
}

export async function patchFirestoreDoc(
  collectionName: string,
  docId: string,
  updates: Record<string, unknown>
): Promise<void> {
  const cfg = getServiceAccountConfig();
  if (!cfg) throw new Error('FIREBASE_ADMIN_UNCONFIGURED');
  const token = await getAccessToken(cfg);

  const cleanUpdates = Object.fromEntries(
    Object.entries(updates).filter(([, v]) => v !== undefined)
  );
  const maskParams = Object.keys(cleanUpdates)
    .map((k) => `updateMask.fieldPaths=${encodeURIComponent(k)}`)
    .join('&');

  const res = await fetch(
    `${baseUrl(cfg)}/${collectionName}/${encodeURIComponent(docId)}?${maskParams}`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ fields: toFirestoreFields(cleanUpdates) }),
    }
  );
  if (!res.ok) {
    throw new Error(`Firestore PATCH failed (${res.status}): ${await res.text()}`);
  }
}

export async function queryFirestoreByField<T = Record<string, unknown>>(
  collectionName: string,
  fieldPath: string,
  value: string
): Promise<T[]> {
  const cfg = getServiceAccountConfig();
  if (!cfg) throw new Error('FIREBASE_ADMIN_UNCONFIGURED');
  const token = await getAccessToken(cfg);

  const res = await fetch(`${baseUrl(cfg)}:runQuery`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: collectionName }],
        where: {
          fieldFilter: {
            field: { fieldPath },
            op: 'EQUAL',
            value: { stringValue: value },
          },
        },
        limit: 20,
      },
    }),
  });

  if (!res.ok) {
    throw new Error(`Firestore QUERY failed (${res.status}): ${await res.text()}`);
  }
  const rows = (await res.json()) as Array<{ document?: { fields?: Record<string, Record<string, unknown>> } }>;
  return rows
    .filter((r) => r.document?.fields)
    .map((r) => fromFirestoreFields(r.document!.fields!) as T);
}
