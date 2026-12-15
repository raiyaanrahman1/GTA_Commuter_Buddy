# Landing Page Requirements
I want to create a landing page for my app. Here are the first draft of my requirements:

## General Requirements across Pages
- I want it to be modern-looking with sleek animations and clean, modular code.
- Make sure all backgrounds, card elements, text, etc. are adaptable to light/dark mode to be easily legible
- The website should be desktop and mobile friendly

## Pages
### Overview (Home Page)
#### Sections:

##### Hero section
- Main tagline and app description - approved by me before any coding
- Interactable map component
  - The interactable component should start in demo mode. Change demo mode from a boolean constant to a prop that is passed into the MapDisplay component
  - There should be a full screen option that takes you to the map page. The same state variables should persist when you click on full screen so that the same geo route is still displayed. I’m not sure whether to keep these strictly as react state or move them as url parameters or local storage.
  - The route polyline animations on the interactable component should only start playing once 75% of the component is visible by the user.
- “Try It Out” Button which takes you to the Navigator page, and a “View GitHub” button which takes you to the GitHub repository, similar to the GitHub button in the Navbar element below.

##### The Problem
- A description of the problem I’m trying to solve - contents approved by me before any coding. Refer to the README.md for details

##### How it Works (simplified)
- A simplified, brief description of how the navigator works. Should be understandable by non-technical users. Contents approved by me before any coding

##### Features
These should only be features impacting users, not technical features. DO NOT make up any features. If you would like to include a certain number of features, and can’t find enough in the Readme file, ask me. Contents approved by me before any coding

#### Table of Contents Element
- The Home Page on desktop should include a sticky, non-intrusive Table of Contents element on the right rail that doesn’t take up too much space, but allows users to jump to different sections on the home page. The name of the current section should be highlighted in one colour, and a different colour should be used on hover. The section labels should always be visible, not just on hover. However, the Table of Contents should not obscure or be overlaid on top of contents on the page. Describe how you would implement an equivalent for mobile web

#### Home Page General Requirements
- The Home page should be easy to understand and accessible to non-technical users. Avoid using technical jargon. The Feature section should only include user-facing features. You can highlight engineering features in the “Under The Hood” page.

### Navigator
The actual mapping app. Should I start the navigator in Demo Mode if they click it from the Navbar or button under the interactable component?

### Under the Hood
#### Technical Flow section
This section should explain the flow of the routing engine in technical detail. The images which are used in the README file should also be used to explain step-by-step how the application works. Use the explanation from the Readme file as an example. Make sure it’s clear that the images are under-the-hood visualizations and not actual UI. Contents approved by me before any coding

#### Engineering Features
Any technical engineering features we want to highlight. Contents approved by me before any coding.

## Components
### Navbar:
- For desktop:
  - Left: Logo (make sure it includes the project name, “GTA CommuterBuddy” and a map/navigation icon)
  - Center: Links to the three pages described above
  - Right: Light/dark mode toggle (default dark mode), GitHub icon that links to the project Github page: https://github.com/raiyaanrahman1/GTA_Commuter_Buddy 
  - The currently active page should be highlighted on the Navbar
- For Mobile:
  -  Suggest how you would implement a responsive Navbar for mobile web.

