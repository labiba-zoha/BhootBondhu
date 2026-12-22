# BhootBondhu • Lantern City

**BhootBondhu** is an immersive fantasy role-playing game inspired by Bangladeshi folklore, ghost stories, and supernatural mythology. Players enter a mysterious ghost kingdom where they can explore enchanting locations, collect and raise adorable spirit companions, decorate their homes, interact with supernatural characters, and unlock new realms. Featuring story-driven quests, murder mysteries, supernatural investigations, ghost weddings, and exciting side missions, BhootBondhu combines adventure, exploration, pet simulation, and storytelling in a cute yet mysterious supernatural world.

## Lantern City expansion

Your original nine regions remain accessible. Tap Realms beside Map.

- Places shows eight additional tile puzzles. Rescue Mechho Bhoot at Shapla Pond to open Banyan Hollow. Each portal displays its own requirement. Collect the tokens on your side, activate the centre gate ability, then find the remaining token and visit the landmark. With no matching ghost, borrow the ability after two tokens. Replay to change your ending. The first completion pays 60 coins. Puzzle steps reset on exit.
- Forms lets you play as any rescued spirit. Return to human here. The six story ghosts have individual bonuses. Wandering spirits have a speed boost. Follow me sets a companion separately. A ghost cannot follow itself.
- Open Kingdom from the village, or enter Lantern City immediately after choosing your character. Walk with WASD, arrows or a tap. The gold dots are objectives. E or Space interacts nearby. Use Map for guided walking.
- Jobs opens eight separate stories with independent progress. Visit marked characters and inspect the scenery, then record each discovery. The Casebook lets you review dialogue or walk to the next lead. City pauses a story. Reopen its job to resume from the entrance. Completing a story returns you to the capital and pays coins, including on replay.
- Choose Ghost parent and finish A cradle in the rain to adopt Piku. Home walks to Moon Cottage. Drag food to Piku, catch the ball, scrub and rock the baby. Each four activities advance one day. After three days Piku reaches Little explorer. Take Piku outside and choose Show Piku when talking to neighbours.
- City.jsx handles dialogue and care. town.js renders each map. stories.js defines the NPCs, clues, activities and prerequisites. Your existing spirit form carries over. Piku stays home during work.
- Petni has five interactive memories at 10, 25, 50, 75 and 100 bond. Rescue her at the Old Courtyard and pet her in the Spirit book. Play the memories in order. Her final story choice stays saved.
- Infinity House cycles six horror dilemmas before each maze. The protective choice gives one extra ward.
- A new game resets your local progress. Use Continue with an earlier save. Keep old offline copies backed up. Server users should update both halves of the project.

The expansion uses src/lore.js for gates, story content and puzzles, src/Realms.jsx for the interface, and src/sugar.css for layout. Run node check.mjs inside frontend to test the portals and maze generator.

## Explore the world

Tap the ground, use WASD or press the arrow keys. The white dot on the minimap shows your position. Use Map to track a destination or wandering spirit and follow the distance marker. Enter a region once to unlock fast travel. Use Space, E or the gold action button near a landmark. In Spooky mode press Light before crossing a roaming shadow. Cozy mode removes outdoor shadows and doubles timed challenges.

- Start at Firefly Camp. Go west to Shapla Pond for fishing or north to Infinity House.
- Free the six story ghosts in any order. Read their memories and decorate their rooms through the Spirit book. Visit Moon Gate in the south to restore the moon. Exploration stays open after the ending.
- Rescue three smaller spirits per region by memorizing their seals. All 33 spirits now appear in the same Spirit book. Every rescued spirit has a room, a memory, a bond level and a companion option.
- Collect 5 coins per pickup, 15 per wandering rescue and 40 per story rescue. Use Camp to upgrade boots, lantern wards or a tent for bonus rewards. Menu lets you warp home.
- Infinity House generates a maze per floor. Move one tile at a time. Take every diamond and reach the ring. The red eye chases you. Select Collect and continue to bank the reward and unlock the next floor. After a defeat you can retry without the shadow for a smaller reward. Leaving a floor early discards its unfinished progress.

Older saves are imported when accessible on the same origin. Use the original file location and browser for offline saves. Keep a backup of the old HTML before replacing it. The game saves at events like discoveries, pickups, menu visits and upgrades. It does not save individual steps in a maze.

## Run the source

Install Node.js 22, JDK 17 or 21 and Maven 3.9. From the extracted BhootBondhu folder, use two terminals.

### Spring Boot
```sh
cd backend
mvn spring-boot:run
```

### React
```sh
cd frontend
npm ci
npm run dev
```
Open http://localhost:5173 in a browser. Vite proxies /api to port 8080. In Menu, generate a backup code and keep it to load that checkpoint later on the same server. Each code represents one snapshot.

P
