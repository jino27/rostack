# User interface

## Principles

1. **What does the player need right now?** Show that, hide the rest. Swap buttons with the situation, such as Pass with the ball and Tackle without it.
2. **Hierarchy.** One most important thing per screen, made clear by size, contrast and space. If everything shouts, nothing is heard.
3. **Show the state.** Every press gets an instant response. Health, cooldowns, loading and success are visible without asking.
4. **Recognize, not remember.** Show the control next to the thing it works on. Icons for common actions, with a label when the meaning is not obvious.
5. **Be consistent.** Same color, place, word and sound for the same meaning. Follow what Roblox players already know.
6. **Prevent mistakes.** Confirm only what is costly, such as spending Robux or deleting. Always offer a way back.
7. **Group by closeness.** Related items sit together; unrelated ones have space between them.
8. **Words are short.** Say the action: "Buy", not "Proceed". Say what went wrong and what to do.
9. **Motion explains.** Panels come from where they were opened. Ease, and keep it under about a quarter of a second. Never make the player wait for it.
10. **Style follows the game,** but the text stays plain.

## In Roblox

- **Most players are on phones.** Design for a small touch screen first, then widen. Keep the thumb areas and the middle of the screen clear.
- Size with `Scale`, and limit it with `UISizeConstraint`, `UITextSizeConstraint` and `UIAspectRatioConstraint`. Arrange with layout objects, not by hand.
- Keep interactive elements in the default `CoreUISafeInsets`, clear of notches and the top bar.
- Every action works with touch, gamepad and keyboard. Show the prompt for the device in use. A gamepad needs a visible selection and a sensible order.
- Follow the player's settings in `GuiService`: `PreferredTransparency`, `PreferredTextSize` and `ReducedMotionEnabled`. Text with `TextScaled` on ignores the text size setting.
- Any text a player typed must go through `TextService:FilterStringAsync` on the server before others see it. Roblox takes down games that skip this.
- The interface shows what the server says. Prices, currency and ownership are decided on the server.

## Check

- Shown for two seconds, a viewer can say what the screen is for and what to press.
- Nothing is cut off at phone portrait, phone landscape, tablet and 1080p.
- Text contrast is at least 4.5 to 1, or 3 to 1 for large text, over the brightest and darkest background it can have.
- Meaning survives in grayscale: shape or text as well as color.
- Long names, large numbers and empty lists still fit.
- Each button responds to touch, gamepad and mouse, and a double press does not buy twice.

## Sources

NN/g, [10 usability heuristics applied to video games](https://www.nngroup.com/articles/usability-heuristics-applied-video-games/); Xbox Accessibility Guidelines [101](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/101) and [102](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/102), the second in summary; Roblox, [UI and UX design](https://create.roblox.com/docs/production/game-design/ui-ux-design), [Adaptive design](https://create.roblox.com/docs/production/publishing/adaptive-design), [Accessibility](https://create.roblox.com/docs/production/publishing/accessibility), [Text filtering](https://create.roblox.com/docs/ui/text-filtering). The animation time is a house default.
