# n8n node: Threads Scraper

Scrape Meta Threads posts from profiles, keyword search and post URLs: text, likes, replies, reposts, quotes, media, links and author. Profile followers and bio. Date filter. No login, fast HTTP.

This community node runs the [Threads Scraper](https://apify.com/novi/threads-scraper?fpr=7hce1m) Actor on [Apify](https://apify.com?fpr=7hce1m) and
returns its results to your workflow, one n8n item per result. It also works as a tool for the n8n
AI Agent.

## Installation

1. In n8n, go to **Settings > Community Nodes**.
2. Select **Install**, enter `n8n-nodes-threads-scraper` and confirm.

For self-hosted n8n you can also run `npm install n8n-nodes-threads-scraper` in your n8n custom nodes folder.
See the [n8n community nodes docs](https://docs.n8n.io/integrations/community-nodes/installation/).

## Credentials

You need an [Apify account](https://console.apify.com/sign-up?fpr=7hce1m). In the node, pick one of:

- **API Key**: paste your token from [Apify Console > Settings > API & Integrations](https://console.apify.com/settings/integrations).
- **OAuth2**: sign in with Apify (n8n cloud).

The Actor is billed to your Apify account. See the pricing on the [Actor page](https://apify.com/novi/threads-scraper?fpr=7hce1m).

## Parameters

Only the fields you fill in are sent to the Actor; empty fields use the Actor's own defaults.

| Parameter | Type | Default | Description |
|---|---|---|---|
| **Profiles**<br>`usernames` | List |  | Threads usernames, @handles or profile URLs. The scraper collects each profile's posts, newest first. One per line. |
| **Search keywords**<br>`searchQueries` | List |  | Keywords or hashtags to search on Threads. Threads shows logged-out visitors about 10 to 40 posts per keyword. |
| **Threads URLs**<br>`startUrls` | List |  | Any mix of profile URLs (threads.com/@name), post URLs (threads.com/@name/post/...) and search URLs (threads.com/search?q=...). A post URL returns the post and its top replies. |
| **Max posts per source**<br>`maxPostsPerSource` | Number | `50` | How many posts to collect from each profile, keyword or post (replies). |
| **Search results**<br>`searchSort` | Option | `Top + Recent (most posts)` | Which search results to collect for keywords: Top, Recent, or both merged (more posts). |
| **Only posts newer than**<br>`oldestPostDate` | Text |  | Skip posts published before this date: an absolute date (2025-01-31) or a relative one (7 days, 3 months). For profiles the scraper stops as soon as it reaches older posts. |
| **Include profile info**<br>`includeProfileInfo` | Boolean | `false` | Add one row per profile with followers, bio, bio links, verified badge and profile picture. Charged per profile. |
| **Include replies for post URLs**<br>`includeReplies` | Boolean | `true` | For post URLs, also collect the top replies that Threads shows logged-out visitors. |
| **Proxy configuration**<br>`proxyConfiguration` | JSON | `{"useApifyProxy":true}` | Apify Proxy (on by default) spreads requests over many IPs, because Threads rate-limits single IPs quickly. Switch to the RESIDENTIAL group if many requests still fail. |

## Output example

Each dataset item becomes one n8n item. A shortened example (the real items have more fields):

```json
{
  "source": "zuck",
  "sourceType": "profile",
  "position": 1,
  "type": "post",
  "id": "4037269139215862082",
  "code": "DgHQuRJm8lC",
  "url": "https://www.threads.com/@zuck/post/DgHQuRJm8lC",
  "text": "We've even trained it on a new way to pronounce \"aluminium\". Give it a try today.",
  "createdAt": "2026-11-24T06:00:07.000Z",
  "authorUsername": "zuck",
  "authorFullName": "Mark Zuckerberg",
  "authorId": "63055343223",
  "authorIsVerified": true,
  "authorProfilePicUrl": "https://scontent-lga3-1.cdninstagram.com/v/t51.82787-19/825322135_17989325280103224_1252773933700107438_n.jpg?stp=dst...",
  "likeCount": 1030,
  "replyCount": 213,
  "repostCount": 29,
  "quoteCount": 10,
  "shareCount": 12,
  "isReply": false,
  "replyToUsername": null,
  "isPinned": false,
  "topic": "Muse",
  "language": "en",
  "mentions": []
}
```

## How it works

The node starts a run of the Actor with your parameters, waits for it to finish, and returns the
items of the run's dataset. If the run fails without producing any items, the node throws an error
with the run's status message (enable **Continue On Fail** to keep the workflow going).

## Changelog

- **0.1.1** (2026-12-31): fix the credential test, which called a non-existent Apify endpoint.
- **0.1.0** (2026-12-02): first release.

## Links

- [Actor on Apify Store](https://apify.com/novi/threads-scraper?fpr=7hce1m)
- [Apify integration with n8n](https://docs.apify.com/platform/integrations/n8n)
- [Report an issue](https://apify.com/novi/threads-scraper/issues)

## License

[MIT](LICENSE.md)
