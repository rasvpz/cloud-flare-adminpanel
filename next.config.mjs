/** @type {import('next').NextConfig} */
const isGitHubPagesBuild = process.env.GITHUB_PAGES === "true";

const nextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  ...(isGitHubPagesBuild
    ? {
        output: "export",
        basePath: "/cloud-flare-adminpanel",
        cacheComponents: false,
        partialPrefetching: false,
      }
    : {}),
};

export default nextConfig;
