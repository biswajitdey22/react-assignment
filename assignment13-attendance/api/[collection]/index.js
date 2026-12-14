const ALLOWED = new Set(['students', 'subjects', 'attendance']);

const getDb = () => {
  if (!globalThis.__ATTENDPULSE_DB__) {
    globalThis.__ATTENDPULSE_DB__ = {
      students: [],
      subjects: [],
      attendance: []
    };
  }
  return globalThis.__ATTENDPULSE_DB__;
};

const getCollectionName = (request) => {
  const url = new URL(request.url);
  const parts = url.pathname.split('/').filter(Boolean);
  // /api/<collection>
  return parts[1] || '';
};

export async function GET(request) {
  try {
    const col = getCollectionName(request);
    if (!ALLOWED.has(col)) {
      return Response.json({ message: 'Unknown collection' }, { status: 404 });
    }
    return Response.json(getDb()[col]);
  } catch (err) {
    console.error('GET collection error:', err);
    return Response.json({ message: 'Failed to read collection' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const col = getCollectionName(request);
    if (!ALLOWED.has(col)) {
      return Response.json({ message: 'Unknown collection' }, { status: 404 });
    }
    const body = await request.json();
    const list = getDb()[col];
    const recordId = body.id || `${Date.now()}`;
    const existingIdx = list.findIndex((item) => String(item.id) === String(recordId));
    const record = { ...body, id: recordId };
    if (existingIdx !== -1) {
      list[existingIdx] = record;
    } else {
      list.push(record);
    }
    return Response.json(record, { status: 201 });
  } catch (err) {
    console.error('POST collection error:', err);
    return Response.json({ message: 'Failed to save record' }, { status: 400 });
  }
}
