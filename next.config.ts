import createMDX from '@next/mdx'

const withMDX = createMDX({
  options: {
    remarkPlugins: [['remark-gfm']],
  },
})

export default withMDX({
  pageExtensions: ['ts', 'tsx', 'md', 'mdx'],
  images: {
    remotePatterns: [
      { hostname: 'upload.wikimedia.org' },
      { hostname: 'bcciplayerimages.s3.ap-south-1.amazonaws.com' },
      { hostname: 'uzvqulhdhlyufizesurt.supabase.co' },
      { hostname: 'www.criccity.in' },
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), payment=()',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
        ],
      },
    ]
  },
  async redirects() {
    return [
      {
        source: '/leagues/:slug/orange-cap/:season',
        destination: '/leagues/:slug/most-runs/:season',
        permanent: true,
      },
      {
        source: '/leagues/:slug/purple-cap/:season',
        destination: '/leagues/:slug/most-wickets/:season',
        permanent: true,
      },
      // MVP: rankings hidden — redirect to homepage until post-launch
      {
        source: '/rankings',
        destination: '/',
        permanent: false,
      },
      {
        source: '/rankings/:path*',
        destination: '/',
        permanent: false,
      },
      // Temporarily redirect leagues and news to homepage during AdSense review
      {
        source: '/leagues',
        destination: '/',
        permanent: false,
      },
      {
        source: '/leagues/:path*',
        destination: '/',
        permanent: false,
      },
      {
        source: '/news',
        destination: '/',
        permanent: false,
      },
      {
        source: '/news/:path*',
        destination: '/',
        permanent: false,
      },
      {
        source: '/teams/sharjah-warriors',
        destination: '/teams/sharjah-warriorz',
        permanent: true,
      },
      // Redirect old cross-year season slugs to single-year format
      {
        source: '/leagues/:league/:tab(overview|fixtures|matches|points-table|stats|most-runs|most-wickets|head-to-head)/2022-23',
        destination: '/leagues/:league/:tab/2022',
        permanent: true,
      },
      {
        source: '/leagues/:league/:tab(overview|fixtures|matches|points-table|stats|most-runs|most-wickets|head-to-head)/2023-24',
        destination: '/leagues/:league/:tab/2023',
        permanent: true,
      },
      {
        source: '/leagues/:league/:tab(overview|fixtures|matches|points-table|stats|most-runs|most-wickets|head-to-head)/2024-25',
        destination: '/leagues/:league/:tab/2024',
        permanent: true,
      },
      {
        source: '/leagues/:league/:tab(overview|fixtures|matches|points-table|stats|most-runs|most-wickets|head-to-head)/2025-26',
        destination: '/leagues/:league/:tab/2025',
        permanent: true,
      },
      {
        source: '/leagues/:league/:tab(overview|fixtures|matches|points-table|stats|most-runs|most-wickets|head-to-head)/2020-21',
        destination: '/leagues/:league/:tab/2020',
        permanent: true,
      },
      {
        source: '/leagues/:league/:tab(overview|fixtures|matches|points-table|stats|most-runs|most-wickets|head-to-head)/2021-22',
        destination: '/leagues/:league/:tab/2021',
        permanent: true,
      },
    ]
  },
})
