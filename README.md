# outersuite-assets

Static scripts for the OuterSuite marketing site on Webflow, served through jsDelivr.

| File | Used on |
|---|---|
| `js/site.js` | every page |
| `js/hx.js` | every page |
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

The files are copied unchanged from the prototype at outersuite-contractors.vercel.app/assets/.

Link them by commit, not by branch, so a change never reaches the live site until the Webflow script tag is updated:

`https://cdn.jsdelivr.net/gh/DenWebDevOps/outersuite-assets@<commit>/js/site.js`
