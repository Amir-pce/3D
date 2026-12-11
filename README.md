# Pharmacy Dispensing System

A prescription and inventory system for a pharmacy counter. Persian, right-to-left, and
it runs with no server, no database and no network — which is the point.

**[Live demo](https://amir-pce.github.io/3D/)** — sign in with `admin` / `1234`

## What it does

| | |
| --- | --- |
| **Dispense** | Record a prescription against a patient, with quantity and route |
| **Autocomplete** | Type two letters of a drug name and the dosage and warnings fill themselves in from the built-in formulary |
| **Inventory** | Table of everything dispensed, with search and per-row actions |
| **Dashboard** | Totals, today's count, low stock, today's revenue, plus a weekly sales line and an inventory doughnut |
| **Thermal label** | Print an 80 mm label for one prescription |
| **PDF export** | A dated A4 report of everything dispensed, with a signature line |

## The details that matter at a counter

**The formulary autocompletes the dosage, not just the name.** A pharmacist types
`ایبو`, picks the match, and the dosage (`هر ۸ ساعت ۱ عدد`) and the warning (`با معده پر`)
are already filled. The names, doses and warnings are typed exactly as they are said at a
Persian counter — that detail is the difference between a demo and something usable.

**The label prints alone.** A naive print puts the whole dashboard on A4 and the label on
page three. The print stylesheet removes the shell, sets `@page { size: 80mm auto }` and
prints only the label block — which is what an 80 mm roll printer needs.

**Nothing leaves the machine.** State is `localStorage` under `pharmacy_data`,
`pharmacy_sales` and `pharmacy_session`. A pharmacy counter on an unreliable connection
is exactly where a server dependency hurts, so there is not one.

## Built with

HTML · CSS · JavaScript · jQuery · Bootstrap 5 RTL · Chart.js · html2pdf.js

```
index.html     the shell: login, dashboard, dispense form, inventory
script.js      all behaviour — auth, formulary, table, charts, printing, export
style.css      layout, plus the print stylesheet for the thermal label
css/ js/ Scripts/   Bootstrap and jQuery, committed so it runs offline
```

Static. Open `index.html`, or serve the folder.

---

**On the repository name.** It is called `3D` for historical reasons and has nothing to
do with 3D. The name is wrong; the project is not.
