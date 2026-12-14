<div align="center">

<img src="public\icons\dark\square-w-text.svg" width="100">

# [guibar](https://rapkumit.github.io/guibar/)

### Barcode sheets, made simple.

</div>

---

## Features

- Generate a numbered sequence of barcodes with a custom prefix, suffix, and increment.
- Choose from supported barcode standards, including Code 128, EAN/UPC, ITF, MSI, Codabar, Pharmacode, Code 39, and Code 93.
- Show or hide the readable barcode text, position it above or below the bars, and adjust its size.
- Choose a text font and set the size of custom extra text on selected IDs or ranges.
- Import WOFF2, WOFF, TTF, or OTF fonts for use in barcode text and custom labels. Imported fonts stay in IndexedDB on this browser; exported presets reference but do not include font files.
- Print multiple copies of each barcode ID.
- Choose whether barcodes fill down columns or across rows.
- Customize paper size, page margins, tag dimensions, spacing, and padding.
- Add text, such as prices — to individual IDs or groups of comma-separated or a hyphen-range of IDs.
- Save named presets in your browser for settings you use often.
- Preview a sheet responsively before printing.

**NOTE:** Your presets stay on your device. Guibar stores them in this browser; they are not uploaded or synced to other devices. (will be adding that feature in future releases)

## Development

If you're a regular user, just use the [github page](https://rapkumit.github.io/guibar/)

### Build 

You’ll need [Node.js](https://nodejs.org/) and npm.

```bash
git clone https://github.com/rapkumit/guibar.git
cd guibar
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to use the app locally.

### Deploy

For this repository, Guibar is configured to publish to GitHub Pages from the `main` branch.

The published site is available at [rapkumit.github.io/guibar](https://rapkumit.github.io/guibar/).

## Q&A

### **Did you use AI?**

- **Essentially, yes I did.** I mainly used GPT-6 Luna for refactoring and filling up the areas, notably the functions, where I have no idea where I would start (yet).
- All of the features were asked by my client – woaw "client" oa hahaha. Essentially, all of the features that were implement are from my beloved and me.
- Rest assured, all of the generated code is reviewed then altered by yours truly. AI should only used as a tool, not a replacement, especially on cognitive and creative thinking.