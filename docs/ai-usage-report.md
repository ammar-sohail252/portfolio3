# AI Usage Report

## Tools Used and Use Cases

### ChatGPT / Codex

Used for:

- planning the Assignment 3 feature set around the actual existing portfolio
- designing a GitHub API integration that fits a portfolio better than unrelated APIs like quotes
- refactoring the JavaScript into a shared state model
- improving the project explorer logic and contact-form validation flow
- identifying simple performance improvements such as removing Font Awesome and reducing repeated listeners
- drafting and revising README and technical documentation content

## Benefits and Challenges

### Benefits

- helped convert broad assignment requirements into a concrete feature set that still makes sense for a portfolio
- accelerated JavaScript refactoring for state, rendering, and conditional validation
- suggested cleanup opportunities that improved performance without adding complexity
- made documentation faster to write and organize

### Challenges

- some AI suggestions were too broad for a small static portfolio and had to be simplified
- a few ideas needed manual adjustment to fit the existing design and avoid overbuilding
- browser automation was not fully available in the environment, so verification still required human review and local browser testing

## Learning Outcomes

- learned how to normalize external API data into the same structure as local application data
- improved understanding of state persistence by storing related UI preferences inside one object
- practiced conditional validation where form rules change based on user choices
- learned how small dependency and event-handling changes can improve frontend performance

## Responsible Use and Modifications

- all AI-generated or AI-assisted suggestions were reviewed before being kept
- the final implementation was adapted to the real repo structure instead of copied blindly
- feature choices were narrowed to portfolio-relevant additions only
- validation logic, state shape, and rendered UI were adjusted manually to match the assignment and maintain originality
- documentation is transparent about where AI helped and where manual review is still required
