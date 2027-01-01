# Camera shake

The camera script continues from wherever the camera was last. An offset that stays in adds up: a 4 second shake moved the camera half a stud and 2 degrees for good (tested in Studio 0.751, 2027-01-01). So remove the last offset before the camera updates, and add the new one after:

```lua
local last: CFrame? = nil

local function removeOffset()
	if last then
		camera.CFrame *= last:Inverse()
		last = nil
	end
end

RunService:BindToRenderStep("ShakeRemove", Enum.RenderPriority.Camera.Value - 1, removeOffset)
RunService:BindToRenderStep("ShakeAdd", Enum.RenderPriority.Camera.Value + 1, function()
	local offset = nextOffset()
	camera.CFrame *= offset
	last = offset
end)
```

**When the shake ends**, unbind both and call `removeOffset()` once more. Leaving that out left the camera 0.15 studs off. With it, the camera returned exactly, also after 20 seconds and while walking.

- Start at the marker, for the player who used the ability only.
- Keep it under 0.4 s, fade it out, and use rotation before movement.
- A second shake during the first replaces it. Two sets of bindings would fight.
- Use smooth noise, not a new random value every frame.

## Reduced motion

Read `GuiService.ReducedMotionEnabled` at each use, and turn the shake down or off when it is true. Keep the dust, the ring and the damage feedback, so the player still sees what happened.

## Check

Compare the camera relative to the character before and after. Include a run with no shake as a control.
