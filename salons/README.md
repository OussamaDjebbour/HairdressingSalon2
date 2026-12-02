# Launching a salon: `pnpm new-salon <slug>`

Each salon is described by one file, `salons/<slug>.json`, with its photos in
`salons/<slug>/photos/`. Both stay on the product owner's machine: they are git-ignored
(the file holds the owner's email and phone); only `example.json` is committed.

The whole launch as a checklist (what to ask the owner, domain, hand-over): [`docs/new-salon-checklist.md`](../docs/new-salon-checklist.md).

```bash
cp .env.admin.example .env.admin        # once: Supabase service key + Cloudflare token
cp salons/example.json salons/sara.json # then edit it, put the photos in salons/sara/photos/
pnpm new-salon sara --dry-run           # check the file; prints what would be sent, writes nothing
pnpm new-salon sara                     # launch (or, later, update the branding/domains)
```

The script, step by step (each line printed with ✓, ! for a warning, ✗ for a failure):

1. loads `.env.admin` (every variable it needs is checked before anything is written) and checks
   `salons/<slug>.json` (every mistake is listed with its field);
2. makes the colour shades from `color` and warns when a shade had to be darkened to stay readable;
3. shrinks each local photo to a JPEG (hero 2400 px on the long side, others 1600 px; upright, white behind
   transparency), names it after its content (`<salon id>/coupe-<hash>.jpg`), makes a 480 px copy for La carte
   (`<salon id>/thumbs/coupe-<hash>.jpg`) and uploads both to the `salon-photos` bucket, cached for a year
   (a changed photo gets a new name; a file that isn't a readable image stops the run before anything is written);
4. finds the owner's login by email, or creates it with a password **printed once**;
5. creates the salon (`provision_salon`) with everything in the file, or updates an existing one (see re-running below);
6. attaches each domain to the Cloudflare Pages project (a bare domain also gets `www.`) and adds
   its DNS record when the domain is in the Cloudflare account; otherwise it prints the record to
   add at the domain's DNS provider. Skipped with a warning when `CLOUDFLARE_API_TOKEN` is empty;
7. prints the site and `/admin` addresses, the owner's login and what's left to do by hand.

**An id that already exists:** before writing anything the script prints the stored salon's name
and domains and asks `Continue? [y/N]` (`--yes` answers for you). If that isn't the salon in the
file, say no and give the file another `id` — otherwise its branding and domains would be overwritten.
Adding the file's owner email to a salon that already has other staff is refused (`owner_conflict`);
when that email really is an extra login of the same salon, re-run with `--add-owner`.

**Re-running** is safe (nothing is duplicated) and never undoes the owner's own edits: on an
existing salon the script only sends the product owner's keys — `name`, `color`, `heroPhoto`,
`story`, `storyIntro`, `founder`, `claims`, `domains` (when not empty) and the owner's login. Hours,
address, city, WhatsApp, links, services and stylists are only written when the salon is created;
after that they belong to the owner (Réglages). To overwrite them with the file anyway, run
`pnpm new-salon <slug> --reapply-settings`. An empty
`domains` list is never sent, so it can't take a salon's site offline; keys left out of the file
keep their current value.

**Packs and promotions** are not part of the file: the owner makes them in Réglages. The script never
deletes or changes them, even with `--reapply-settings`: a service the file lists keeps the owner's
promotion and a stylist's `services` keep the packs she is responsible for. One exception stops the run
instead of dropping her promotion: a file price at or under that promotion is refused (`invalid_promo`);
keep the price, or have the promotion lowered or removed in Réglages first.

**Moving a domain** from one salon to another: the edge keeps each address's salon for up to
5 minutes, so for that long the page head (tab title, colours) can still show the old salon; the
page itself follows the database at once.

The owner's password is printed as soon as her login is created (and again in the summary): note
it then, a later run can't show it again.

## The file

See `example.json`. Texts shown on the site are `{"fr": "…", "ar": "…"}`; a missing `ar` uses the French text.

| Key | Required | Notes |
| --- | --- | --- |
| `id` | yes | 2–40 lowercase letters, digits, `-`. Never changes. |
| `name` | yes | `{fr, ar?}`; 2–80 characters. |
| `color` | yes | Main colour, `#RRGGBB`; it becomes the buttons/header shade. |
| `domains` | yes | List, may be empty until the domain is bought. `www.` is optional (stored without it). |
| `address`, `city` | yes | `{fr, ar?}`. |
| `whatsapp` | yes | Algerian mobile (`0555 12 34 56` or `+213 …`). |
| `instagram`, `facebook` | no | `https://…` links. |
| `story` | no | The quote of the "philosophy" section (hidden when absent). |
| `storyIntro` | no | The paragraph above the quote. |
| `founder` | no | `{"name": {fr, ar?}, "role": {fr, ar?}}` — signs the quote. |
| `claims` | no | `{yearsOpen, clientCount, rating, reviewCount}`; each one left out is hidden. `rating` 1–5, one decimal. |
| `hours` | yes | `monday` … `sunday`, each `"09:00-18:00"` (15-minute steps) or `"closed"`. |
| `categories[]` | no | The salon's own service categories: `{id, name: {fr, ar?}}` (id like `sara-mariee`, name 2–60 characters). Their order in the file is their order on the site; categories the owner made in Réglages and that are not listed are kept. |
| `services[]` | yes | `{id, category, name, description?, price (DA), duration (minutes, multiple of 15), photo?}`; `category` is a ready-made key (`coiffure`, `capillaire`, `visage`, `regard`, `ongles`, `epilation`, `maquillage`, `beaute`, `spa`, `massage`; no `pack`) or `"custom:<id>"` of a category listed in `categories`. |
| `stylists[]` | yes | `{id, name, role?, services: [service ids], workdays?: ["tuesday", …], photo?}`. No `workdays`: the salon's open days. |
| `owner` | yes | `{"email": "…"}` — the owner's `/admin` login. |
| `heroPhoto` | no | The big photo at the top of the site, shown full screen height (see "Photos" below). |

Example of an own category (a service then says `"category": "custom:sara-mariee"`):

```json
"categories": [{ "id": "sara-mariee", "name": { "fr": "Soins mariée", "ar": "عناية العروس" } }]
```

Service, stylist and category ids are shared by all salons, so the script puts the salon id in front of them: write short ids (`coupe`, `amina`) and they are stored as `<salon id>-coupe`, `<salon id>-amina` (references in a stylist's `services` and in `"custom:<id>"` follow). An id that already starts with `<salon id>-` is kept, and so is an id the salon already has (a salon launched before this rule keeps its rows on a re-run). A prefixed id must fit in 60 characters.
A photo is either a file name inside `salons/<slug>/photos/` (e.g. `"coupe.jpg"`, uploaded by the
script; JPG, PNG, WebP, AVIF or GIF, 20 MB max; SVG not accepted; not inside an `uploads/` or `thumbs/`
folder, which the bucket reserves) or an `https://` address used as is. No need to resize local photos first:
the script does it.
**Photos that look right.** The site opens on the hero photo at full screen height, so pick a photo of a
result — hair, a face, light — never tools, sinks or gloves. Portrait or wide, at least 1600 px on the long
side, with the subject in the upper half (the salon's name sits on the lower part). Service photos show as
slim portrait thumbnails and the first three as a tall strip: portrait (3:4), one result per photo.

Owners can also set service photos themselves in Réglages (stored under `<salon id>/uploads/`);
`--reapply-settings` overwrites those with the file's `photo` when the service has one; a service without `photo` keeps the owner's.

## Billing: `pnpm salon-paid`

Salons pay outside the app (BaridiMob, CCP, cash). The app only records **until when** each salon has paid
and pauses its **online booking** a few days after that date. Uses `.env.admin`.

```bash
pnpm salon-paid                         # every salon: paid until, state
pnpm salon-paid sara --months 1         # she paid a month (12 for a year)
pnpm salon-paid sara --until 2027-01-31 # set the last day paid for
pnpm salon-paid sara --stop             # not billed any more
```

`--months` counts from the later of today and her current date: paying early loses no day, paying late
still gets a whole period. With D = days after the paid-until date:

| D | The owner's `/admin` | The client page |
| --- | --- | --- |
| 5 days before … due day | quiet line: "Votre abonnement est réglé jusqu'au …" | normal |
| 1 – 3 (grace) | warning: online booking will be paused on … | normal |
| 4 and after | alert: online booking paused, the agenda works | the booking form becomes "La réservation en ligne est momentanément indisponible" + her WhatsApp |

Nothing else changes while paused: existing bookings stay, the owner can still add, move, confirm and
cancel bookings, Réglages and Statistiques work. Extending the date reopens online booking at once.
A salon with no date (every salon until you run `salon-paid`) and the demo are never paused.

## The demo: `pnpm setup-demo <salon-id>`

Turns a salon (e.g. `elegance`) into the showroom. It creates a dedicated demo login
(`demo+<salon-id>@demo.invalid`, or another domain with `--domain=`; never an owner's account),
flags the salon as the demo and records its **current** state as the snapshot the nightly reset
(03:00 Algiers) and the owner's "Réinitialiser la démo" button return to — packs (included services,
person responsible) and promotions included, so make the pitch's packs and promotions in Réglages before
running it. The "Essayer la démo"
button then appears on that salon's `/admin`. Uses `.env.admin`; `--dry-run` writes nothing.

Before writing it shows the salon (name, future bookings and how many are online, owner accounts,
demo or not) and asks you to **type the salon id**; without a terminal pass `--yes=<salon-id>`
(it must match). It **refuses** a salon that is not the demo yet and has future online bookings
(a real salon: the reset would delete them) unless `--force`. Once it has run, the first reset
**deletes every booking, closed date and stylist day off** of that salon (not part of the
snapshot): export or check them first.

Re-running keeps the login, **rotates its password** (printed once; visitors never need it) and
**re-captures the snapshot** as the salon is at that moment. So: tap **Réinitialiser la démo
first**, make your changes, then **re-run immediately**. See `docs/deploy.md` § 7.
