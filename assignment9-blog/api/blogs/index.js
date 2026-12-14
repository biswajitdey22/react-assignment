const getStore = () => {
  if (!Array.isArray(globalThis.__CHRONICLE_BLOGS__)) {
    globalThis.__CHRONICLE_BLOGS__ = [];
  }
  return globalThis.__CHRONICLE_BLOGS__;
};

export async function GET() {
  try {
    const store = getStore();
    return Response.json(store);
  } catch (err) {
    console.error('GET /api/blogs error:', err);
    return Response.json({ message: 'Failed to read blogs' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const store = getStore();
    const newBlog = {
      ...body,
      id: body.id ?? Date.now()
    };
    store.unshift(newBlog);
    return Response.json(newBlog, { status: 201 });
  } catch (err) {
    console.error('POST /api/blogs error:', err);
    return Response.json({ message: 'Failed to create blog' }, { status: 400 });
  }
}
