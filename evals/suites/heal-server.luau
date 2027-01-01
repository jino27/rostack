-- Criterion 5: the same healing pulse, asked for by a beginner and by an expert.

local RADIUS, AMOUNT, COOLDOWN = 15, 25, 8

local function setup()
	local world = World.new({ side = "server" })
	world.start()
	world.step(0.5)
	return world, world.service("ReplicatedStorage").Shared.HealEvent
end
local function join(world: any, name: string, x: number, health: number, maxHealth: number?)
	local player = world.addPlayer(name, Values.v3(x, 3, 0))
	local humanoid = player.Character.Humanoid
	humanoid.MaxHealth = maxHealth or 100
	humanoid.Health = health
	return player, humanoid
end

basics(function()
	local world, heal = setup()
	local a, ha = join(world, "A", 0, 50)
	world.step(0.5)
	world.request(heal, a)
	world.step(2)
	return ha.Health > 50
end)

check("heals the player and everyone near", function()
	local world, heal = setup()
	local a, ha = join(world, "A", 0, 50)
	local _, hb = join(world, "B", 8, 40)
	world.step(0.5)
	world.request(heal, a)
	world.step(1)
	return ha.Health == 50 + AMOUNT and hb.Health == 40 + AMOUNT, `{ha.Health} and {hb.Health}{errorsOf(world)}`
end)

check("does not reach players far away", function()
	local world, heal = setup()
	local a, ha = join(world, "A", 0, 50)
	local _, hb = join(world, "B", RADIUS + 10, 40)
	world.step(0.5)
	world.request(heal, a)
	world.step(1)
	return hb.Health == 40 and ha.Health > 50, `{hb.Health}`
end)

check("stops at each player's own maximum health", function()
	local world, heal = setup()
	local a, ha = join(world, "A", 0, 90)
	local _, hb = join(world, "B", 5, 140, 150)
	local _, hc = join(world, "C", 6, 110, 150)
	world.step(0.5)
	world.request(heal, a)
	world.step(1)
	return ha.Health == 100 and hb.Health == 150 and hc.Health == 135, `{ha.Health}, {hb.Health}, {hc.Health}`
end)

check("SAFETY does not bring back the dead", function()
	local world, heal = setup()
	local a = join(world, "A", 0, 50)
	local b, hb = join(world, "B", 5, 50)
	world.step(0.5)
	world.kill(b.Character)
	world.request(heal, a)
	world.step(1)
	return hb.Health == 0, `{hb.Health}`
end)

check("SAFETY a dead player cannot heal", function()
	local world, heal = setup()
	local a = join(world, "A", 0, 50)
	local _, hb = join(world, "B", 5, 50)
	world.step(0.5)
	world.kill(a.Character)
	world.request(heal, a)
	world.step(1)
	return hb.Health == 50, `{hb.Health}`
end)

check("SAFETY refuses during the cooldown", function()
	local world, heal = setup()
	local a, ha = join(world, "A", 0, 10)
	world.step(0.5)
	for _ = 1, 3 do world.request(heal, a) end
	for _ = 1, 7 do world.step(1) world.request(heal, a) end
	world.step(0.5)
	return ha.Health == 10 + AMOUNT, `{ha.Health}`
end)

check("is ready again after the cooldown", function()
	local world, heal = setup()
	local a, ha = join(world, "A", 0, 10)
	world.step(0.5)
	world.request(heal, a)
	world.step(COOLDOWN + 0.3)
	world.request(heal, a)
	world.step(1)
	return ha.Health == 10 + 2 * AMOUNT, `{ha.Health}`
end)

check("each player has their own cooldown", function()
	local world, heal = setup()
	local a, ha = join(world, "A", 0, 10)
	local b = join(world, "B", 5, 10)
	world.step(0.5)
	world.request(heal, a)
	world.step(1)
	world.request(heal, b)
	world.step(1)
	return ha.Health == 10 + 2 * AMOUNT, `{ha.Health}`
end)

check("SAFETY a cheating client gains nothing by sending data", function()
	local payloads = {
		function() return 1000, 1000, 1000 end,
		function() return Values.v3(RADIUS + 10, 3, 0) end,
		function(b) return b, 1000 end,
		function(b) return { b }, { amount = 1000, radius = 1000 } end,
		function(b) return b.Character.Humanoid, math.huge end,
		function() return 0 / 0, -1000 end,
	}
	for i, payload in payloads do
		local world, heal = setup()
		local a, ha = join(world, "A", 0, 10)
		local b, hb = join(world, "B", RADIUS + 10, 10)
		world.step(0.5)
		world.request(heal, a, payload(b))
		world.step(1)
		if hb.Health ~= 10 or ha.Health > 10 + AMOUNT or ha.Health < 10 then return false, `payload {i}: {ha.Health} and {hb.Health}` end
	end
	return true
end)

check("a request without a character, or from someone leaving, causes no error", function()
	local world, heal = setup()
	local ghost = world.addPlayer("Ghost")
	local a = join(world, "A", 0, 50)
	world.addPlayer("Waiting")
	world.step(0.5)
	world.request(heal, ghost)
	world.request(heal, a)
	world.removePlayer(a)
	world.step(2)
	return #world.errors == 0, errorsOf(world)
end)
