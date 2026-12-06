/** Amazon Associates tracking ID for @edcpocketdumpdaily. */
export const AMAZON_ASSOCIATE_TAG = "edcpocketdu0b-20";

/** Required rel for every outbound Amazon affiliate link. */
export const AMAZON_LINK_REL = "nofollow sponsored noopener noreferrer";

export const AMAZON_LINK_TARGET = "_blank";

const AMAZON_HOST =
  /^(?:[a-z0-9-]+\.)*amazon\.(?:com|ca|co\.uk|de|fr|it|es|nl|se|pl|com\.mx|com\.br|com\.au|in|sg|ae|sa|eg|com\.tr|co\.jp)$/;

export function isAmazonHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/\.$/, "");
  return host === "amzn.to" || host.endsWith(".amzn.to") || AMAZON_HOST.test(host);
}

/**
 * Returns an Amazon URL with `tag=edcpocketdu0b-20`.
 * Existing query parameters are kept. A different tag is replaced.
 * Non-Amazon URLs are returned unchanged.
 */
export function withAmazonAssociateTag(rawUrl: string): string {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    return rawUrl;
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") return rawUrl;
  if (!isAmazonHost(url.hostname)) return rawUrl;

  url.searchParams.set("tag", AMAZON_ASSOCIATE_TAG);
  return url.toString();
}
