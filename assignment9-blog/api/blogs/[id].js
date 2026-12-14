const getStore = () => {
  if (!Array.isArray(globalThis.__CHRONICLE_BLOGS__)) {
    globalThis.__CHRONICLE_BLOGS__ = [];
  }
  return globalThis.__CHRONICLE_BLOGS__;
};

const extractId = (request) => {
  const url = new URL(request.url);
  const parts = url.pathname.split('/').filter(Boolean);
  return decodeURIComponent(parts[parts.length - 1] || '');
};

export async function GET(request) {
  try {
    const id = extractId(request);
    const found = getStore().find((b) => String(b.id) === String(id));
    if (!found) {
      return Response.json({ message: 'Blog not found' }, { status: 404 });
    }
    return Response.json(found);
  } catch (err) {
    console.error('GET /api/blogs/[id] error:', err);
    return Response.json({ message: 'Failed to read blog' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const id = extractId(request);
    const body = await request.json();
    const store = getStore();
    const idx = store.findIndex((b) => String(b.id) === String(id));
    if (idx === -1) {
      const inserted = { ...body, id };
      store.unshift(inserted);
      return Response.json(inserted);
    }
    store[idx] = { ...store[idx], ...body, id: store[idx].id };
    return Response.json(store[idx]);
  } catch (err) {
    console.error('PUT /api/blogs/[id] error:', err);
    return Response.json({ message: 'Failed to update blog' }, { status: 400 });
  }
}

export async function DELETE(request) {
  try {
    const id = extractId(request);
    const store = getStore();
    const idx = store.findIndex((b) => String(b.id) === String(id));
    if (idx !== -1) {
      store.splice(idx, 1);
    }
    return Response.json({ deleted: id });
  } catch (err) {
    console.error('DELETE /api/blogs/[id] error:', err);
    return Response.json({ message: 'Failed to delete blog' }, { status: 500 });
  }
}
