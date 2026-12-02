# Project: SunSeat – Smart Bus Sunlight & Seat Recommendation Website

## 1. Project Overview

Build a modern, visually appealing, responsive website called **SunSeat**.

SunSeat helps bus passengers identify which side of a bus and which individual seats are likely to receive less direct sunlight during their journey.

The main problem this project solves is that passengers travelling long distances often struggle to choose a comfortable window seat. Depending on the direction of travel and time of day, sunlight can enter through one side of the bus and make the journey uncomfortable.

SunSeat analyzes the passenger's journey, travel date, departure time, route direction and solar position to recommend the most comfortable side of the bus.

The website should focus on accuracy, usability, interactive visualization and an excellent user experience.

## 2. Technology Stack

Build the project using:

- React
- TypeScript
- Vite
- Tailwind CSS
- Three.js
- React Three Fiber
- Drei
- Blender-created 3D bus model (GLB/GLTF)
- Leaflet and OpenStreetMap for maps
- SunCalc or an equivalent solar-position calculation library
- A suitable routing and geocoding service
- Vercel for hosting and deployment

Prefer client-side calculations where practical. Use Vercel Functions for operations that require secure server-side API access.

## 3. First-Time Welcome Page

When users visit the website, the first thing they should see is a beautiful introduction explaining what SunSeat does.

Do not immediately display the journey form.

The welcome page should include:

- SunSeat branding and logo.
- A visually appealing hero section.
- A realistic bus or travel-related visual.
- A clear headline: "Enjoy the journey. Not the sunlight."
- A short explanation of how SunSeat works.
- A prominent "Start Your Journey" button.
- A simple explanation of the sunlight prediction feature.
- A preview of the interactive 3D bus seating experience.

The design should immediately communicate the website's purpose.

When users click "Start Your Journey", navigate to the journey input experience.

## 4. Journey Input Page

Create a dedicated journey input page with a clean, intuitive interface.

### A. Starting Location (From)

Allow users to specify their starting location using three methods:

**Method 1: Current Location**
- Use the browser Geolocation API.
- Request permission from the user.
- Automatically identify their current coordinates.
- Convert coordinates into a readable location using reverse geocoding.

**Method 2: Choose on Map**
- Display an interactive map.
- Allow users to move around the map.
- Allow users to click or drop a pin to select their starting location.
- Show the selected location.
- Allow users to confirm the selection.

**Method 3: Manual Search**
- Provide a search input.
- Allow users to type locations naturally in English.
- Support city names, bus stands, landmarks and addresses.
- Display location suggestions using autocomplete.
- Allow users to select the correct result.

### B. Destination Location (To)

Allow users to specify their destination using:

**Method 1: Choose on Map**
- Open an interactive map.
- Allow users to select their destination by clicking or dropping a pin.
- Show the selected destination.

**Method 2: Manual Search**
- Allow users to type a destination in English.
- Display autocomplete suggestions.
- Allow users to select their destination.

Do not require the user to provide their current location for the destination.

### C. Travel Date and Time

Collect:

- Departure date.
- Departure time.
- Expected arrival time (optional).

If the user does not know the expected arrival time, estimate it using the calculated route duration.

Validate all inputs before processing.

## 5. Journey Analysis Engine

This is the most important functionality of SunSeat.

After the user submits the journey details, analyze the entire journey.

The analysis should include:

1. Retrieve the route geometry between the starting point and destination.
2. Divide the route into multiple geographical segments.
3. Determine the direction of travel at each segment.
4. Calculate the sun's azimuth and elevation for the selected date and time.
5. Determine the direction from which sunlight reaches the bus.
6. Estimate sunlight exposure on the left and right sides of the bus.
7. Repeat calculations throughout the estimated journey duration.
8. Identify which side receives less direct sunlight overall.
9. Identify changes in sunlight exposure during the journey.
10. Generate seat-level recommendations based on the bus layout and window positions.

Do not simply compare the starting and ending locations. The bus direction can change several times along the route.

Use proper geographical calculations rather than hardcoded recommendations.

Account for local time zones, especially Indian Standard Time (IST).

Distinguish direct sunlight exposure from cloud cover. Weather information can optionally improve the prediction, but solar geometry should remain the foundation of the calculation.

Clearly communicate that predictions are estimates and depend on route accuracy, actual bus movement, window orientation, shade and weather conditions.

## 6. Processing Screen

After the user submits the journey, show a visually attractive analysis screen.

Display progress through stages:

- Finding your route.
- Analyzing the sun's position.
- Calculating left and right sunlight exposure.
- Generating seat recommendations.
- Preparing the 3D bus visualization.

Avoid fake progress or artificial waiting. Show actual processing states and useful explanations.

## 7. Results Page

After analysis, display a comprehensive journey result.

Include:

### A. Overall Recommendation
- Best recommended side: Left or Right.
- Estimated sunlight exposure comparison.
- Explanation of why that side is recommended.
- Confidence or uncertainty indicator.

### B. Journey Map
- Show the complete route.
- Mark the starting point and destination.
- Display route direction.
- Allow users to explore different stages of the journey.

### C. Sunlight Timeline
Divide the journey into time intervals.

For each interval, display:
- Estimated journey time.
- Approximate location along the route.
- Bus direction.
- Left-side sunlight exposure.
- Right-side sunlight exposure.
- Recommended side for that interval.

### D. Interactive 3D Bus Seating Model

This should be one of SunSeat's signature features.

Create a realistic 3D cutaway representation of an intercity passenger bus.

The roof should be removed or transparent enough to make the seating arrangement clearly visible.

The 3D model should include:
- Bus body and interior.
- Passenger seats.
- Windows.
- Aisle.
- Front and rear orientation.
- Left and right seating arrangements.

Users should be able to:
- Rotate the bus.
- Zoom in and out.
- Move the camera.
- Inspect individual seats.
- Click individual seats.
- View recommended seats.
- Understand which side receives more sunlight.

Use different visual indicators:

- Green: Recommended seats with lower estimated sunlight exposure.
- Yellow: Moderate sunlight exposure.
- Red or orange: Higher sunlight exposure.
- Grey: Unavailable or unclassified seats.

When users select a seat, display its estimated sunlight exposure throughout the journey.

Use React Three Fiber, Three.js and Drei for the interactive 3D experience.

Create the bus model in Blender and export it as GLB/GLTF.

Make sure the 3D model works smoothly on mobile devices as well as desktop computers.

Do not make the 3D model merely decorative. Its seat highlighting must be connected to the actual sunlight analysis results.

## 8. User Interface and Design

Create a premium, modern travel-tech interface.

Design requirements:

- Responsive and mobile-first.
- Clean typography.
- Excellent spacing and visual hierarchy.
- Smooth but restrained transitions.
- Interactive maps.
- Attractive 3D visualizations.
- Clear information presentation.
- Accessible color contrast.
- Loading, error and empty states.
- Light and dark theme support.

Avoid:
- Generic AI-generated website layouts.
- Excessive gradients.
- Unnecessary animations.
- Fake statistics and fake reviews.
- Unnecessary login requirements.
- Excessively complicated forms.

The website should feel like a polished real-world product.

## 9. Deployment and Performance

The website will be hosted on Vercel.

Requirements:

- Configure the project for Vercel deployment.
- Maintain a clean GitHub-ready project structure.
- Store API credentials in environment variables.
- Never expose secret API keys in frontend code.
- Optimize 3D model loading.
- Use lazy loading for heavy visual components.
- Optimize mobile performance.
- Handle API failures gracefully.
- Add appropriate caching and API usage limits.
- Ensure the application works correctly after refreshing nested routes.

## 10. Development Approach

Develop the project in clear phases.

**Phase 1:** Project setup, branding and welcome page.

**Phase 2:** Journey input page with GPS, manual search and map selection.

**Phase 3:** Route retrieval and solar-position calculation engine.

**Phase 4:** Sunlight exposure analysis and recommendation algorithm.

**Phase 5:** Interactive 3D bus model and individual seat selection.

**Phase 6:** Results dashboard, sunlight timeline and route visualization.

**Phase 7:** Responsive optimization, testing and Vercel deployment.

Do not build fake functionality just to make the interface look complete.

All important buttons and interactions must work.

Do not hardcode sunlight recommendations. Implement the actual calculation logic and connect the results to the user interface.

## Final Objective

Build SunSeat as a fully functional, visually impressive and technically reliable website that solves a genuine problem for bus passengers.

The complete user journey should be:

Welcome Page → Start Your Journey → Select Starting Location → Select Destination → Enter Travel Date and Time → Analyze Journey → View Sunlight Recommendations → Explore Interactive 3D Bus → Choose the Most Comfortable Seat.

The primary goal is to help passengers avoid uncomfortable direct sunlight during long-distance bus journeys by making informed seating decisions before travelling.


//suggestion


SunSeat – Feature Suggestions and Spec Improvements
SunSeat has a clear spec and a real problem to solve. The core idea is solid, so these suggestions build on it. They are grouped by how much they add versus how hard they are, with a few gaps in the spec itself flagged first.
Gaps worth fixing first
These are not new features. They are things the spec implies but doesn't cover, and they affect whether the recommendation is trustworthy.
• Window seat vs. aisle seat logic. The 3D model colors every seat, but an aisle seat gets much less direct sun than a window seat on the same side. The seat-level score should weight window, middle and aisle positions differently.
• Seat shading from the bus itself. Roof overhang, window tint and curtains reduce exposure. Even a simple "curtain available" toggle or a tint factor makes seat scores more realistic.
• Seat layout variety. Real buses differ: 2+2, 2+1 sleeper, 2+3 ordinary, semi-sleeper, double-decker. If you only model one layout, state it clearly, and ideally let users pick the bus type.
• Sleeper berths. In India especially, sleeper buses have upper and lower berths, which changes exposure (the lower berth is often more shaded).
• Sunrise/sunset edge cases. When elevation is below the horizon, exposure should be zero. Night journeys should say "no sunlight concern" instead of showing a meaningless result.
• Low sun angle effects. At sunrise and sunset the sun is low and shines deep into the bus, while at midday it is high and mostly blocked by the roof. The elevation angle should affect how far light penetrates, not just which side it hits.
High-value features
1.  "Pick my seat" shareable result. Generate a link or image like "Best side: Right, seats 5A to 9A" that people can send to friends or family traveling together.
2.  Group booking mode. Let the user enter 2 to 6 travelers and get a recommended set of seats that keeps everyone comfortable and together.
3.  Booking platform cheat sheet. The app can't pull live seat maps from redBus or similar sites, but it can output a simple instruction like "Choose the right side, rows 4 to 8, window". That makes the result usable at the moment of booking.
4.  Weather-aware adjustment. Hourly cloud cover from a free forecast API could scale exposure down, with a clear separation between "geometry says sunny" and "forecast says cloudy".
5.  Preference mode. Some users want sun, for example in cold weather or hill routes. An "I want warmth" toggle that reverses the recommendation is cheap to build and a nice differentiator.
6.  Departure time optimizer. Show "if you leave 30 minutes later, the left side gets 40% less sun". That helps people who can still choose their bus.
7.  Multi-leg and stop-aware journeys. Many bus routes have stops or detours. Let users add a via point so the route follows the real path.
Nice-to-have polish
• Saved journeys and history using local storage, with no login needed, so frequent commuters can reuse routes.
• PWA support so it installs on a phone and works offline for saved results.
• Sun path animation. A scrubber that moves the sun across the sky while the bus travels along the map and the seat colors update live. It is visually striking and also builds trust in the calculation.
• Compass overlay on the 3D bus showing where the sun is at the selected moment.
• Multi-language support. Kannada, Hindi, Tamil, Telugu and others would make sense for an Indian audience.
• Accessibility mode with patterns or icons in addition to colors, since green/red alone fails for color-blind users.
• Downloadable PDF or image summary of the journey.
• Feedback button ("Was this accurate?") to collect real-world data for tuning the model, which is better than fake reviews.
Technical improvements to the spec
• Route simplification. Long routes return thousands of points. Segment by distance or time (every 5 to 10 minutes) instead of using raw geometry.
• Honest ETA handling. Bus speeds vary a lot, with stops and traffic. Consider letting users adjust the average speed or add a buffer, and show a confidence range.
• Routing service choice. Public OSRM and Nominatim servers have strict usage limits. For production, plan on OpenRouteService, Mapbox, or a self-hosted option, called through Vercel Functions as the spec says.
• Testing the engine. Write unit tests with known cases, such as a westbound morning trip, where the sun should be behind the bus, and a northbound trip around midday. This is the highest-risk part of the project.
• Model size budget. Set a target, such as under 3 to 5 MB for the GLB, with Draco compression and a low-poly fallback on mobile.
Suggested priorities
For a short list that makes SunSeat stand out and stays buildable: window/aisle weighting, bus type selection, weather adjustment, the sun-path scrubber, and a shareable result card. Together they make the recommendation more accurate and more fun to use, without adding much complexity.