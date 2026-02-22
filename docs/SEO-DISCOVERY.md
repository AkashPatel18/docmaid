# SEO & Google Discovery Guide

How to verify Search Console is working and get your site discovered on Google.

---

## Verify Search Console Setup

### 1. Check Verification Status

1. Go to [Search Console](https://search.google.com/search-console)
2. Select your property
3. Click **Settings** (gear icon) → **Ownership verification**
4. Should show: **"You are a verified owner"**

### 2. Check Sitemap Status

1. Go to **Sitemaps** in left menu
2. Your sitemap should show:
   - URL: `sitemap.xml`
   - Status: **Success**
   - Discovered URLs: 2+

If status is "Pending", wait a few minutes and refresh.

### 3. Request Indexing (Important!)

Google won't automatically index your site immediately. Request it manually:

1. Go to **URL Inspection** (search bar at top)
2. Enter: `https://docmaid-341315844836.asia-south1.run.app/`
3. Wait for inspection
4. Click **Request Indexing**
5. Repeat for other important pages:
   - `/dashboard`

**Note:** You can request ~10-20 URLs per day.

---

## Check If You're Indexed

### Google Search Test

Search this in Google:
```
site:docmaid-341315844836.asia-south1.run.app
```

- **Results appear** → Your site is indexed
- **No results** → Not indexed yet (wait 3-7 days)

### Search Console Coverage

1. Go to **Pages** (or **Coverage**) in left menu
2. Check:
   - **Indexed pages** → Successfully in Google
   - **Not indexed** → Pages Google found but didn't index
   - **Errors** → Issues to fix

---

## Speed Up Discovery

Google discovers sites through links. The more places linking to you, the faster you get indexed.

### 1. Social Media Sharing

Share your launch on:

| Platform | Strategy |
|----------|----------|
| **Twitter/X** | Tweet about launch, use relevant hashtags (#buildinpublic, #indiehackers) |
| **LinkedIn** | Post about the product, share with connections |
| **Reddit** | Post in r/SideProject, r/webdev, r/alphaandbetausers |
| **Hacker News** | Submit as "Show HN: Docmaid - Markdown to Google Docs converter" |

### 2. Developer Communities

| Platform | URL |
|----------|-----|
| IndieHackers | [indiehackers.com](https://indiehackers.com) |
| Dev.to | [dev.to](https://dev.to) |
| Hashnode | [hashnode.com](https://hashnode.com) |

Write a post about building Docmaid or a tutorial on Markdown to Google Docs conversion.

### 3. Product Directories

Submit to these free directories:

| Directory | URL | Notes |
|-----------|-----|-------|
| Product Hunt | [producthunt.com](https://producthunt.com) | Best for launches, schedule for Tuesday-Thursday |
| BetaList | [betalist.com](https://betalist.com) | For beta products |
| SaaSHub | [saashub.com](https://saashub.com) | SaaS directory |
| AlternativeTo | [alternativeto.net](https://alternativeto.net) | List as alternative to similar tools |
| Launching Next | [launchingnext.com](https://launchingnext.com) | Startup directory |
| SaaSworthy | [saasworthy.com](https://saasworthy.com) | B2B SaaS listings |
| GetApp | [getapp.com](https://getapp.com) | Business software directory |

### 4. Backlinks from Content

Create content that others will link to:

- Write a blog post: "How to Convert Markdown to Google Docs"
- Create a tutorial on Mermaid diagrams
- Guest post on other blogs

---

## Product Hunt Launch Checklist

For maximum visibility, plan a Product Hunt launch:

### Before Launch
- [ ] Create Product Hunt account
- [ ] Become a "maker"
- [ ] Prepare assets:
  - [ ] Logo (240x240)
  - [ ] Gallery images (1270x760)
  - [ ] Tagline (60 chars max)
  - [ ] Description
  - [ ] First comment as maker
- [ ] Build audience (post on socials before launch)
- [ ] Choose launch date (Tuesday-Thursday, 12:01 AM PT)

### Launch Day
- [ ] Post at 12:01 AM Pacific Time
- [ ] Share on all social channels
- [ ] Reply to every comment
- [ ] Ask friends/supporters to upvote (not in groups!)

### After Launch
- [ ] Thank supporters
- [ ] Share results
- [ ] Add "Featured on Product Hunt" badge

---

## Ongoing SEO Tasks

### Weekly
- [ ] Check Search Console for errors
- [ ] Review search queries (what are people searching?)
- [ ] Monitor Core Web Vitals

### Monthly
- [ ] Check indexed page count
- [ ] Review and fix any coverage issues
- [ ] Create new content/blog posts
- [ ] Build new backlinks

### Quarterly
- [ ] Audit site speed
- [ ] Update meta descriptions if needed
- [ ] Review competitor SEO strategies

---

## Important URLs

| Purpose | URL |
|---------|-----|
| Search Console | [search.google.com/search-console](https://search.google.com/search-console) |
| Google Analytics | [analytics.google.com](https://analytics.google.com) |
| PageSpeed Insights | [pagespeed.web.dev](https://pagespeed.web.dev) |
| Mobile-Friendly Test | [search.google.com/test/mobile-friendly](https://search.google.com/test/mobile-friendly) |
| Rich Results Test | [search.google.com/test/rich-results](https://search.google.com/test/rich-results) |

---

## Troubleshooting

### "URL is not on Google"

1. Check if page is blocked in `robots.txt`
2. Check for `noindex` meta tag
3. Request indexing manually
4. Wait 3-7 days

### "Discovered - currently not indexed"

Google found the page but chose not to index it. Common reasons:
- Thin content (add more valuable content)
- Duplicate content
- Low-quality signals

### "Crawled - currently not indexed"

Google crawled but didn't index. Improve:
- Page content quality
- Internal linking
- External backlinks

### Sitemap errors

1. Verify sitemap at: `https://your-domain/sitemap.xml`
2. Check for valid XML format
3. Resubmit in Search Console

---

## SEO Quick Wins

1. **Page titles** - Unique, descriptive, under 60 chars
2. **Meta descriptions** - Compelling, under 160 chars
3. **Headings** - Use H1, H2, H3 properly
4. **Image alt text** - Describe images for accessibility
5. **Internal links** - Link between your pages
6. **Fast loading** - Optimize images, minimize JS
7. **Mobile friendly** - Responsive design
8. **HTTPS** - Already done (Cloud Run provides this)

---

## Timeline Expectations

| Milestone | Expected Time |
|-----------|---------------|
| Sitemap processed | 1-24 hours |
| First page indexed | 3-7 days |
| Ranking for brand name | 1-2 weeks |
| Ranking for keywords | 1-3 months |
| Significant organic traffic | 3-6 months |

SEO is a long-term investment. Keep creating quality content and building backlinks.
