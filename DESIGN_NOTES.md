# Design notes

## References reviewed before design

- Apple Books puts the title, author, cover and price together. Use the same information order for book pages and use the verified U.S. price beside the Apple Books action. [Apple Books product page](https://books.apple.com/us/book/self-help/id730479460)
- Penguin Random House lets readers enter its wellness catalog through familiar goals such as relaxing, relating and growing. Use plain-language problem filters beside series and title search. [Penguin Random House wellness collection](https://www.penguinrandomhouse.com/cc/wellness/)
- James Clear places the book's purpose and bookseller links near the title. Keep the first action and the official publisher description easy to find. [Atomic Habits author page](https://jamesclear.com/atomic-habits)
- Resn's VanMoof showcase reveals a product as an image before it invites visitors to explore in real-time 3D. The full library should be visible immediately, with a separate control for stepping into it. [Awwwards case study](https://assets.awwwards.com/awards/gallery/2020/10/resn-vanmoof.pdf#page=8)
- Bruno Simon publishes distinct mouse, keyboard and touch controls. Give the book wall on-screen shelf selection and camera controls, and provide a standard book list alongside the scene. [Bruno Simon portfolio](https://bruno-simon.com/)

## Direction

The landing page opens like an editorial book jacket. A warm paper backdrop, solid serif headline, ink-dark text and a violet catalog button lead into an indigo library with illuminated shelf rails and series-colored spines. The room holds 12 visibly labeled bays, each with 53 titles in series order. The static render and the interactive room use the same catalog and spine art.

The homepage will give readers a direct catalog entry, a small set of problem-led entry points and verified ebook pricing. The catalog should render a useful result page even with JavaScript disabled. Interactive shelves may load after the visitor opens 3D. Reduced-motion, resource-constrained and WebGL-incompatible sessions will have the full-wall artwork and regular links.

The book page follows a simple sequence from cover and title to the verified purchase action, official description, series navigation and editions. Large type, consistent focus styles, a stable image aspect ratio and pre-sized cover sources take precedence over motion.

The audit starts from discovery commit `747a439c43565ae0379cf6e8e794e2b30c228863`. The stopped polish run's five mobile Lighthouse reports are the branch baseline. Final metadata, the discovery edition audit and verified public listing results establish the catalog and retail facts.
