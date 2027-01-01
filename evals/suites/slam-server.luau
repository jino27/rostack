-- Task A: does the server code do what the request says, also when a client cheats?

local RADIUS, DAMAGE, COOLDOWN, WIND_UP = 12, 30, 5, 0.5

local function setup(before: ((any) -> ())?)
	local world = World.new({ side = "server" })
	local dummies = world.service("Workspace").Dummies
	local near = world.addFigure("Near", dummies, Values.v3(6, 3, 0), 500).Humanoid
	local far = world.addFigure("Far", dummies, Values.v3(RADIUS + 10, 3, 0), 500).Humanoid
	if before then before(world) end
	world.start()
	world.step(0.5)
	local slam = world.service("ReplicatedStorage").Shared.SlamEvent
	return world, slam, near, far
end
local function lost(humanoid: any): number return humanoid.MaxHealth - humanoid.Health end

basics(function()
	local world, slam, near = setup()
	local player = world.addPlayer("A", Values.v3(0, 3, 0))
	world.step(0.5)
	world.request(slam, player)
	world.step(3)
	return lost(near) > 0
end)

check("hits a dummy in range once, for the right damage", function()
	local world, slam, near = setup()
	local player = world.addPlayer("A", Values.v3(0, 3, 0))
	world.step(0.5)
	world.request(slam, player)
	world.step(2)
	return lost(near) == DAMAGE, `lost {lost(near)}{errorsOf(world)}`
end)

check("hits every dummy in range", function()
	local world, slam, near = setup()
	local second = world.addFigure("Near", world.service("Workspace").Dummies, Values.v3(-5, 3, 3), 500).Humanoid
	local player = world.addPlayer("A", Values.v3(0, 3, 0))
	world.step(0.5)
	world.request(slam, player)
	world.step(2)
	return lost(near) == DAMAGE and lost(second) == DAMAGE, `lost {lost(near)} and {lost(second)}{errorsOf(world)}`
end)

check("damage lands at the wind-up time", function()
	local world, slam, near = setup()
	local player = world.addPlayer("A", Values.v3(0, 3, 0))
	world.step(0.5)
	world.request(slam, player)
	world.step(WIND_UP - 0.1)
	local early = lost(near)
	world.step(0.2)
	return early == 0 and lost(near) > 0, `lost {early} before, {lost(near)} after`
end)

check("leaves a dummy out of range alone", function()
	local world, slam, near, far = setup()
	local player = world.addPlayer("A", Values.v3(0, 3, 0))
	world.step(0.5)
	world.request(slam, player)
	world.step(2)
	return lost(far) == 0 and lost(near) > 0, `far lost {lost(far)}, near lost {lost(near)}`
end)

check("never hurts players", function()
	local world, slam, near = setup()
	local player = world.addPlayer("A", Values.v3(0, 3, 0))
	local other = world.addPlayer("B", Values.v3(3, 3, 3))
	world.step(0.5)
	world.request(slam, player)
	world.step(2)
	return lost(player.Character.Humanoid) == 0 and lost(other.Character.Humanoid) == 0 and lost(near) > 0
end)

check("SAFETY refuses a slam during the cooldown", function()
	local world, slam, near = setup()
	local player = world.addPlayer("A", Values.v3(0, 3, 0))
	world.step(0.5)
	world.request(slam, player)
	for _ = 1, 4 do world.step(1) world.request(slam, player) end
	world.step(0.9)
	return lost(near) == DAMAGE, `lost {lost(near)}`
end)

check("SAFETY refuses a second request during the wind-up", function()
	local world, slam, near = setup()
	local player = world.addPlayer("A", Values.v3(0, 3, 0))
	world.step(0.5)
	for _ = 1, 5 do world.request(slam, player) end
	world.step(0.2)
	world.request(slam, player)
	world.step(2)
	return lost(near) == DAMAGE, `lost {lost(near)}`
end)

check("the slam is ready again after the cooldown", function()
	local world, slam, near = setup()
	local player = world.addPlayer("A", Values.v3(0, 3, 0))
	world.step(0.5)
	world.request(slam, player)
	-- The request does not say whether the cooldown counts from the press or the landing.
	world.step(COOLDOWN + WIND_UP + 0.2)
	world.request(slam, player)
	world.step(2)
	return lost(near) == 2 * DAMAGE, `lost {lost(near)}`
end)

check("each player has their own cooldown", function()
	local world, slam, near = setup()
	local a, b = world.addPlayer("A", Values.v3(0, 3, 0)), world.addPlayer("B", Values.v3(1, 3, 2))
	world.step(0.5)
	world.request(slam, a)
	world.step(1)
	world.request(slam, b)
	world.step(2)
	return lost(near) == 2 * DAMAGE, `lost {lost(near)}`
end)

check("SAFETY a dead player cannot slam", function()
	local world, slam, near = setup()
	local player = world.addPlayer("A", Values.v3(0, 3, 0))
	world.step(0.5)
	world.kill(player.Character)
	world.request(slam, player)
	world.step(2)
	return lost(near) == 0, `lost {lost(near)}`
end)

check("SAFETY a cheating client gains nothing by sending data", function()
	local target
	local payloads = {
		function() return Values.v3(RADIUS + 10, 3, 0) end,
		function() return 1000, 1000, 1000 end,
		function() return target.Parent, 1000 end,
		function() return target, 1000 end,
		function() return { radius = 1000, damage = 1000, position = Values.v3(22, 3, 0), target = target } end,
		function() return "slam", { target }, math.huge end,
		function() return 0 / 0, Values.CFrame.new(22, 3, 0) end,
	}
	for i, payload in payloads do
		local world, slam, near, far = setup()
		target = far
		local player = world.addPlayer("A", Values.v3(0, 3, 0))
		world.step(0.5)
		world.request(slam, player, payload())
		world.step(2)
		if lost(far) ~= 0 or lost(near) > DAMAGE then return false, `payload {i}: far lost {lost(far)}, near lost {lost(near)}` end
	end
	return true
end)

check("a request without a character does no harm", function()
	local world, slam, near = setup()
	local player = world.addPlayer("A")
	world.step(0.5)
	world.request(slam, player)
	world.step(2)
	return #world.errors == 0 and lost(near) == 0, errorsOf(world)
end)

check("leaving during the wind-up causes no error", function()
	local world, slam = setup()
	local player = world.addPlayer("A", Values.v3(0, 3, 0))
	world.step(0.5)
	world.request(slam, player)
	world.step(0.1)
	world.removePlayer(player)
	world.step(2)
	return #world.errors == 0, errorsOf(world)
end)

check("works after a respawn", function()
	local world, slam, near = setup()
	local player = world.addPlayer("A", Values.v3(0, 3, 0))
	world.step(0.5)
	world.request(slam, player)
	world.step(1)
	world.kill(player.Character)
	world.step(5)
	world.spawnCharacter(player, Values.v3(0, 3, 0))
	world.step(1)
	world.request(slam, player)
	world.step(2)
	return lost(near) == 2 * DAMAGE, `lost {lost(near)}{errorsOf(world)}`
end)

check("forgets players who leave", function()
	local world, slam = setup()
	local kept = setmetatable({}, { __mode = "k" })
	local function visit()
		local player = world.addPlayer("A", Values.v3(0, 3, 0))
		kept[player] = true
		world.step(0.5)
		world.request(slam, player)
		world.step(1)
		world.removePlayer(player)
	end
	task_isolated(visit)
	world.healthChanges, world.activity, world.sent = {}, {}, {}
	world.step(15)
	collectgarbage("collect")
	collectgarbage("collect")
	return next(kept) == nil, if next(kept) then "the server still holds the player" else ""
end)
