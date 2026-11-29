# BoloBill

Voice-first billing and packing for an Indian kirana store. The landing page contains an opening microphone showcase and seven scroll-linked chapters. Open **Launch Live Demo** to use the store.

## Run on macOS

Use Node.js 24 or newer. Double-click **Start.command**, or run `npm start` from this folder. Open **http://127.0.0.1:4173**. The included browser build runs without installing packages. Keep the terminal open while using the app.

## Try a complete order

1. Open the counter in Chrome. Choose English or Hindi and allow microphone access, or type the order.
2. Say “2 kilo wheat, 1 kilo haldi, 3 packets biscuits, stop.” Review the ₹430 draft.
3. Say or type “Change biscuits to 2 packets.” Confirm the ₹410 bill.
4. Open Warehouse in a second tab. Move the order through Packing and Ready.
5. Open Sales to download the PDF or Excel workbook, or prepare a bill in WhatsApp. The shopkeeper sends the WhatsApp message.
6. Inventory shows the deducted stock. Add stock using the restock field.

Speech recognition depends on browser support, microphone permission and the browser's speech service. The parser supports the seeded English and Hindi grocery catalog, quantities, and common corrections. The typed and product-button workflows run locally. The server writes SQLite and Sales.xlsx under the ignored data directory. Each connected dashboard receives updates from the same server. This prototype is configured for a local, single-store demo.

## Frontend source and rebuild

The included build uses React, Framer Motion, Lenis and Three.js with a native Three.js renderer. The full renderer in src/enhanced.jsx uses React Three Fiber and Drei, and src/scroll-full.js supplies the GSAP ScrollTrigger timeline. Both renderers use src/world.js. With access to the npm registry run:

```sh
npm install
npm run build
npm start
```

Run `npm test` to check the order lifecycle with a temporary database. GitHub can store the complete source and bundled assets. Running the application requires its Node server for billing, synchronization and storage.

## Vercel deployment

Vercel serves the prebuilt frontend from dist. In this hosted demo each browser profile has its own persistent IndexedDB store. Counter and Warehouse tabs on the same origin synchronize automatically. PDF and Excel downloads run in the browser. For shared orders across different devices, run the Node backend on a host with persistent disk.
