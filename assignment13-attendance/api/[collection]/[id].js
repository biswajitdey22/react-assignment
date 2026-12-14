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

const parseRoute = (request) => {
  const url = new URL(request.url);
  const parts = url.pathname.split('/').filter(Boolean);
  // /api/<collection>/<id>
  return {
    col: parts[1] || '',
    id: decodeURIComponent(parts[2] || '')
  };
};

export async function PUT(request) {
  try {
    const { col, id } = parseRoute(request);
    if (!ALLOWED.has(col)) {
      return Response.json({ message: 'Unknown collection' }, { status: 404 });
    }
    const body = await request.json();
    const list = getDb()[col];
    const idx = list.findIndex((item) => String(item.id) === String(id));
    const record = { ...body, id };
    if (idx !== -1) {
      list[idx] = record;
    } else {
      list.push(record);
    }
    return Response.json(record);
  } catch (err) {
    console.error('PUT collection/[id] error:', err);
    return Response.json({ message: 'Failed to update record' }, { status: 400 });
  }
}

export async function DELETE(request) {
  try {
    const { col, id } = parseRoute(request);
    if (!ALLOWED.has(col)) {
      return Response.json({ message: 'Unknown collection' }, { status: 404 });
    }
    const list = getDb()[col];
    const idx = list.findIndex((item) => String(item.id) === String(id));
    if (idx !== -1) {
      list.splice(idx, 1);
    }
    return Response.json({ deleted: id });
  } catch (err) {
    console.error('DELETE collection/[id] error:', err);
    return Response.json({ message: 'Failed to delete record' }, { status: 500 });
  }
}
