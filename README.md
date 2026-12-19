# outersuite-assets

Static scripts for the OuterSuite marketing site on Webflow, served through jsDelivr.

| File | Used on |
|---|---|
| `js/site.js` | every page |
| `js/hx.js` | every page |
| `js/ux.js` | every page, both sites: cards open from anywhere (heading-linked cards and single call-to-action cards, with a hover); FAQ answers open smoothly, one at a time (2026-12-19) |
| `js/home-preview.js` | Home, /platform, /platform/agents, /purchasing and the other pages with the preview strip |
| `js/supplier-bill.js` | /job-cost |
| `js/reporting.js` | /reporting |
| `js/commercial-contacts.js` | /prospecting |
| `js/pp-vendor.js` | /vendor-management |
| `js/client-communication.js` | /client-communication |
| `js/permit-register.js` | /permits |
| `js/rtf-text.js`, `js/purchase-release.js` | /purchasing |
| `js/job-tour.js` | /tour |
| `js/rs-calc.js` | /tools |
| `js/faq.js` | /faq |
| `js/rs-int.js` | /integrations |
| `js/od-calc.js`, `js/od-scene.js` | the /outerdoc/* feature pages |
| `js/proposal-template.js` | /outerdoc/converter |
| `js/proposal-diagrams.js` | /outerdoc/drawings/builder |
| `js/proposal-activity.js` | /outerdoc/e-signature/proposal-activity |
| `js/document-connections.js` | /outerdoc/photo-reports |
| `js/scope-review.js`, `js/rtf-text.js` | /outerdoc/scope-library |
| `js/closeout.js`, `js/daily-report.js`, `js/transmittal.js`, `js/flooring-exhibit.js` (+ `js/rtf-text.js`), `js/billing-review.js`, `js/purchase-order.js`, `js/owner-rfi.js`, `js/restoration-scope.js` | the OuterDoc example pages (/outerdoc-examples/*), loaded from each item's Page body |

The files are copied unchanged from the prototype at outersuite-contractors.vercel.app/assets/ (the OuterDoc ones from /assets/outerdoc/od/), except weekly-reports.js, trade-rfp.js and restoration-scope.js, which look up their download files on the Webflow CDN.

Link them by commit, not by branch, so a change never reaches the live site until the Webflow script tag is updated:

`https://cdn.jsdelivr.net/gh/DenWebDevOps/outersuite-assets@<commit>/js/site.js`
