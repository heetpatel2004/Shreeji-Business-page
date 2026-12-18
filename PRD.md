# PRD: Shreeji Timber Mart Landing Page

**Version:** 1.0 | **Location served:** Unad, Gujarat | **Owner:** Shreeji Timber Mart

## 1. Purpose
A single-page website that presents Shreeji Timber Mart as a reliable timber supplier and turns visitors into quote requests (call or WhatsApp).

## 2. Goals and success metrics
| Goal | Metric |
|---|---|
| Generate enquiries | Calls + WhatsApp taps per 100 visits |
| Build trust | Average time on page, scroll depth to Contact |
| Work on phones | Lighthouse mobile score 90+ |

## 3. Audience
- Builders and contractors
- Carpenters and furniture makers
- Homeowners doing renovation
- Visitors mostly on mobile, many arriving via Google or WhatsApp links

## 4. Scope (v1)
Page sections in strict sequential order:
1. **Header:** Sticky navigation with progress bar, sequential section links, and Get a quote button
2. **Hero:** Headline, dual CTAs, load-in animation, and rotating 3D timber beam with mouse tilt
3. **About Us:** Company background in Unad, species marquee, and timber inventory (Neem, Babul, Mango, Saag, and Plywood)
4. **Why Choose Us:** Seasoned stock, cut to size, reliable delivery, fair pricing
5. **How We Work:** "From yard to site" scroll-driven 3D plank stack (Choose, Cut, Deliver)
6. **Our Leadership:** Five company leadership profiles (1 featured lead + 4 partners, CSS monogram avatars until real portraits)
7. **Contact Us:** Call, WhatsApp, yard address, Google Maps link, and hours
8. **Footer:** Brand summary and sequential quick links

**Out of scope for v1:** online ordering, pricing tables, user accounts, blog, multi-language (planned v1.1: Gujarati and Hindi).

## 5. Design requirements
- Colors: walnut dark, teak amber, forest green, light ash. Dark mode supported.
- Typography: Inter (modern geometric/neo-grotesque across headings and body).
- Minimal text. Visual weight comes from 3D and motion.
- Motion: hero beam rotation, mouse tilt, card tilt, scroll-driven plank separation, reveal on scroll. All respect reduced-motion.

## 6. Content to collect from the client
- [ ] Real phone and WhatsApp number
- [ ] Full address and Google Maps link
- [ ] Final list of wood species and sizes
- [ ] Names, designations, short bios, and optional portrait photos for the 5 leadership members
- [ ] Real photos of the yard, stock and delivery
- [ ] Years in business, delivery radius, company About Us story details
- [ ] Logo

## 7. Non-functional requirements
- Loads under 2 seconds on 4G
- Responsive from 360px to 1920px
- Keyboard accessible, AA contrast
- Works without JavaScript for core content

## 8. Risks
| Risk | Mitigation |
|---|---|
| Heavy 3D slows low-end phones | CSS 3D only, scaled down on mobile |
| No real photos | Use CSS wood textures now, swap photos later |
| Wrong contact details | Client sign-off before launch |
