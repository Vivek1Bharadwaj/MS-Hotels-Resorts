# MS Hotels and Resort: website build prompt

Prepared for Vivek, 22 December 2026

## How to use it

1. In the Antigravity app, open a new, empty project folder and check that the Awwwards MCP is connected.
2. Copy everything in the box below, paste it into a new conversation and send it. Keep `/goal /browser` as the first line, so the agent works until it is done and tests in a real browser.
3. When it finishes, open the site on your phone and make a test booking.

## The prompt

```text
/goal /browser

Build a complete, pitch-ready website with a working demo booking system for MS Hotels and Resort, a hotel in Nainital, Uttarakhand, India, owned by Inderjeet Dikshit. I will show it to him to win the project, so it must feel premium, work smoothly on a phone and have no broken parts. If you must trade off, a working booking flow matters more than extra animation.

STEP 1: DESIGN RESEARCH (Awwwards MCP)
- Use search_sites to find award-winning hotel, resort and travel websites.
- Run get_site_details on the best 3 or 4, then create_design_brief for this project.
- Use them only as inspiration. Never copy or recreate another site’s design, text, images or code.
- If a tool is missing or fails, say so in one line and carry on.
- Write a short plan, then continue without waiting for me.

STEP 2: DESIGN DIRECTION
- Mood: Naini Lake at dawn, deodar forests, mist, Kumaoni craft.
- Colours: lake #12343B, deodar #1F4D3A, mist #E9EEF0, geru red #9A3B26, lamp gold #D9A441, ink #16201E.
- Fonts: Eczar for headings, Mukta for text (Google Fonts).
- Signature detail: original SVG borders inspired by Aipan, the Kumaoni folk art of white patterns on red ochre. Use sparingly.
- No template look: vary section layouts; no gradient blobs or endless identical cards.

STEP 3: ANIMATION (GSAP, ScrollTrigger, Lenis)
- Hero: layered mountain ridges, drifting mist and a soft lake reflection; the mist clears to reveal the headline. Lightweight SVG or canvas, under 2 seconds, never blocking the booking bar.
- One pinned scroll story, “A day at MS Hotels”: the sky shifts from dawn to night through sunrise chai, boating, a Mall Road walk and a bonfire.
- Draggable room gallery, image reveals, smooth booking steps, animated price total and confirmation tick, subtle hover and tap feedback.
- Respect prefers-reduced-motion, animate mainly transform and opacity, simplify on mobile, keep content visible if animation fails.

STEP 4: PAGES
- Home: hero, booking bar (check-in, check-out, adults, children, rooms), rooms, scroll story, experiences, dining, offers, location, reviews, FAQ
- Rooms and rates, plus a page for each room
- Dining
- Packages: honeymoon, family, weekend from Delhi
- Weddings and events, with an enquiry form
- Gallery with lightbox
- Explore Nainital: Naini Lake, Naina Devi Temple, Mall Road, Snow View Point, Tiffin Top, best season, parking, how to reach (Kathgodam station about 35 km, Pantnagar airport about 70 km)
- About, with an owner’s welcome marked as sample text for him to edit
- Contact: map embed without an API key, enquiry form, call and WhatsApp buttons
- Cancellation, privacy and terms pages; custom 404
- Sticky Book now and WhatsApp buttons on mobile

STEP 5: BOOKING SYSTEM
- Flow: dates and guests → available rooms → meal plan and add-ons → guest details → simulated payment (choose UPI, card or pay at hotel) → confirmation with booking ID, printable receipt and WhatsApp share.
- Never ask for card numbers, UPI PINs or ID numbers.
- Rules: no past dates; check-out after check-in; enforce room capacity; one optional extra bed per room (₹1,000 a night, adds one guest); availability falls after booking and returns after cancellation; no overbooking; double clicks, refresh or Back must never duplicate a booking.
- Price breakdown: nightly rate, Friday and Saturday surcharge (+15%), peak surcharge (+25%, 15 April to 30 June and 24 December to 2 January), coupon DIRECT10 (10% off room charges), meals and add-ons.
- GST on each room-night: 5% if the room charge after discount (including extra bed) is ₹7,500 or less, 18% if above. Show it as a separate line. Label taxes on meals and add-ons as payable at the hotel.
- Manage booking: find it by booking ID and phone, then cancel (free until 7 days before check-in, otherwise one night’s charge).
- Owner dashboard at /admin with the demo login shown on screen: today’s arrivals and departures, all bookings, occupancy calendar, revenue summary, change rates, block dates.
- Store demo data in localStorage through one data module, so a real database and Razorpay can replace it later. Add a few sample bookings so the dashboard is not empty.

SAMPLE DATA (keep it all in one config file)
- Address: Mallital, Nainital, Uttarakhand 263001 (sample)
- Phone and WhatsApp: +91 00000 00000; email: reservations@example.com
- Check-in 1 pm, check-out 11 am, photo ID required at check-in
- Rooms (rate per night, capacity, number of rooms):
  Deluxe Mountain View: ₹3,500, 2 adults, 8 rooms
  Premium Lake View: ₹5,200, 2 adults + 1 child, 6 rooms
  Family Suite: ₹6,900, 4 guests, 4 rooms
  Royal Lake Suite: ₹9,500, 2 adults + 1 child, 2 rooms
- Meals per person per night: breakfast ₹350, breakfast and dinner ₹900
- Add-ons: Kathgodam pickup ₹1,800, boating ₹500, sightseeing taxi ₹2,500, candlelight dinner ₹2,000, bonfire ₹1,200
- Reviews: four, each visibly labelled Sample. Invent no awards or star ratings.
- Images: generate them or use free-licence photos saved locally, in one consistent style, with a note that they are representative.

TECH AND SEO
- Next.js App Router, TypeScript and Tailwind CSS, latest stable versions. No paid services or API keys. Ready to deploy.
- Server-rendered or static pages; unique title, description, canonical and Open Graph tags; one H1 per page; semantic HTML; alt text; clean URLs.
- JSON-LD for Hotel, HotelRoom, FAQPage and BreadcrumbList. No review or rating markup.
- sitemap.xml and robots.txt.
- Use these phrases naturally: hotel in Nainital, lake view resort in Nainital, family hotel in Nainital, honeymoon stay in Nainital.
- A DEMO_MODE switch, on by default, adds noindex and a small “Demo with sample data” label. Turning it off removes both.

STEP 6: YOU ARE DONE ONLY WHEN
1. The production build, lint and type check pass without errors.
2. In the browser at 360, 768 and 1440 px there is no sideways scroll, overlap or console error, and every link and button works.
3. You have made a booking from start to finish, found it in /admin and cancelled it.
4. You have tried invalid dates, too many guests, double clicking and refreshing mid-booking.
5. GST is correct for one room-night at or below ₹7,500 and one above.
6. You have run mobile Lighthouse, aiming for 90+ in performance, accessibility, best practices and SEO (test SEO with DEMO_MODE off, then turn it on again). Report the real scores.
Finish with screenshots, the run command, a list of sample details to replace and anything not completed.
```
