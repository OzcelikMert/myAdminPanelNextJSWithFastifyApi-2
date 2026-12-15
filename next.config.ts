import { NextConfig } from 'next';

const isPrivateHost = (host: string) =>
  !!host &&
  (host === 'localhost' ||
    host.endsWith('.local') ||
    /^127\./.test(host) ||
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
    host === '::1');

const nextConfig: NextConfig = {
  env: {
    WEBSITE_PROTOCOL: process.env.WEBSITE_PROTOCOL,
    WEBSITE_HOST: process.env.WEBSITE_HOST,
    WEBSITE_PORT: process.env.WEBSITE_PORT ?? "",
    API_PROTOCOL: process.env.API_PROTOCOL,
    API_WEBSOCKET_PROTOCOL: process.env.API_WEBSOCKET_PROTOCOL,
    API_HOST: process.env.API_HOST,
    API_PORT: process.env.API_PORT ?? "",
    UPLOAD_FILE_SIZE: process.env.UPLOAD_FILE_SIZE,
    runType: process.env.runType,
  },
  reactStrictMode: false,
  images: {
    dangerouslyAllowLocalIP: isPrivateHost(process.env.API_HOST),
    //unoptimized: true,
    remotePatterns: [
      {
        protocol: process.env.API_PROTOCOL,
        hostname: process.env.API_HOST,
        ...(process.env.API_PORT ? { port: process.env.API_PORT } : {}),
        pathname: '/uploads/**',
      },
    ],
  },
  sassOptions: {
    loadPaths: [
      'node_modules',
      './node_modules/bootstrap/scss',
      './src/assets/styles',
    ],
  },
  async rewrites() {
    return [
      /* Theme Content */
      {
        source: '/theme-content/:path*',
        destination: '/:path*',
      },
      /* E Commerce */
      {
        source: '/e-commerce/post/:path*',
        destination: '/post/:path*',
      },
      /* Component */
      {
        source: '/component/edit/:_id',
        destination: '/component/add',
      },
      /* Language */
      {
        source: '/language/edit/:_id',
        destination: '/language/add',
      },
      /* Navigation */
      {
        source: '/navigation/edit/:_id',
        destination: '/navigation/add',
      },
      /* Post */
      {
        source: '/post/:postTypeId/add',
        destination: '/post/add',
      },
      {
        source: '/post/:postTypeId/list',
        destination: '/post/list',
      },
      {
        source: '/post/:postTypeId/edit/:_id',
        destination: '/post/add',
      },
      /* Post Term */
      {
        source: '/post/:postTypeId/term/:termTypeId/add',
        destination: '/post/term/add',
      },
      {
        source: '/post/:postTypeId/term/:termTypeId/list',
        destination: '/post/term/list',
      },
      {
        source: '/post/:postTypeId/term/:termTypeId/edit/:_id',
        destination: '/post/term/add',
      },
      /* User */
      {
        source: '/user/edit/:_id',
        destination: '/user/add',
      },
    ];
  },
};

export default nextConfig;