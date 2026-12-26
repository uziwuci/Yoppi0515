import {
  type Env,
  getJstDateString,
  getRecentJstDates,
  isAdminAuthenticated,
  jsonResponse,
} from '../../../functions-lib/shared';

interface SumRow {
  pv: number | null;
  uv: number | null;
}

interface CountryRow {
  country: string;
  pv: number | null;
  uv: number | null;
}

interface SourceRow {
  source: string;
  pv: number | null;
  uv: number | null;
}

interface DailyRow {
  date: string;
  pv: number | null;
  uv: number | null;
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env } = context;
  if (!env.DB) {
    return jsonResponse({ ok: false, error: 'Database binding DB is missing.' }, 500);
  }
  if (!env.ADMIN_PASSWORD || env.ADMIN_PASSWORD.trim() === '') {
    return jsonResponse({ ok: false, error: 'ADMIN_PASSWORD is not configured.' }, 503);
  }

  const authed = await isAdminAuthenticated(request, env);
  if (!authed) {
    return jsonResponse({ ok: false, error: 'Unauthorized.' }, 401);
  }

  const todayDate = getJstDateString();
  const recentDates = getRecentJstDates(14);
  const startDate = recentDates[0];

  try {
    const [todayRow, totalRow, countriesRes, sourcesRes, dailyRes] = await Promise.all([
      env.DB.prepare(
        'SELECT COALESCE(SUM(pv), 0) AS pv, COALESCE(SUM(uv), 0) AS uv FROM visit_daily_stats WHERE date = ?',
      )
        .bind(todayDate)
        .first<SumRow>(),
      env.DB.prepare(
        'SELECT COALESCE(SUM(pv), 0) AS pv, COALESCE(SUM(uv), 0) AS uv FROM visit_daily_stats',
      ).first<SumRow>(),
      env.DB.prepare(
        `SELECT country, COALESCE(SUM(pv), 0) AS pv, COALESCE(SUM(uv), 0) AS uv
         FROM visit_daily_stats
         GROUP BY country
         ORDER BY pv DESC, uv DESC, country ASC
         LIMIT 10`,
      ).all<CountryRow>(),
      env.DB.prepare(
        `SELECT source, COALESCE(SUM(pv), 0) AS pv, COALESCE(SUM(uv), 0) AS uv
         FROM visit_daily_stats
         GROUP BY source
         ORDER BY pv DESC, uv DESC, source ASC
         LIMIT 15`,
      ).all<SourceRow>(),
      env.DB.prepare(
        `SELECT date, COALESCE(SUM(pv), 0) AS pv, COALESCE(SUM(uv), 0) AS uv
         FROM visit_daily_stats
         WHERE date >= ?
         GROUP BY date
         ORDER BY date ASC`,
      )
        .bind(startDate)
        .all<DailyRow>(),
    ]);

    const dailyMap = new Map<string, { pv: number; uv: number }>();
    for (const row of dailyRes.results ?? []) {
      dailyMap.set(row.date, {
        pv: Number(row.pv) || 0,
        uv: Number(row.uv) || 0,
      });
    }

    const daily = recentDates.map((date) => {
      const hit = dailyMap.get(date);
      return {
        date,
        pv: hit?.pv ?? 0,
        uv: hit?.uv ?? 0,
      };
    });

    const countries = (countriesRes.results ?? []).map((row) => ({
      country: row.country,
      pv: Number(row.pv) || 0,
      uv: Number(row.uv) || 0,
    }));

    const sources = (sourcesRes.results ?? []).map((row) => ({
      source: row.source,
      pv: Number(row.pv) || 0,
      uv: Number(row.uv) || 0,
    }));

    return jsonResponse({
      ok: true,
      table_ready: true,
      today: {
        date: todayDate,
        pv: Number(todayRow?.pv) || 0,
        uv: Number(todayRow?.uv) || 0,
      },
      total: {
        pv: Number(totalRow?.pv) || 0,
        uv: Number(totalRow?.uv) || 0,
      },
      countries,
      sources,
      daily,
    });
  } catch {
    // Graceful degradation when visit_daily_stats table has not yet been created in D1.
    return jsonResponse(
      {
        ok: true,
        table_ready: false,
        today: { date: todayDate, pv: 0, uv: 0 },
        total: { pv: 0, uv: 0 },
        countries: [],
        sources: [],
        daily: recentDates.map((date) => ({ date, pv: 0, uv: 0 })),
      },
      200,
    );
  }
};
