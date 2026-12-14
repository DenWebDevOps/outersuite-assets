# outersuite-assets

Static scripts for the OuterSuite marketing site on Webflow, served through jsDelivr.

| File | Used on |
|---|---|
| `js/site.js` | every page |
| `js/hx.js` | every page |
| `js/home-preview.js` | Home and the 5 other pages with the preview strip |

The files are copied unchanged from the prototype at outersuite-contractors.vercel.app/assets/.

Link them by commit, not by branch, so a change never reaches the live site until the Webflow script tag is updated:

`https://cdn.jsdelivr.net/gh/DenWebDevOps/outersuite-assets@<commit>/js/site.js`
