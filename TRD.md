# TRD: Shreeji Timber Mart Landing Page

## 1. Architecture
Static single-page site. One HTML file with inline CSS and JavaScript. No framework, no build step, no backend.

## 2. Stack
| Layer | Choice |
|---|---|
| Markup | Semantic HTML5 |
| Styling | CSS custom properties, Grid, Flexbox |
| 3D | CSS 3D transforms (`perspective`, `preserve-3d`, `rotateX/Y/Z`, `translateZ`) |
| Motion | CSS keyframes + `IntersectionObserver` + one passive scroll listener |
| Fonts | Google Fonts: Archivo, Instrument Sans (with system fallbacks) |
| Hosting | Any static host (Netlify, Vercel, GitHub Pages, or the client's cPanel) |

## 3. Key components (in sequential page order)
1. **Header & scroll progress:** Sticky navigation bar (`#site-nav`) with translucent scroll state, sequential section anchors, and top progress bar (`scaleX`) updated in the passive scroll handler.
2. **Hero beam:** a 6-face box (4 grain faces, 2 end-grain faces using `repeating-radial-gradient`). Wood texture is pure CSS gradients, no images. Rotates via keyframes; parent tilts with mouse on fine pointers.
3. **About Us (overview, marquee & species cards):** Company story and yard metrics for Unad, duplicated marquee track animated with `translate3d(-50%, 0, 0)`, plus a `perspective` grid of 4 timber species cards (tilt on `mousemove`, texture swatch per species) and plywood cut-to-size bar.
4. **Why Choose Us:** 4 value pillars with inline SVG icons (`viewBox="0 0 24 24"`) and `IntersectionObserver` reveal.
5. **How We Work (plank stack):** 5 planks driven by one CSS variable `--p` (0 to 1) set from scroll position inside a `230vh` pinned section. Active step text switches at 34% and 67%.
6. **Our Leadership:** 5-person leadership grid (1 full-width featured lead card + 4 balanced partner cards on desktop, 2-column partner grid on tablet, single column on mobile) with pure-CSS end-grain monogram avatars before Phase 13 photo swap and `IntersectionObserver` reveal.
7. **Contact Us & Footer:** Direct `tel:` and WhatsApp CTAs, Unad address, decorative end-grain cross-section rings, and single-row footer.

## 4. Performance
- Single request plus fonts. Page weight about 15–22 KB raw before fonts (under ~7 KB compressed).
- Animate only `transform` and `opacity`.
- Scroll handler is passive; reveal uses `IntersectionObserver`.
- Mobile: 3D objects scaled down via media query.

## 5. Accessibility
- Visible focus outlines, semantic landmarks, decorative elements `aria-hidden`
- `prefers-reduced-motion` disables animations and tilt
- Light and dark themes via `prefers-color-scheme`

## 6. SEO
- Title and meta description with "timber supplier Unad"
- Add: Open Graph tags, `LocalBusiness` JSON-LD (name, address, phone, hours), Google Business Profile link, sitemap and robots.txt

## 7. Deployment
1. Replace placeholder phone/WhatsApp/address
2. Add real photos (WebP, under 150 KB each, `loading="lazy"`)
3. Upload to static host, connect domain, enable HTTPS
4. Test on Android Chrome, iOS Safari, desktop Chrome/Edge/Firefox

## 8. Future extensions
Contact form (Formspree or small Django endpoint), Gujarati/Hindi toggle, product price list, Google Maps embed, analytics (GA4 or Plausible).
