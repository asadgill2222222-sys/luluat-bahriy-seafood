# Luluat Bahriy Seafood Restaurant | Section register

## Art direction

Limestone and coral stone carry the light of the market lanes into the dining room. Brass follows the rim of a plate and the fan above a carved door. The curl of the lettering, the net, the pearl on the menu control and the pearls beneath the food photographs refer to the sea. The dishes are the first links after the house story.

## Shared layout

The [brand guide](BRAND.md) records the type, colours and contrast ratios. The shell mark and menu sit on the upper edge of each opening photograph. The main directory links to all twelve pages. The floating WhatsApp link becomes available when the opening section leaves the screen.

Each dish page pairs the preparation sequence with three notes and five questions. Portraits appear before their captions on phones. On wider screens the photographs alternate sides. The style gallery opens the selected photograph in a viewer with a caption, forward and back controls and keyboard navigation.

Each closing invitation leads into the [Footer with Big Wordmark by @vilqor](https://21st.dev/@vilqor/components/wordmark-footer). Its three columns fold into expandable lists on phones. The [missing page](404.html) keeps the header, closing invitation and footer and adds a directory on limestone.

## Restaurant details

- Guests can ask the restaurant about grilled fish, shrimp, seafood soup or seafood tagen. The restaurant confirms preparation, availability and delivery details directly.
- The full address appears on [Contact](contact.html). The short form is The Old Market, Ras Al Khaimah. The Arabic name مطعم لؤلؤة بحري appears on Contact and in every footer, with right-to-left shaping in Noto Naskh Arabic.
- [WhatsApp](https://wa.me/971543747097) and [calls](tel:+971543747097) use 054 374 7097. The owner still needs to confirm WhatsApp. Only Contact adds [050 300 9875](tel:+971503009875) and [07 236 7763](tel:+97172367763). [Instagram](https://www.instagram.com/luluatbahriy/) appears on Contact and in the footer.
- The closing section shows “4.8 on Google” once beside the [reviews link](https://www.google.com/maps/search/?api=1&query=Luluat%20Bahriy%20Seafood%20Restaurant%20Old%20Market%20Ras%20Al%20Khaimah). Directions use the same map search. Guests confirm opening times with the restaurant.

## Sections by page

| Page | Sections after the opening photograph | Closing invitation |
| --- | --- | --- |
| [Home](index.html) | The sea pearl / On the menu / From here to your door / The Old Market / Style inspiration | A table here or dinner at home? |
| [Menu](menu.html) | Choose a dish / Where will you eat? | What would you like to try? |
| [Grilled fish](menu/grilled-fish.html) | The edge of the grill / What to expect / From ice to heat / Reading the grill marks / Who it’s for / About the fish | Ask about grilled fish |
| [Shrimp](menu/shrimp.html) | A turn in the pan / What to expect / Shrimp over a flame / Inside the curl / Who it’s for / Asking for shrimp | Shrimp for the table? |
| [Seafood soup](menu/seafood-soup.html) | Start with the broth / What to expect / From pot to spoon / A closer look at broth / Who it’s for / Before the first spoonful | Start with a bowl of soup |
| [Seafood tagen](menu/seafood-tagen.html) | Under the lid / What to expect / The warmth of clay / Inside a tagen / Who it’s for / Questions about tagen | Ask about the tagen |
| [The Old Market](old-market.html) | Beside the fish market / Around the platter / What will you share? | Join us in the Old Market |
| [Delivery](delivery.html) | Delivery in eight steps / Ordering for home? | Where shall we bring dinner? |
| [Style inspiration](style-inspiration.html) | Colours of the coast / Pearls, brass and the table after lunch | Meet us by the fish market |
| [About](about.html) | A pearl in the name / What brings us together / Beyond the market | Come to the table |
| [FAQ & ordering](faq.html) | How to order / At the table and at home | What else can we tell you? |
| [Contact](contact.html) | Luluat Bahriy Seafood Restaurant / Next to Antiquities & Museums | Talk to the restaurant |

## Image map

The 32 approved photographs illustrate the dishes and the setting. Home switches to the wide view at a viewport aspect ratio of 6:5. The [sharing preview](images/whatsapp-preview.jpg) uses that view. On taller phones, the edge of the table continues behind the name. Menu, Delivery and the dish pages extend the edges of the photograph behind the fades to keep the entire dish in view. [site.css](site.css) sets the crop for each photograph.

| Page | Hero | Body images in reading order | Closing |
|---|---|---|---|
| [Home](index.html) | hero-mobile / hero-wide | pearl-detail, svc-grilled-fish, svc-shrimp, svc-soup, tagen-detail, step-message, old-market, detail-1, gallery-1 | closing |
| [Menu](menu.html) | menu-table | svc-grilled-fish, svc-shrimp, svc-soup, tagen-detail | closing |
| [Grilled fish](menu/grilled-fish.html) | svc-grilled-fish | step-fish-select, step-grill, fish-detail, step-serve | closing |
| [Shrimp](menu/shrimp.html) | svc-shrimp | step-shrimp-pan, shrimp-detail, net-detail | closing |
| [Seafood soup](menu/seafood-soup.html) | svc-soup | step-soup, menu-table, soup-detail | closing |
| [Seafood tagen](menu/seafood-tagen.html) | tagen-detail | step-tagen-oven, svc-tagen, menu-table | closing |
| [The Old Market](old-market.html) | old-market | about-door, net-detail, dining-guests, step-serve | closing |
| [Delivery](delivery.html) | delivery-bag | step-message, about-door, menu-table, step-fish-select, step-shrimp-pan, step-soup, step-tagen-oven, step-deliver | closing |
| [Style inspiration](style-inspiration.html) | gallery-1 | pearl-detail, detail-1, detail-2, gallery-2 | closing |
| [About](about.html) | about-house | pearl-detail, net-detail | closing |
| [FAQ & ordering](faq.html) | courtyard-lamp | Text and contact links | closing |
| [Contact](contact.html) | closing | Text and contact links | courtyard-lamp |

## Photography

The cover photographs show the requested plates and spaces with no people. The close-ups and still lifes have no figures. Kitchen and delivery pictures show hands at work. Diners appear together at the table on The Old Market. The gallery has no faces or lettering.

The grilled fish sequence follows the tray of ice, grill basket, striped skin and platter. Shrimp moves from flame to sauce to a plate beside the net. The soup sequence shows a ladle, the bowl on the table and the spoon. The tagen sequence shows the oven, the open pot and the lid on the table. The overhead menu photograph includes both the bowl and the clay pot. Delivery shows a choice of dishes between the message and the handover at the door.

The Seafood tagen opening and menu portraits use `tagen-detail`. Its second step uses a 656 × 820 crop of `svc-tagen`. Contact opens with the evening table and closes with the lanterns.

## Photograph inventory

| Image | Ratio | Largest WebP | Description |
|---|---|---|---|
| hero-mobile | 9:16 | 720 × 1280 | Grilled fish on a brass platter with a teal bowl and a clay pot under a sunlit stone arch. |
| hero-wide | 16:9 | 1280 × 720 | A courtyard table set with seafood, facing carved teal doors in the shade of a palm. |
| svc-grilled-fish | 4:5 | 864 × 1080 | Whole grilled fish with dark stripes across the skin on a long teal platter. |
| svc-shrimp | 4:5 | 864 × 1080 | Steam rising from shrimp in a shallow brass pan beside a stack of bowls. |
| svc-soup | 4:5 | 864 × 1080 | A spoon resting in a teal bowl of seafood soup with a golden broth. |
| svc-tagen | 4:5 | 656 × 820 | Shrimp and a golden crust at the surface of a seafood tagen in a clay dish. |
| menu-table | 4:5 | 864 × 1080 | View from above of grilled fish, shrimp, seafood soup and a clay pot with its lid tipped back. |
| old-market | 4:5 | 864 × 1080 | A platter of grilled fish at the edge of a shaded lane with a wooden bench. |
| delivery-bag | 4:5 | 864 × 1080 | A plain carrying bag and a box beside a plate of shrimp on a wooden bench. |
| step-message | 4:5 | 864 × 1080 | Hands holding a phone over a woven mat beside a glass. |
| step-fish-select | 4:5 | 864 × 1080 | A cook in a teal apron lifting a silver fish from a tray of ice. |
| step-grill | 4:5 | 864 × 1080 | A whole fish in a wire basket held over glowing coals. |
| step-shrimp-pan | 4:5 | 864 × 1080 | A wooden spoon turning shrimp over a blue flame. |
| step-soup | 4:5 | 864 × 1080 | A ladle pouring seafood soup from a large pot into a teal bowl. |
| step-tagen-oven | 4:5 | 864 × 1080 | A cook wearing thick mitts lifting a clay dish above a glowing oven. |
| step-serve | 4:5 | 864 × 1080 | Hands setting a long white platter of grilled fish down on a table. |
| step-deliver | 4:5 | 864 × 1080 | A plain box passing from one pair of hands to another by a carved door. |
| fish-detail | 4:5 | 864 × 1080 | Close view of the browned skin of a grilled fish with herbs and lemon. |
| shrimp-detail | 4:5 | 864 × 1080 | Shrimp in red sauce in a shallow pan with brass handles. |
| soup-detail | 4:5 | 864 × 1080 | A brass spoon lifting shrimp and broth above a bowl of seafood soup. |
| tagen-detail | 4:5 | 864 × 1080 | Steam curling from a clay pot of seafood tagen topped with shrimp. |
| pearl-detail | 4:5 | 864 × 1080 | Pearls spilling from an open shell onto teal cloth beside a brass bowl. |
| net-detail | 4:5 | 864 × 1080 | Shrimp on a plate beside a fishing net, coiled rope and a woven basket. |
| detail-1 | 1:1 | 1024 × 1024 | A brass pot, four small cups and lemons on a square teal tray. |
| detail-2 | 1:1 | 1024 × 1024 | A palm fan hanging beside a studded door above a plate of grilled fish and shrimp. |
| about-house | 4:5 | 864 × 1080 | An empty room with low wooden tables, stone walls and a woven ceiling. |
| about-door | 4:5 | 864 × 1080 | A dark teal door with brass studs behind a plate of grilled fish. |
| gallery-1 | 4:5 | 864 × 1080 | Wooden boats on still water seen past a table set in the shade. |
| gallery-2 | 4:5 | 864 × 1080 | Lemon halves and fish bones on plates beside teal bowls and tea glasses. |
| dining-guests | 4:5 | 864 × 1080 | Diners reaching across a round table to share a large platter of seafood. |
| courtyard-lamp | 4:5 | 864 × 1080 | Lanterns hanging on a courtyard wall behind a table set with teal dishes. |
| closing | 4:5 | 864 × 1080 | A glowing lantern, a carved door and an empty bench beyond a seafood table at dusk. |
