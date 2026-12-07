# Design notes

## References reviewed before design

- Apple Books places the title, author, cover and price together. The redesign uses the same information order on book pages, with the verified U.S. price beside the retailer action. [Apple Books product page](https://books.apple.com/us/book/self-help/id730479460)
- Penguin Random House lets readers enter its wellness catalog through familiar goals such as relaxing, relating and growing. The catalog pairs plain-language problem filters with series and title search. [Penguin Random House wellness collection](https://www.penguinrandomhouse.com/cc/wellness/)
- James Clear puts the book's purpose and bookseller links near the title. The first action and the publisher's description stay close to the title. [Atomic Habits author page](https://jamesclear.com/atomic-habits)
- Resn's VanMoof showcase reveals the product visually before inviting visitors into real-time 3D. The entire library is visible first, with a separate control for entering the room. [Awwwards case study](https://assets.awwwards.com/awards/gallery/2020/10/resn-vanmoof.pdf#page=8)
- Bruno Simon publishes distinct mouse, keyboard and touch controls. The wall offers on-screen shelf selection, camera controls and a keyboard-operable title list. [Bruno Simon portfolio](https://bruno-simon.com/)

## Direction

The landing page opens like an editorial book jacket. Warm paper, bold Georgia, ink-dark text and one violet catalog button lead into an indigo library with illuminated rails and series-colored spines. The full-wall render and the interactive room use the same 636 books arranged in the same 12 series. Shelf labels are real text in the browsing controls.

The homepage gives readers a direct catalog entry, problem-led paths and verified ebook pricing. Catalog search uses normal links and form submission. The interactive room loads on demand after the poster, and the static wall and series links remain available on constrained devices.

The book page starts with the cover, title, author, official description and a verified retailer action when available. It follows with the remaining description, common questions, edition ISBNs and series navigation.

Discovery commit `747a439c43565ae0379cf6e8e794e2b30c228863` is the base. The stopped polish run's five Lighthouse reports are the comparison baseline. Final metadata, the edition audit and verified public listings establish catalog and retail facts.
