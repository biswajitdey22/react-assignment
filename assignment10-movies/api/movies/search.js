const OMDB_BASE_URL = 'https://www.omdbapi.com/';

export async function GET(request) {
  try {
    const url = new URL(request.url);
    const s = (url.searchParams.get('s') || '').trim();
    const page = url.searchParams.get('page') || '1';
    const type = url.searchParams.get('type') || '';
    const y = url.searchParams.get('y') || '';

    if (!s) {
      return Response.json(
        { Response: 'False', Error: 'Missing search query.' },
        { status: 400 }
      );
    }

    const apiKey = (process.env.OMDB_API_KEY || '39f20217').trim();
    const params = new URLSearchParams({
      apikey: apiKey,
      s,
      page
    });
    if (type) params.set('type', type);
    if (y) params.set('y', y);

    const upstream = await fetch(`${OMDB_BASE_URL}?${params.toString()}`);
    const data = await upstream.json();
    return Response.json(data, { status: upstream.status });
  } catch (err) {
    console.error('OMDb search proxy error:', err);
    return Response.json(
      { Response: 'False', Error: 'Upstream OMDb request failed.' },
      { status: 502 }
    );
  }
}
