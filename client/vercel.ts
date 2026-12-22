// Proxy API requests so Safari receives the session cookie on the site's domain.
const backend = process.env.BACKEND_URL?.trim().replace(/\/+$/, "");

export default {
  rewrites: backend
    ? [{ source: "/api/:path*", destination: `${backend}/api/:path*` }]
    : [],
};
