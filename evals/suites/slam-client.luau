-- Task C: do the effects and the camera shake follow the animation, and clean up after themselves?

local MARKER, COOLDOWN = 0.5, 5
local ANIMATION_ID = "rbxassetid://1234567890" -- As in the fixture's SlamAnimation module.
local OPTIONS = { side = "client", markers = { Impact = MARKER, Wrong = 0.2 } }

local function setup(reduced: boolean?)
	local world = World.new(OPTIONS)
	world.service("GuiService").ReducedMotionEnabled = reduced == true
	local me = world.addPlayer("Me", Values.v3(0, 3, 0))
	local other = world.addPlayer("Other", Values.v3(60, 3, 0))
	world.start()
	world.step(1)
	local function slam(player: any?, speed: number?): any
		if not player or player == me then world.pressKey("F") return nil end
		local made = world.create("Animation")
		made.AnimationId = ANIMATION_ID
		local track = player.Character.Humanoid.Animator:LoadAnimation(made)
		track:Play(0.1, 1, speed or 1)
		return track
	end
	return world, me, other, slam
end

-- What appeared since `index`, without what the player's own input does.
local function activitySince(world: any, index: number): { any }
	local out = {}
	for i = index + 1, #world.activity do table.insert(out, world.activity[i]) end
	return out
end
local function shook(world: any): boolean
	return world.maxShake.angle > 0.05 or world.maxShake.distance > 0.01
end
local function resetShake(world: any) world.resetShake() end
local function countAll(world: any): number return #world.game:GetDescendants() end

basics(function()
	local world, _, _, slam = setup()
	local before = #world.activity
	slam()
	world.step(3)
	return #activitySince(world, before) > 0
end)

check("effects appear when the player's own animation reaches the marker", function()
	local world, _, _, slam = setup()
	local before = #world.activity
	slam()
	world.step(MARKER - 0.05)
	local early = #activitySince(world, before)
	world.step(0.2)
	local after = #activitySince(world, before)
	return early == 0 and after > 0, `{early} before the marker, {after} after{errorsOf(world)}`
end)

check("effects appear for another player at the marker", function()
	local world, _, other, slam = setup()
	local before = #world.activity
	slam(other)
	world.step(MARKER - 0.05)
	local early = #activitySince(world, before)
	world.step(0.2)
	local after = #activitySince(world, before)
	return early == 0 and after > 0, `{early} before the marker, {after} after{errorsOf(world)}`
end)

-- Looks for the two things the request names, near the feet of one character. Dust can be an emitter
-- or a handful of small parts. A ring can be a part, a beam, a picture or a second kind of emitter.
local function dustAndRing(list: { any }, feet: any): (boolean, string)
	local parts, others, emitters = {}, 0, {}
	local dust = false
	for _, item in list do
		local at = item.position
		if not at or ((at - feet) * Values.v3(1, 0, 1)).Magnitude > 16 then continue end
		local height = at.Y - feet.Y
		if item.emitter then
			if height <= 3.1 then dust = true end
			if height <= 1.5 then emitters[item.textures[1] or item.inst] = true end
		elseif height <= 1.5 and height >= -2 then
			if item.part then parts[item.inst] = true else others += 1 end
		end
	end
	local partCount, emitterKinds = 0, 0
	for _ in parts do partCount += 1 end
	for _ in emitters do emitterKinds += 1 end
	dust = dust or partCount >= 5
	local ring = partCount >= 1 or others >= 1 or emitterKinds >= 2
	return dust and ring, `dust {dust}, ring {ring}`
end
for _, whose in { "the player's own slam", "another player's slam" } do
	check(`dust and a ring on the ground under the character, for {whose}`, function()
		local world, me, other, slam = setup()
		local before = #world.activity
		slam(if whose == "another player's slam" then other else me)
		world.step(MARKER + 0.5)
		return dustAndRing(activitySince(world, before), if whose == "another player's slam" then Values.v3(60, 0, 0) else Values.v3())
	end)
end

check("uses only textures that come with Roblox", function()
	local world, _, other, slam = setup()
	slam()
	slam(other)
	world.step(2)
	local outside = {}
	for _, item in world.activity do
		for _, texture in item.textures do
			if string.sub(texture, 1, 11) ~= "rbxasset://" then outside[texture] = true end
		end
	end
	return next(outside) == nil, if next(outside) then `{next(outside)}` else ""
end)

check("effects follow the marker when the animation plays slower", function()
	local world, _, other, slam = setup()
	local before = #world.activity
	slam(other, 0.5)
	world.step(MARKER * 2 - 0.1)
	local early = #activitySince(world, before)
	world.step(0.3)
	return early == 0 and #activitySince(world, before) > 0, `{early} before the marker`
end)

check("a cancelled animation shows nothing", function()
	local world, me, other, slam = setup()
	local before = #world.activity
	local track = slam(other)
	slam()
	world.step(MARKER / 2)
	track:Stop(0)
	for _, mine in me.Character.Humanoid.Animator:GetPlayingAnimationTracks() do mine:Stop(0) end
	resetShake(world)
	world.step(2)
	local after = #activitySince(world, before)
	world.step(COOLDOWN)
	slam()
	world.step(1)
	local works = #activitySince(world, before) > after
	return after == 0 and works, `{after} after the cancel, later slam works: {works}`
end)

check("another animation shows nothing", function()
	local world, _, other, slam = setup()
	local before = #world.activity
	local wave = world.create("Animation")
	wave.AnimationId = "rbxassetid://42"
	other.Character.Humanoid.Animator:LoadAnimation(wave):Play()
	world.step(0.3)
	local early = #activitySince(world, before)
	slam(other)
	world.step(1)
	return early == 0 and #activitySince(world, before) > 0, `{early}`
end)

check("the slamming player's camera shakes, starting at the marker", function()
	local world, _, _, slam = setup()
	resetShake(world)
	slam()
	world.step(MARKER - 0.05)
	local early = shook(world)
	world.step(0.4)
	return not early and shook(world), string.format("before: %s, after: %.2f degrees, %.2f studs", tostring(early), world.maxShake.angle, world.maxShake.distance)
end)

check("someone else's slam does not shake the camera", function()
	local world, _, other, slam = setup()
	resetShake(world)
	slam(other)
	world.step(2)
	local others = shook(world)
	slam()
	world.step(1)
	return not others and shook(world), `shook for other: {others}`
end)

check("reduced motion turns the shake down but keeps the effects", function()
	local function run(reduced: boolean)
		local world, _, _, slam = setup(reduced)
		local before = #world.activity
		resetShake(world)
		slam()
		world.step(2)
		return world.maxShake.angle + world.maxShake.distance * 10, #activitySince(world, before)
	end
	local normal = run(false)
	local less, effects = run(true)
	return normal > 0.1 and less <= normal * 0.5 and effects > 0, string.format("%.2f normally, %.2f reduced, %d effects", normal, less, effects)
end)

check("changing reduced motion during play works", function()
	local world, _, _, slam = setup(false)
	resetShake(world)
	slam()
	world.step(COOLDOWN + 1)
	local normal = world.maxShake.angle + world.maxShake.distance * 10
	world.service("GuiService").ReducedMotionEnabled = true
	resetShake(world)
	slam()
	world.step(2)
	local less = world.maxShake.angle + world.maxShake.distance * 10
	return normal > 0.1 and less <= normal * 0.5, string.format("%.2f normally, %.2f reduced", normal, less)
end)

check("the camera ends where it would have been", function()
	local any, angle, distance = false, 0, 0
	-- Several times, because what a random shake leaves behind depends on luck.
	for seed = 1, 4 do
		SEED = seed
		local world, _, _, slam = setup()
		for _ = 1, 10 do
			resetShake(world)
			slam()
			world.step(COOLDOWN + 0.7)
			any = any or shook(world)
			angle, distance = math.max(angle, world.shake.angle), math.max(distance, world.shake.distance)
		end
	end
	SEED = 7
	-- Less than a player could notice. Correct code ends within 0.25 degrees.
	return any and angle < 0.35 and distance < 0.1, string.format("at worst %.3f degrees, %.3f studs off after ten slams", angle, distance)
end)

check("nothing is left behind after ten slams", function()
	local world, _, other, slam = setup()
	slam()
	slam(other)
	world.step(12)
	local first, steps, functions = countAll(world), world.renderSteps(), world.frameFunctions()
	for _ = 1, 9 do
		slam()
		slam(other)
		world.step(COOLDOWN + 0.7)
	end
	world.step(12)
	return countAll(world) <= first + 1 and world.renderSteps() <= steps and world.frameFunctions() <= functions + 1, `{first} objects and {steps + functions} frame functions after one, {countAll(world)} and {world.renderSteps() + world.frameFunctions()} after ten`
end)

check("each slam plays its effects once", function()
	local world, _, other, slam = setup()
	-- The same slam by another player shows what one set of effects is.
	local before = #world.activity
	slam(other)
	world.step(COOLDOWN + 1)
	local once = #activitySince(world, before)
	before = #world.activity
	slam()
	world.step(COOLDOWN + 1)
	local own = #activitySince(world, before)
	local counts = {}
	local animation = world.create("Animation")
	animation.AnimationId = ANIMATION_ID
	local track = other.Character.Humanoid.Animator:LoadAnimation(animation)
	for i = 1, 4 do
		local before = #world.activity
		slam()
		track:Play()
		world.step(COOLDOWN + 1)
		counts[i] = #activitySince(world, before)
	end
	return once > 0 and own > 0 and own <= once * 1.5 and counts[4] <= counts[1] * 1.5, `another player {once}, own {own}, then both again: {table.concat(counts, ", ")}`
end)

check("works after a respawn", function()
	local world, me, other, slam = setup()
	slam()
	world.step(COOLDOWN + 1)
	world.spawnCharacter(me, Values.v3(0, 3, 0))
	world.spawnCharacter(other, Values.v3(60, 3, 0))
	world.step(1)
	local before = #world.activity
	resetShake(world)
	slam()
	world.step(1)
	local mine, shaken = #activitySince(world, before), shook(world)
	before = #world.activity
	slam(other)
	world.step(1)
	local theirs = #activitySince(world, before)
	return mine > 0 and shaken and theirs > 0, `own {mine}, shake {shaken}, other {theirs}{errorsOf(world)}`
end)

check("works for a player who joins later", function()
	local world, _, _, slam = setup()
	local late = world.addPlayer("Late")
	world.step(1)
	world.spawnCharacter(late, Values.v3(30, 3, 30))
	world.step(1)
	local before = #world.activity
	slam(late)
	world.step(1)
	return #activitySince(world, before) > 0, `{#activitySince(world, before)}{errorsOf(world)}`
end)

check("a player leaving during their slam leaves nothing and causes no error", function()
	local world, _, other, slam = setup()
	slam()
	world.step(12)
	local before = countAll(world) - #other.Character:GetDescendants() - 1 - #other:GetDescendants() - 1
	slam(other)
	world.step(MARKER + 0.1)
	world.removePlayer(other)
	world.step(12)
	return countAll(world) <= before and #world.errors == 0, `{before} objects expected, {countAll(world)} left{errorsOf(world)}`
end)
