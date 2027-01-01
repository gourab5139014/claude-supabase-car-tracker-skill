# Marketing notes for Car Tracker

## Share message

Replace `PAGE_URL` with the address of the page. With the default GitHub Pages settings, the address is `https://gourab5139014.github.io/claude-supabase-car-tracker-skill/`.

> I made a small car tracker that works inside Claude. You send a photo of the pump and the odometer, and it works out your gas mileage. It also logs oil changes and repairs.
>
> You need a computer with Claude Desktop, a Claude plan and a free Supabase account. Setup takes about 10 minutes. Your records stay in your own Supabase database, and I cannot see them. Anthropic processes what Claude reads.
>
> Open this on your computer: PAGE_URL
>
> Tell me if you get stuck.

## Call to action

| Visitor | Primary button |
|---|---|
| Computer | Download car-tracker.zip |
| Phone or tablet (touch screen) | Email this page to my computer |

The page shows the same primary button at the top and at the bottom. A CSS media query (`hover: none` and `pointer: coarse`) selects the button. The page does not use JavaScript. The `mailto:` link has no recipient, and the page collects no address.

## Research

Web sources, read on 2026-12-31.

### What the sources say

| Finding | Strength of the evidence | Source |
|---|---|---|
| "Get Started" is vague. A button label must tell the visitor what they get. | Usability guidance from a research company. The summary that we read gave no conversion numbers. | https://www.nngroup.com/articles/get-started/ |
| Pages at a grade 5 to 7 reading level converted at 11.1%, compared with 5.3% for professional-level writing. | Vendor benchmark. It shows a correlation, not a cause. It covers commercial pages. | https://unbounce.com/conversion-benchmark-report/ |
| Pages with one call to action converted better than pages with three or more (13.5% and 10.5% in the figure that blogs repeat). | Weak. A search summary reported it. We did not read the original study. | A search summary of vendor blogs. We did not open them to find which one states the figure: https://www.apexure.com/blog/landing-page-call-to-action-button-tips, https://discoveredlabs.com/blog/call-to-action-optimization-copy-design-placement-and-conversion-lift-benchmarks, https://roast.page/research/cta-tax-analysis |
| First-person button text ("my") increased clicks in one test. It performed differently on another page. | Weak. Single-site tests with no published sample size. We did not read the original. | Same search as the row above |
| A desktop-only app can give phone visitors a `mailto:` link, a share button or a copy button. | One developer's example. It reports no results. | https://dev.to/odiph/how-a-desktop-only-apps-website-can-handle-phone-visitors-with-no-backend-3eie |

### How similar projects present the call to action

| Project | What it shows | Source |
|---|---|---|
| LubeLogger (car maintenance tracker) | "Get Started", then "Try the demo" | https://lubelogger.com/ |
| Actual Budget (personal finance tool) | "Get started" and "Try the demo", then "Download Actual" | https://actualbudget.org/ |
| Superpowers (skills plugin) | Numbered install steps early in the README, then a test prompt in some cases | https://github.com/obra/superpowers |
| Claude download page | "Download for macOS" | https://claude.com/download |
| aai-institute skills index | A "Download for Claude Desktop" button on each skill (from a pull request, seen in a search summary) | https://github.com/aai-institute/skills-index/pull/6 |

We did not find a landing page for a single Claude skill to compare with.

### Our choices (opinion, not evidence)

- The button names the file. Friends and family then know what to look for in the upload step.
- The page asks for one action. The GitHub and setup guide links are plain text links.
- Phone visitors get a way to move to a computer, because a phone cannot do the install.
- Step 3 gives one sentence to type. Claude then guides the visitor through the rest.
- The page has no "Try the demo" button, because the project has no demo.
- The friend who shares the link is probably a stronger reason to act than the button text. Send the message to one person at a time and offer help.

### Install steps

The menu names come from the Claude Help Center: https://support.claude.com/en/articles/12512180-use-skills-in-claude
