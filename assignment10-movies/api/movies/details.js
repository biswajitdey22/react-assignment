const OMDB_BASE_URL = 'https://www.omdbapi.com/';

export async function GET(request) {
  try {
    const url = new URL(request.url);
    const imdbID = (url.searchParams.get('i') || '').trim();

    if (!imdbID) {
      return Response.json(
        { Response: 'False', Error: 'Missing IMDb ID.' },
        { status: 400 }
      );
    }

    const apiKey = (process.env.OMDB_API_KEY || '39f20217').trim();
    const params = new URLSearchParams({
      apikey: apiKey,
      i: imdbID,
      plot: 'full'
    });

    const upstream = await fetch(`${OMDB_BASE_URL}?${params.toString()}`);
    const data = await upstream.json();
    return Response.json(data, { status: upstream.status });
  } catch (err) {
    console.error('OMDb details proxy error:', err);
    return Response.json(
      { Response: 'False', Error: 'Upstream OMDb details request failed.' },
      { status: 502 }
    );
  }
}
