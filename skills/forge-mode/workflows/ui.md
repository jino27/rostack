# UI workflow

Load the `studstax:game-craft` skill and read `ui.md`.

1. **Brief.** What the player decides on this screen, when it appears, the devices, and the state it shows with its owner. List all states: loading, empty, full, error, not enough money, success.
2. **Sketch** the layout in text or a simple picture for phone and desktop. Settle the order of importance before the style.
3. **Plain version** with real data, in gray. All states, all inputs.
   *Done when* every state can be reached and every button works.
4. **Style.** Reuse the game's colors, fonts, corners and icons. If there are none, define them in one shared module first.
5. **Motion and sound.** Short and eased. Reduced Motion on.
6. **Check** at four screen sizes, with touch, gamepad and mouse, long text, the largest text size, and grayscale.
7. **Cheating.** Press fast, press twice, and send the request without the interface. The server must hold.

Update the interface when a value changes, not every frame. Disconnect everything when it closes.

The user judges the style: `PENDING_HUMAN`.
